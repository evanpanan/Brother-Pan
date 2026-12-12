#!/usr/bin/env python3
"""Check streams and complete decoding, without claiming visual/audio review."""
import argparse
import json
import subprocess
from fractions import Fraction
from pathlib import Path


def configured_format():
    root = Path(__file__).resolve().parents[1]
    config_path = root / 'config/brand.json'
    if not config_path.exists():
        config_path = root / 'brand.json'
    return json.loads(config_path.read_text(encoding='utf-8'))['format']


def verify(path, allow_silent=False, width=None, height=None, fps=None):
    if None in (width, height, fps):
        default = configured_format()
        width = default['width'] if width is None else width
        height = default['height'] if height is None else height
        fps = default['fps'] if fps is None else fps
    info = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(path)]))
    videos = [s for s in info['streams'] if s['codec_type'] == 'video']
    audio = [s for s in info['streams'] if s['codec_type'] == 'audio']
    errors = []
    if not videos:
        errors.append('No video stream')
    else:
        if (videos[0]['width'], videos[0]['height']) != (width, height):
            errors.append('Dimensions differ from the requested format')
        try:
            actual_fps = float(Fraction(videos[0]['avg_frame_rate']))
            if abs(actual_fps - fps) > .01:
                errors.append('Frame rate differs from requested fps')
        except (KeyError, ValueError, ZeroDivisionError):
            errors.append('Video has no usable frame rate')
    if not audio and not allow_silent:
        errors.append('No audio stream; only intentional silent demos may use --allow-silent')
    subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-i', str(path), '-f', 'null', '-'], check=True, capture_output=True)
    return dict(ok=not errors, errors=errors, duration=float(info['format']['duration']),
                width=videos[0]['width'] if videos else None, height=videos[0]['height'] if videos else None,
                complete_decode=True, has_audio=bool(audio), realtime_review='not_performed_by_this_script')


if __name__ == '__main__':
    default_format = configured_format()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('video', type=Path)
    parser.add_argument('--allow-silent', action='store_true')
    parser.add_argument('--width', type=int, default=default_format['width'])
    parser.add_argument('--height', type=int, default=default_format['height'])
    parser.add_argument('--fps', type=float, default=default_format['fps'])
    args = parser.parse_args()
    result = verify(args.video, args.allow_silent, args.width, args.height, args.fps)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    raise SystemExit(0 if result['ok'] else 1)
