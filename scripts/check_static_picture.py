#!/usr/bin/env python3
"""Locate potentially held pictures for editorial review, excluding subtitles and footer."""

import argparse
import json
import math
import subprocess
from pathlib import Path


SAMPLE_WIDTH = 96
PIXEL_DELTA = 9


def meaningfully_changed(first, second, changed_pixel_limit):
    changed = 0
    for i in range(0, len(first), 3):
        if (abs(first[i] - second[i]) >= PIXEL_DELTA
                or abs(first[i + 1] - second[i + 1]) >= PIXEL_DELTA
                or abs(first[i + 2] - second[i + 2]) >= PIXEL_DELTA):
            changed += 1
            if changed >= changed_pixel_limit:
                return True
    return False


def held_intervals(frames, frame_length, sample_rate, min_seconds, changed_fraction):
    changed_pixel_limit = max(1, math.ceil((frame_length // 3) * changed_fraction))
    anchor = None
    start = count = 0
    candidates = []

    def record(end):
        elapsed = (end - start) / sample_rate
        if elapsed >= min_seconds:
            candidates.append({
                "start_seconds": round(start / sample_rate, 3),
                "end_seconds": round(end / sample_rate, 3),
                "duration_seconds": round(elapsed, 3),
            })

    for index, frame in enumerate(frames):
        count += 1
        if anchor is None:
            anchor = frame
        elif meaningfully_changed(anchor, frame, changed_pixel_limit):
            record(index)
            anchor, start = frame, index
    if count:
        record(count)
    return count, candidates


def read_frames(stream, frame_length):
    while frame := stream.read(frame_length):
        if len(frame) != frame_length:
            raise ValueError("Video decoder returned an incomplete picture frame")
        yield frame


def scan_video(path, picture_top, picture_bottom, sample_rate, min_seconds, changed_fraction):
    if not 0 < sample_rate <= 30 or not min_seconds > 0 or not 0 < changed_fraction <= 1:
        raise ValueError("Invalid sample rate, interval duration or changed-pixel fraction")

    probe = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=width,height", "-of", "json", str(path),
    ])
    streams = json.loads(probe)["streams"]
    if not streams:
        raise ValueError("Video stream missing")
    width, height = streams[0]["width"], streams[0]["height"]
    if picture_top is None:
        picture_top = 60 / 1080 if width > height else 320 / 1920
    if picture_bottom is None:
        picture_bottom = 850 / 1080 if width > height else 1050 / 1920
    if not 0 <= picture_top < picture_bottom <= 1:
        raise ValueError("Expected picture bounds between 0 and 1, top before bottom")
    top, bottom = round(height * picture_top), round(height * picture_bottom)
    crop_height = bottom - top
    if crop_height < 2:
        raise ValueError("Picture area must span at least two rows")
    sample_height = max(1, round(SAMPLE_WIDTH * crop_height / width))
    frame_length = SAMPLE_WIDTH * sample_height * 3
    filters = (
        f"fps={sample_rate}:start_time=0,"
        f"crop=iw:{crop_height}:0:{top}:exact=1,"
        f"scale={SAMPLE_WIDTH}:{sample_height}:flags=area,format=rgb24"
    )
    command = [
        "ffmpeg", "-v", "error", "-nostdin", "-noautorotate", "-i", str(path),
        "-map", "0:v:0", "-vf", filters, "-f", "rawvideo", "pipe:1",
    ]
    with subprocess.Popen(command, stdout=subprocess.PIPE) as decoder:
        count, candidates = held_intervals(
            read_frames(decoder.stdout, frame_length),
            frame_length, sample_rate, min_seconds, changed_fraction,
        )
        if decoder.wait():
            raise ValueError("Complete video decoding failed")
    if not count:
        raise ValueError("Video has no decoded frames")
    return {
        "sampled_frames": count,
        "sample_rate": sample_rate,
        "picture_rows": [top, bottom],
        "min_seconds": min_seconds,
        "changed_pixel_fraction": changed_fraction,
        "sample_pixel_delta": PIXEL_DELTA,
        "static_picture_candidates": candidates,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path)
    parser.add_argument("--picture-top", type=float,
                        help="Top fraction, defaults to the active subject region for the video orientation")
    parser.add_argument("--picture-bottom", type=float,
                        help="Bottom fraction, defaults to just above the caption region")
    parser.add_argument("--sample-rate", type=float, default=6,
                        help="Pictures sampled per second (default: 6)")
    parser.add_argument("--min-seconds", type=float, default=1,
                        help="Report holds at least this long for review (default: 1)")
    parser.add_argument("--changed-fraction", type=float, default=0.008,
                        help="Fraction of sampled pixels that must change to start a new interval")
    args = parser.parse_args()
    try:
        result = scan_video(args.video, args.picture_top, args.picture_bottom,
                            args.sample_rate, args.min_seconds, args.changed_fraction)
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        parser.exit(1, f"{error}\n")
    print(json.dumps(result, ensure_ascii=False, indent=2))
