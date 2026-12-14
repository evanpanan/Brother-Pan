#!/usr/bin/env python3
"""Find similar moving sequences for review. Uses the active picture, not captions or footer."""
import argparse
import json
from pathlib import Path
import subprocess

WIDTH, HEIGHT = 32, 32
SIZE = WIDTH * HEIGHT
TOP, BOTTOM = 320 / 1920, 1400 / 1920
WIDE_TOP, WIDE_BOTTOM = 60 / 1080, 850 / 1080
CAPTION = (1050 / 1920, 1180 / 1920)
WIDE_CAPTION = (890 / 1080, 990 / 1080)


def is_wide(path):
    if not path.is_file():
        raise ValueError(f'Video not found: {path.name}')
    info = subprocess.check_output([
        'ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
        'stream=width,height', '-of', 'json', str(path.resolve()),
    ])
    streams = json.loads(info)['streams']
    if not streams:
        raise ValueError(f'No video stream: {path.name}')
    return streams[0]['width'] > streams[0]['height']


def samples(path, top, bottom, rate, caption=CAPTION):
    if not 0 <= top < bottom <= 1:
        raise ValueError('Invalid picture bounds: use fractions in [0,1] with top < bottom')
    if top >= caption[0] and bottom <= caption[1]:
        raise ValueError('Picture bounds are entirely inside the ignored caption area')
    # Time codes are relative to the first picture, even for files with a nonzero start PTS.
    vf = (f'setpts=PTS-STARTPTS,fps={rate},'
          f'drawbox=0:ih*{caption[0]}:iw:ih*{caption[1]-caption[0]}:black:fill,'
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


def silhouette(frame, wide):
    """Polarity and location of contrast, excluding the title strip and caption band."""
    field = frame[4*WIDTH:(HEIGHT if wide else 21)*WIDTH]
    mean = sum(field)/len(field)
    energy = sum((x-mean)**2 for x in field)
    if energy < 18**2*len(field):
        return None
    threshold = max(17, .55*(energy/len(field))**.5)
    mask = sum(1 << (i*2+(v>mean)) for i,v in enumerate(field) if abs(v-mean)>threshold)
    size = mask.bit_count()
    return (mask, size) if size >= 45 else None


def sustained_layouts(frames, rate, wide):
    """Sample stable one-second compositions even if the layers move at different rates."""
    step = max(1,rate//2)
    marks = [(i,silhouette(frames[i], wide)) for i in range(0,len(frames),step)]
    found = []
    for (i,a), (_,b), (j,c) in zip(marks,marks[1:],marks[2:]):
        if not a or not b or not c:
            continue
        mask,n = b
        def aligns(item):
            return 2*(item[0]&mask).bit_count() >= .90*(n+item[1])
        if aligns(a) and aligns(c) and not any(aligns(old) for old in found):
            found.append((mask,n,i,j+1))
    return found


def shared_layouts(current, previous, rate):
    """One nearest matching interval per distinct composition and reference."""
    for mask,n,start,end in current:
        if not previous:
            return
        score,match_start,match_end = max(
            (2*(mask&old).bit_count()/(m+n),i,j) for old,m,i,j in previous)
        if score >= .90:
            yield dict(kind='shared_layout', start_seconds=round(start/rate,3),
                       end_seconds=round(end/rate,3),match_start_seconds=round(match_start/rate,3),
                       match_end_seconds=round(match_end/rate,3))


def recurring_layouts(frames, rate, beats, fps, *, wide=False):
    """Compare silhouettes in separate beats, including still layouts and different tempos.
    The portrait crop extends below subtitles. The landscape crop ends above them.
    Similar lighting alone is insufficient. Each shot votes once per cluster.
    """
    groups = []
    for beat in beats:
        if beat['end']-beat['start'] < fps:
            continue
        for phase in (.48, .91, .975):
            at = round((beat['start']+(beat['end']-beat['start'])*phase)*rate/fps-.5)
            if not 0 <= at < len(frames):
                continue
            shape = silhouette(frames[at], wide)
            if not shape:
                continue
            mask,size = shape
            for old,n,shots in groups:
                if 2*(old&mask).bit_count() >= .90*(n+size):
                    shots.setdefault(beat['id'], round((at+.5)/rate,3))
                    break
            else:
                groups.append((mask,size,{beat['id']:round((at+.5)/rate,3)}))
    covered = set()
    for _,_,shots in sorted(groups,key=lambda g:-len(g[2])):
        if len(shots)<3 or len(shots.keys()-covered)<2:
            continue
        covered.update(shots)
        yield dict(kind='layout', start_seconds=min(shots.values()), shot_times=shots)


def scan_video(path, compare=(), picture_top=None, picture_bottom=None, sample_rate=6, *, beats=(), fps=30):
    if not isinstance(sample_rate, int) or not 2 <= sample_rate <= 12:
        raise ValueError('Expected 2 to 12 samples per second')
    path = Path(path)
    if isinstance(compare, (str, Path)):
        compare = [compare]
    videos = [path, *map(Path, compare)]
    if len({video.resolve() for video in videos}) < len(videos):
        raise ValueError('Expected distinct files for comparison')
    wide = is_wide(path)
    defaults = (WIDE_TOP, WIDE_BOTTOM) if wide else (TOP, BOTTOM)
    if picture_top is None:
        picture_top = defaults[0]
    if picture_bottom is None:
        picture_bottom = defaults[1]
    caption = WIDE_CAPTION if wide else CAPTION
    current = samples(path, picture_top, picture_bottom, sample_rate, caption)
    candidates, references, shared = [], [], []
    layouts = sustained_layouts(current, sample_rate, wide) if len(videos)>1 else []
    for video in videos:
        same = video == path
        other = current
        if not same:
            # Each older film has its own caption position and visible subject area.
            ref_wide = is_wide(video)
            top, bottom = picture_top, picture_bottom
            if ref_wide != wide:
                top, bottom = (WIDE_TOP, WIDE_BOTTOM) if ref_wide else (TOP, BOTTOM)
            other = samples(video, top, bottom, sample_rate, WIDE_CAPTION if ref_wide else CAPTION)
            references.append(dict(name=video.name, sampled_frames=len(other)))
            if ref_wide != wide:
                references[-1].update(picture_fractions=[top, bottom], cross_orientation=True)
            elif layouts:
                prior = sustained_layouts(other, sample_rate, wide)
                for row in shared_layouts(layouts, prior, sample_rate):
                    shared.append(dict(row,match_video=video.name,reference_index=len(references)))
        for row in matches(current, other, sample_rate, same):
            candidates.append(dict(row, match_video=video.name, reference_index=len(references)))
    return dict(video=path.name, sampled_frames=len(current), sample_rate=sample_rate,
                picture_fractions=[picture_top, picture_bottom],
                ignored_caption_fractions=list(caption), references=references,
                advisory_only=True, note='仅供原速复看，0 为本片，旧作按参数顺序从 1 编号。'
                '低频灰度抽样可能漏掉变速、重构图、微动和短镜头，不能判定创意或平台审核结果。',
                layout_candidates=list(recurring_layouts(current, sample_rate, beats, fps, wide=wide)),
                shared_layout_candidates=sorted(shared,key=lambda row: row['start_seconds']),
                repeated_picture_candidates=sorted(candidates, key=lambda row: row['start_seconds']))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('video', type=Path)
    parser.add_argument('--compare', type=Path, action='append', default=[],
                        help='Earlier export to compare (repeatable)')
    parser.add_argument('--picture-top', type=float, help='Fraction of height, defaults by orientation')
    parser.add_argument('--picture-bottom', type=float, help='Fraction of height, defaults by orientation')
    parser.add_argument('--sample-rate', type=int, default=6, help='Pictures per second, default 6')
    args = parser.parse_args()
    try:
        report = scan_video(args.video, args.compare, args.picture_top, args.picture_bottom, args.sample_rate)
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        parser.exit(1, f'{error}\n')
    print(json.dumps(report, indent=2, ensure_ascii=False))
