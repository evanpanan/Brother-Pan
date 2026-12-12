#!/usr/bin/env python3
"""Find flashes and short shots in either orientation. Only portrait has a black reserve."""

import argparse
import json
import subprocess
from fractions import Fraction
from pathlib import Path


SAMPLE_WIDTH = 108
SAMPLE_HEIGHT = 192
BLACK_LUMA_LIMIT = 8
FLASH_MIN_JUMP = 2.5
FLASH_RETURN_RATIO = 0.38
MAX_EXAMPLES = 60
RAPID_CUT_WINDOW_SECONDS = .6


def mean_luma_difference(first, second):
    return sum(abs(a - b) for a, b in zip(first, second, strict=True)) / len(first)


def scan_luma(frames, reserve_offset, picture_end=None, cut_edges=None, reserve_from=0):
    """Inspect area-sampled luma planes. Flash examples are diagnostic."""
    if type(reserve_from) is not int or reserve_from < 0:
        raise ValueError('Expected a nonnegative first reserve frame')
    previous = before_previous = None
    previous_jump = 0
    black_violations, flash_candidates = [], []
    peak_reserve_luma, frame_count = 0, 0
    for i, luma in enumerate(frames):
        frame_count += 1
        reserve_luma = max(luma[reserve_offset:]) if reserve_offset is not None and i >= reserve_from else 0
        peak_reserve_luma = max(peak_reserve_luma, reserve_luma)
        if reserve_luma > BLACK_LUMA_LIMIT:
            black_violations.append(i)
        if picture_end is None:
            continue
        picture = luma[:picture_end]
        if previous is not None:
            jump = mean_luma_difference(previous, picture)
            if cut_edges is not None and jump >= FLASH_MIN_JUMP:
                cut_edges.append(i)
            two_sided_jump = min(previous_jump, jump)
            if (before_previous is not None and two_sided_jump >= FLASH_MIN_JUMP
                    and mean_luma_difference(before_previous, picture) < FLASH_RETURN_RATIO * two_sided_jump):
                flash_candidates.append(i - 1)
            previous_jump = jump
        before_previous, previous = previous, picture
    return frame_count, peak_reserve_luma, black_violations, flash_candidates


def read_video_frames(stream):
    frame_size = SAMPLE_WIDTH * SAMPLE_HEIGHT
    while frame := stream.read(frame_size):
        if len(frame) != frame_size:
            raise ValueError("Video decoder returned an incomplete luma frame")
        yield frame


def short_shot_candidates(cut_edges, fps):
    """Find pairs of close picture changes for editorial review."""
    if fps <= 0:
        return []
    # A run of changing frames is often motion or a dissolve. The single-frame
    # diagnostic handles a brief A/B/A flash separately.
    isolated_cuts = [frame for index, frame in enumerate(cut_edges)
                     if (index == 0 or frame - cut_edges[index - 1] > 2)
                     and (index + 1 == len(cut_edges) or cut_edges[index + 1] - frame > 2)]
    return [
        {"start_frame": start, "end_frame_exclusive": end,
         "start_seconds": round(start / fps, 3), "end_seconds": round(end / fps, 3),
         "duration_seconds": round((end - start) / fps, 3)}
        for start, end in zip(isolated_cuts, isolated_cuts[1:])
        if (end - start) / fps <= RAPID_CUT_WINDOW_SECONDS
    ]


