#!/usr/bin/env python3
"""Build a full-frame opening sheet and caption-masked beat pages from the actual export."""
import argparse
from collections import defaultdict
from fractions import Fraction
import json
import math
from pathlib import Path
import subprocess
import tempfile

WIDTH, PAD, BAR, ROWS = 216, 10, 28, 4


def select_frames(indices):
    """A balanced FFmpeg predicate avoids a huge linear chain for long shot lists."""
    if len(indices) == 1:
        return f'eq(n,{indices[0]})'
    mid = len(indices) // 2
    return f'if(lt(n,{indices[mid]}),{select_frames(indices[:mid])},{select_frames(indices[mid:])})'


def extract(video, indices, height, width=WIDTH):
    # Include one frame past the planned end if it exists, so a stale shot list fails.
    vf = (f"select='{select_frames(indices + [indices[-1] + 1])}',"
          f"scale={width}:{height}:flags=area,format=rgb24")
    command = ['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-i', str(video.resolve()),
               '-map', '0:v:0', '-vf', vf, '-fps_mode', 'passthrough', '-f', 'rawvideo', 'pipe:1']
    size = width * height * 3
    with subprocess.Popen(command, stdout=subprocess.PIPE) as proc:
        for index in indices:
            data = proc.stdout.read(size)
            if len(data) != size:
                raise ValueError(f'成片未完整覆盖第 {index} 帧')
            yield index, data
        if proc.stdout.read() or proc.wait():
            raise ValueError('导出超过分镜帧数或解码失败')


def create(project, video, out=None):
    from PIL import Image, ImageDraw, ImageFont
    project, video = Path(project), Path(video)
    out = Path(out) if out else project / 'proof'
    config = project / 'brand.json'
    if not config.exists():
        config = Path(__file__).resolve().parents[1] / 'config/brand.json'
    brand = json.loads(config.read_text(encoding='utf-8'))
    beats = json.loads((project / 'src/beats.json').read_text(encoding='utf-8'))
    layout, fmt = brand['layout'], brand['format']
    info = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-select_streams', 'v:0',
        '-show_entries', 'stream=width,height,avg_frame_rate', '-of', 'json', str(video.resolve()),
    ]))['streams']
    fps = fmt['fps']
    if not info or fps <= 0 or abs(float(Fraction(info[0]['avg_frame_rate'])) - fps) > .001:
        raise ValueError('视频帧率与工程不符，请用原始恒帧率导出')
    if (info[0]['width'], info[0]['height']) != (fmt['width'], fmt['height']):
        raise ValueError('画幅与工程不符，无法准确遮字幕')
    width = 384 if fmt['width'] > fmt['height'] else WIDTH
    h = round(width * fmt['height'] / fmt['width'])
    step_x, step_y = width + PAD, h + BAR + PAD
    if not isinstance(beats, list) or not beats:
        raise ValueError('缺少镜头，请先运行 direct.py plan')
    targets = defaultdict(list)
    shots, pages = [], []
    previous = 0
    for i, beat in enumerate(beats):
        a, b, z = (beat[k] for k in ('start', 'hit', 'end'))
        if (not all(type(f) is int for f in (a, b, z)) or a != previous
                or not a <= b < z or type(beat['cover']) is not bool):
            raise ValueError(f'第 {i + 1} 镜帧段或 cover 异常')
        previous = z
        if i % ROWS == 0:
            pages.append(f'beats-{1 + i // ROWS:03}.png')
        for col, frame in enumerate((a, b, z - 1)):
            targets[frame].append((i, col))
        shots.append(dict(id=beat['id'], file=pages[-1], row=i % ROWS + 1,
                          frames=[a, b, z - 1], cover=beat['cover']))
    window = brand.get('production', {}).get('review_opening_seconds', 12)
    opening = [round(t * fps) for t in range(window) if round(t * fps) < previous]
    if not opening:
        raise ValueError('首屏抽样时间为空')
    indices = sorted(set(targets) | set(opening))
    try:
        font = ImageFont.load_default(size=14)
    except TypeError:  # Pillow before 10.1
        font = ImageFont.load_default()

    def sheet(cols, rows):
        return Image.new('RGB', (cols * step_x + PAD, rows * step_y + PAD), '#141b25')

    def cell(canvas, col, row, label, picture, frame):
        x, y = PAD + col * step_x, PAD + row * step_y
        draw = ImageDraw.Draw(canvas)
        draw.text((x, y + 4), label, font=font, fill='#ffc377')
        draw.text((x + 74, y + 4), f'f{frame}   {frame / fps:.3f}s', font=font, fill='white')
        canvas.paste(picture, (x, y + BAR))

    out.mkdir(parents=True, exist_ok=True)
    grid = sheet(4, math.ceil(len(opening) / 4))
    with tempfile.TemporaryDirectory(dir=out) as tmp:
        stage = Path(tmp)
        for frame, data in extract(video, indices, h, width):
            picture = Image.frombytes('RGB', (width, h), data)
            if frame in opening:
                j = opening.index(frame)
                cell(grid, j % 4, j // 4, 'OPEN', picture, frame)
            for i, col in targets[frame]:
                if i % ROWS == 0 and col == 0:
                    page = sheet(3, min(ROWS, len(beats) - i))
                key = 'opening_caption_' if beats[i]['cover'] else 'caption_'
                sx, sy = width / fmt['width'], h / fmt['height']
                picture.paste('#323742', (int(layout['caption_x'] * sx), int(layout[key+'top'] * sy),
                              math.ceil((layout['caption_x'] + layout['caption_width']) * sx),
                              math.ceil(layout[key+'bottom'] * sy)))
                label = ('IN', 'HIT', 'OUT')[col]
                cell(page, col, i % ROWS, f'{i + 1:02} {label}', picture, frame)
                if col == 2 and (i % ROWS == ROWS - 1 or i == len(beats) - 1):
                    page.save(stage / shots[i]['file'])
        grid.save(stage / 'opening.png')
        for name in ['opening.png', *pages]:
            (stage / name).replace(out / name)
    report = dict(video=video.name, fps=fps, frame_count=previous, sampled_frames=len(indices),
                  opening='opening.png', opening_frames=opening, pages=pages, shots=shots,
                  audio_heard=False, note='只抽取开头逐秒及每镜开始、落点、末帧。帧从 0 计，时间按恒帧率换算。'
                  '开头整屏保留字幕，逐镜页按配置遮字幕框，无法还原被挡内容。须另查原片遮挡、连续动作、口型和声音。')
    (out / 'proof.json').write_text(json.dumps(report, indent=2, ensure_ascii=False)+'\n', encoding='utf-8')
    return report


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('file', type=Path, nargs='?')
    cli.add_argument('--video', type=Path)
    cli.add_argument('--project', type=Path, default=Path.cwd())
    cli.add_argument('--out', type=Path, default=Path('proof'))
    args = cli.parse_args()
    if args.video and args.file:
        cli.error('只传一个视频路径')
    try:
        directory = args.project / args.out
        result = create(args.project, args.project / (args.video or args.file or 'outputs/video.mp4'), directory)
        print(json.dumps({**result, 'shots': len(result['shots']), 'out': str(directory)}, ensure_ascii=False))
    except (ValueError, KeyError, TypeError, ImportError, OSError, ZeroDivisionError,
            subprocess.CalledProcessError) as error:
        cli.exit(1, f'联系图生成失败　{error}\n')
