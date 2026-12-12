#!/usr/bin/env python3
"""Find similar moving sequences for review. Uses the active picture, not captions or footer."""
import argparse
import json
from pathlib import Path
import subprocess

WIDTH, HEIGHT = 32, 32
SIZE = WIDTH * HEIGHT
TOP, BOTTOM = 320 / 1920, 1400 / 1920


def samples(path, top, bottom, rate):
    # Time codes are relative to the first picture, even for files with a nonzero start PTS.
    vf = (f'setpts=PTS-STARTPTS,fps={rate},drawbox=0:ih*1050/1920:iw:ih*130/1920:black:fill,'
          f'crop=iw:ih*{bottom-top}:0:ih*{top}:exact=1,'
          f'scale={WIDTH}:{HEIGHT}:flags=area,format=gray')
    data = subprocess.check_output([
        'ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-i', str(path.resolve()),
        '-map', '0:v:0', '-vf', vf, '-f', 'rawvideo', 'pipe:1',
    ])
    if not data or len(data) % SIZE:
        raise ValueError(f'No complete picture samples for {path.name}')
    return [data[i:i + SIZE] for i in range(0, len(data), SIZE)]


def motion(frames):
    """One bit per position and direction. Ignore compression noise, stills and full-field flashes."""
    events = []
    for index, (first, second) in enumerate(zip(frames, frames[1:]), 1):
        mask = 0
        for p, (a, b) in enumerate(zip(first, second)):
            if abs(a - b) >= 6:
                mask |= 1 << (2 * p + (b > a))
        changed = mask.bit_count()
        if 3 <= changed < SIZE * .8:
            events.append((index, mask, changed))
    return events


def aligned(first, second, prior, common):
    # A slow pan may change the same pixels in the same direction for seconds.
    # Require shared moving pixels to actually return to approximately the same state.
    motion_delta = match_delta = 0
    while common:
        p = (common.bit_length() - 1) // 2
        common ^= 1 << (common.bit_length() - 1)
        motion_delta += abs(first[p] - prior[p])
        match_delta += abs(first[p] - second[p])
    return match_delta < .8 * motion_delta


def matches(current, reference, rate, same):
    # Group hits by time offset. A common backdrop or a matching still cannot establish a replay.
    active, runs = {}, []
    minimum_lag, max_gap = max(2, rate // 2), max(1, rate // 2)

    def finish(offset, start, end, count):
        # Require 1.5s of aligned action, or two complete adjacent one-second cycles.
        minimum = rate if same and end - start >= offset >= rate else rate * 1.5
        if end - start >= minimum and count >= max(3, .45 * (end - start - 1)):
            runs.append((start, end, offset, count))

    events = motion(current)
    other = events if same else motion(reference)
    for i, a, n in events:
        for j, b, m in other:
            if same and i - j < minimum_lag:
                break
            if 2 * (a & b).bit_count() < .55 * (n + m):
                continue
            # Demand similar pictures as well as a similar direction and location of movement.
            if current[i] != reference[j]:
                if not aligned(current[i], reference[j], current[i - 1], a & b):
                    continue
                if sum(abs(x - y) for x, y in zip(current[i], reference[j])) > 7 * SIZE:
                    continue
            offset = i - j
            start, end, count = active.get(offset, (i - 1, i, 0))
            if i + 1 - end > max_gap:
                finish(offset, start, end, count)
                start, count = i - 1, 0
            active[offset] = (start, i + 1, count + 1)
    for offset, run in active.items():
        finish(offset, *run)

    # Collapse harmonic multiples of a loop and multiple alignments of the same replay.
    result = []
    for start, end, offset, count in sorted(runs, key=lambda r: (r[0] - r[1], -r[3], r[2])):
        loop = same and end - start >= offset
        match_start, match_end = start - offset, end - offset
        if loop:
            match_end = start
            start = match_start
        if any(min(end, b) - max(start, a) >= .7 * min(end - start, b - a) for a, b in result):
            continue
        result.append((start, end))
        row = dict(kind='loop' if loop else ('replay' if same else 'previous'),
                   start_seconds=round(start / rate, 3), end_seconds=round(end / rate, 3),
                   match_start_seconds=round(match_start / rate, 3),
                   match_end_seconds=round(match_end / rate, 3), matched_motion_samples=count)
        if loop:
            row['period_seconds'] = round(offset / rate, 3)
        yield row


def scan_video(path, compare=(), picture_top=TOP, picture_bottom=BOTTOM, sample_rate=6):
    if not 0 <= picture_top < picture_bottom <= 1:
        raise ValueError('Invalid picture bounds: use fractions in [0,1] with top < bottom')
    if picture_top >= 1050 / 1920 and picture_bottom <= 1180 / 1920:
        raise ValueError('Picture bounds are entirely inside the ignored caption area')
    if not isinstance(sample_rate, int) or not 2 <= sample_rate <= 12:
        raise ValueError('Expected 2 to 12 samples per second')
    path = Path(path)
    if isinstance(compare, (str, Path)):
        compare = [compare]
    videos = [path, *map(Path, compare)]
    if len({video.resolve() for video in videos}) < len(videos):
        raise ValueError('Expected distinct files for comparison')
    current = samples(path, picture_top, picture_bottom, sample_rate)
    candidates, references = [], []
    for video in videos:
        same = video == path
        other = current if same else samples(video, picture_top, picture_bottom, sample_rate)
        if not same:
            references.append(dict(name=video.name, sampled_frames=len(other)))
        for row in matches(current, other, sample_rate, same):
            candidates.append(dict(row, match_video=video.name, reference_index=len(references)))
    return dict(video=path.name, sampled_frames=len(current), sample_rate=sample_rate,
                picture_fractions=[picture_top, picture_bottom],
                ignored_caption_fractions=[1050 / 1920, 1180 / 1920], references=references,
                advisory_only=True, note='仅供原速复看，0 为本片，旧作按参数顺序从 1 编号。'
                '低频灰度抽样可能漏掉变速、重构图、微动和短镜头，不能判定创意或平台审核结果。',
                repeated_picture_candidates=sorted(candidates, key=lambda row: row['start_seconds']))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('video', type=Path)
    parser.add_argument('--compare', type=Path, action='append', default=[],
                        help='Earlier export to compare (repeatable)')
    parser.add_argument('--picture-top', type=float, default=TOP, help='Fraction of height, default 320/1920')
    parser.add_argument('--picture-bottom', type=float, default=BOTTOM, help='Fraction of height, default 1400/1920')
    parser.add_argument('--sample-rate', type=int, default=6, help='Pictures per second, default 6')
    args = parser.parse_args()
    try:
        report = scan_video(args.video, args.compare, args.picture_top, args.picture_bottom, args.sample_rate)
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        parser.exit(1, f'{error}\n')
    print(json.dumps(report, indent=2, ensure_ascii=False))