def scan_video(path, picture_height=None, badge_and_margin=None, diagnose_flashes=False,
               diagnose_short_shots=False, reserve_from=0):
    probe = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=width,height,avg_frame_rate", "-of", "json", str(path),
    ])
    streams = json.loads(probe)["streams"]
    if not streams:
        raise ValueError("Video stream missing")
    video = streams[0]
    height = video["height"]
    wide = video["width"] > height
    # Transpose the sampling grid without changing the luma frame size.
    sw, sh = (SAMPLE_HEIGHT, SAMPLE_WIDTH) if wide else (SAMPLE_WIDTH, SAMPLE_HEIGHT)
    reserve_offset = None
    picture_end = sw * sh
    if wide:
        if picture_height not in (None, height):
            raise ValueError("Landscape must use the full frame height")
    else:
        if picture_height is None:
            picture_height = round(height * 1580 / 1920)
        if badge_and_margin is None:
            badge_and_margin = round(height * 32 / 1920)
        clean_reserve_start = picture_height + badge_and_margin
        if not 0 < picture_height <= clean_reserve_start < height:
            raise ValueError("Expected a black platform reserve below the picture and badge")
        reserve_row = (clean_reserve_start * sh + height - 1) // height
        if reserve_row >= sh or picture_height * sh // height < 2:
            raise ValueError("Picture and black platform reserve must each span sampled rows")
        reserve_offset = reserve_row * sw
        picture_end = (9 * picture_height * sh // (10 * height)) * sw
    command = [
        "ffmpeg", "-v", "error", "-nostdin", "-i", str(path), "-map", "0:v:0",
        "-vf", f"scale={sw}:{sh}:flags=area,format=gray",
        "-fps_mode", "passthrough", "-f", "rawvideo", "pipe:1",
    ]
    cut_edges = [] if diagnose_short_shots else None
    with subprocess.Popen(command, stdout=subprocess.PIPE) as decoder:
        count, peak, black_bad, flashes = scan_luma(
            read_video_frames(decoder.stdout),
            reserve_offset,
            picture_end if diagnose_flashes or diagnose_short_shots else None,
            cut_edges=cut_edges, reserve_from=reserve_from,
        )
        if decoder.wait():
            raise ValueError("Complete video decoding failed")
    if not count:
        raise ValueError("Video has no decoded frames")
    try:
        fps = float(Fraction(video["avg_frame_rate"]))
    except (KeyError, ValueError, ZeroDivisionError):
        fps = 0

    def examples(indices):
        return [
            {"frame": i, "approx_seconds": round(i / fps, 3) if fps else None}
            for i in indices[:MAX_EXAMPLES]
        ]

    result = {
        "ok": not black_bad,
        "decoded_frames": count,
        "reserve_frames_checked": 0 if wide else max(0, count-reserve_from),
        "black_reserve_limit_luma": None if wide else BLACK_LUMA_LIMIT,
        "black_reserve_peak_luma": None if wide else peak,
        "nonblack_reserve_frame_count": len(black_bad),
        "nonblack_reserve_examples": examples(black_bad),
    }
    if diagnose_flashes:
        result["picture_flash_candidate_count"] = len(flashes)
        result["picture_flash_candidate_examples"] = examples(flashes)
    if diagnose_short_shots:
        short_shots = short_shot_candidates(cut_edges, fps)
        result["short_shot_candidate_count"] = len(short_shots)
        result["short_shot_candidate_examples"] = short_shots[:MAX_EXAMPLES]
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path)
    parser.add_argument("--reserve-from", type=int, default=0, help="First fully black frame, flash detection remains global")
    parser.add_argument("--picture-height", type=int,
                        help="Picture height in pixels (full frame for landscape, 1580/1920 for portrait)")
    parser.add_argument("--badge-and-margin", type=int,
                        help="Pixels to skip below the boundary for the brand badge (default: 32/1920 of frame height)")
    parser.add_argument("--diagnose-flashes", action="store_true",
                        help="Report strong single-frame main-picture changes that promptly revert")
    parser.add_argument("--diagnose-short-shots", action="store_true",
                        help="Report pairs of strong picture cuts within 0.6 seconds for review")
    args = parser.parse_args()
    try:
        outcome = scan_video(args.video, args.picture_height, args.badge_and_margin,
                             args.diagnose_flashes, args.diagnose_short_shots, args.reserve_from)
    except (ValueError, subprocess.CalledProcessError) as error:
        outcome = {"ok": False, "error": str(error)}
    print(json.dumps(outcome, ensure_ascii=False, indent=2))
    raise SystemExit(0 if outcome["ok"] else 1)
