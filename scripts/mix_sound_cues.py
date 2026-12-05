#!/usr/bin/env python3
"""Mix a sound cue sheet against the narration and copy the original picture stream."""

import argparse
import json
import math
import os
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory


SAMPLE_RATE = 48000
SAMPLE_FORMAT = 'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo'
SFX_FADERS = {'highlight': -6, 'transition': -12, 'ambience': -15}


def probe(path):
    result = subprocess.run([
        'ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,duration:format=duration',
        '-of', 'json', str(path),
    ], check=True, capture_output=True, text=True)
    return json.loads(result.stdout)


def stream_duration(stream, media):
    value = stream.get('duration') or media.get('format', {}).get('duration')
    return None if value in (None, 'N/A') else float(value)


def number(value, field, minimum=0):
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
        raise ValueError(f'{field} must be a finite number')
    if value < minimum:
        raise ValueError(f'{field} must be at least {minimum}')
    return value


def input_clip(path, start, duration):
    return ['-ss', str(start), '-t', str(duration), '-i', str(path)]


def levels(input_args, *, true_peak=False):
    filter_name = 'ebur128=peak=true:framelog=verbose' if true_peak else f'{SAMPLE_FORMAT},astats'
    result = subprocess.run([
        'ffmpeg', '-hide_banner', '-nostats', *input_args, '-map', '0:a:0',
        '-af', filter_name, '-f', 'null', '-',
    ], check=True, capture_output=True, text=True)

    def last_value(pattern):
        matches = re.findall(pattern, result.stderr)
        if not matches:
            raise ValueError('Could not measure audio levels')
        return float(matches[-1])

    if true_peak:
        return last_value(r'Peak:\s+(-?\d+(?:\.\d+)?|-inf)\s+dBFS')
    return (last_value(r'Peak level dB: (\S+)'), last_value(r'RMS level dB: (\S+)'))


def cue_gain(cue, peak, rms, voice_peak):
    if cue['type'] == 'sfx':
        fader = number(cue.get('gain_db', SFX_FADERS.get(cue['scene'], -10)), 'gain_db', -80)
        target = voice_peak + fader
    else:
        foreground = cue['scene'] in {'hook_music', 'highlight'}
        fader = number(cue.get('gain_db', -18 if foreground else -22), 'gain_db', -80)
        target_rms = voice_peak + fader
        peak_limit = voice_peak - (9 if foreground else 12)
        target = min(peak_limit, peak + target_rms - rms)
    return max(-80, min(12, target - peak))


def load_cues(manifest, cue_sheet, duration):
    assets = {}
    for asset in json.loads(manifest.read_text(encoding='utf-8'))['assets']:
        if asset['id'] in assets:
            raise ValueError(f'Duplicate sound asset {asset["id"]}')
        assets[asset['id']] = asset
    sheet = json.loads(cue_sheet.read_text(encoding='utf-8'))
    if abs(number(sheet['duration'], 'cue sheet duration') - duration) > 0.05:
        raise ValueError('Cue sheet duration does not match the picture')

    lanes = {'sfx': [], 'short_music': []}
    probed = {}
    for cue in sorted(sheet['cues'], key=lambda row: number(row['time'], 'time')):
        asset = assets[cue['asset']]
        kind = cue['type']
        if kind not in lanes or kind != asset['type']:
            raise ValueError(f'Sound type mismatch for {asset["id"]}')
        path = (manifest.parent / asset['path']).resolve()
        if not path.is_file():
            raise ValueError(f'Missing audio file for {asset["id"]}: {path}')
        if path not in probed:
            media = probe(path)
            stream = next((s for s in media['streams'] if s['codec_type'] == 'audio'), None)
            if stream is None:
                raise ValueError(f'No audio stream in {path}')
            probed[path] = stream_duration(stream, media)
        clip_start = number(cue.get('source_start', 0), 'source_start')
        length = number(cue['duration'], 'cue duration', 1 / SAMPLE_RATE)
        first = round(cue['time'] * SAMPLE_RATE)
        last = round((cue['time'] + length) * SAMPLE_RATE)
        if last > round(duration * SAMPLE_RATE) or (kind == 'sfx' and length > 1.5):
            raise ValueError(f'Cue duration is outside the allowed range for {asset["id"]}')
        reported = number(asset['duration'], 'asset duration', 1 / SAMPLE_RATE)
        actual = probed[path]
        available = min(reported, actual) if actual is not None else reported
        if clip_start + length > available + 0.035:
            raise ValueError(f'Cue extends past the source audio for {asset["id"]}')
        if lanes[kind] and first < lanes[kind][-1]['last']:
            raise ValueError(f'Overlapping {kind} at {cue["time"]} seconds')
        lanes[kind].append({**cue, 'path': path, 'first': first, 'last': last, 'source_start': clip_start})
    return lanes


def add_lane(kind, lane, length, args, filters, input_index, voice_peak):
    labels = []
    position = 0

    def add_gap(samples):
        if samples:
            label = f'{kind}_gap{len(labels)}'
            filters.append(f'anullsrc=r=48000:cl=stereo,atrim=end_sample={samples},{SAMPLE_FORMAT}[{label}]')
            labels.append(f'[{label}]')

    for cue in lane:
        add_gap(cue['first'] - position)
        samples = cue['last'] - cue['first']
        clip_args = input_clip(cue['path'], cue['source_start'], cue['duration'])
        peak, rms = levels(clip_args)
        if not math.isfinite(peak):
            raise ValueError(f'Silent source cut for {cue["asset"]} at {cue["time"]} seconds')
        gain = cue_gain(cue, peak, rms, voice_peak)
        label = f'{kind}_cue{input_index}'
        fades = []
        if kind == 'short_music':
            requested_in = number(cue.get('fade_in', min(cue['duration'] * 0.12, 0.35)), 'fade_in')
            requested_out = number(cue.get('fade_out', min(cue['duration'] * 0.18, 0.55)), 'fade_out')
            fade_in = min(samples // 2, round(requested_in * SAMPLE_RATE))
            fade_out = min(samples - fade_in, round(requested_out * SAMPLE_RATE))
            if fade_in:
                fades.append(f'afade=t=in:ss=0:ns={fade_in}')
        else:
            fade_out = max(1, min(round(samples * 0.16), 1680))
        if fade_out:
            fades.append(f'afade=t=out:ss={samples - fade_out}:ns={fade_out}')
        filters.append(','.join([
            f'[{input_index}:a:0]{SAMPLE_FORMAT}', f'apad=whole_len={samples}',
            f'atrim=end_sample={samples}', 'asetpts=N/SR/TB', f'volume={gain:.3f}dB', *fades,
        ]) + f'[{label}]')
        args.extend(clip_args)
        labels.append(f'[{label}]')
        input_index += 1
        position = cue['last']
    add_gap(length - position)
    filters.append(f'{"".join(labels)}concat=n={len(labels)}:v=0:a=1[{kind}]')
    return input_index


def render_audio(path, voice, lanes, duration):
    length = round(duration * SAMPLE_RATE)
    args = []
    filters = []
    next_index = 0
    voice_peak = -8.0
    mix_labels = []
    has_narration = False
    if voice is not None:
        peak, _ = levels(['-i', str(voice)])
        voice_peak = peak if math.isfinite(peak) else voice_peak
        has_narration = math.isfinite(peak)
        args.extend(['-i', str(voice)])
        filters.append(
            f'[0:a:0]aresample=48000:async=1:first_pts=0,{SAMPLE_FORMAT},apad=whole_len={length},'
            f'atrim=end_sample={length}[voice]'
        )
        next_index += 1
        mix_labels.append('[voice]')

    for kind, lane in lanes.items():
        if lane:
            next_index = add_lane(kind, lane, length, args, filters, next_index, voice_peak)
            mix_labels.append(f'[{kind}]')
    if lanes['short_music'] and has_narration:
        threshold = max(0.001, 10 ** ((voice_peak - 26) / 20))
        filters.extend([
            '[voice]asplit=2[narration][control]',
            f'[short_music][control]sidechaincompress=threshold={threshold:.7f}:'
            'ratio=4:attack=10:release=190:knee=2.4:detection=rms[ducked_music]',
        ])
        mix_labels = ['[narration]' if label == '[voice]' else label for label in mix_labels]
        mix_labels = ['[ducked_music]' if label == '[short_music]' else label for label in mix_labels]
    if mix_labels:
        filters.append(f'{"".join(mix_labels)}amix=inputs={len(mix_labels)}:normalize=0:duration=longest[mix]')
    else:
        filters.append(f'anullsrc=r=48000:cl=stereo,atrim=end_sample={length}[mix]')
    subprocess.run([
        'ffmpeg', '-v', 'error', '-nostdin', *args, '-filter_complex', ';'.join(filters),
        '-map', '[mix]', '-c:a', 'pcm_f32le', str(path),
    ], check=True)


def mix(video, manifest, cue_sheet, out, voice=None):
    media = probe(video)
    video_stream = next((s for s in media['streams'] if s['codec_type'] == 'video'), None)
    if video_stream is None:
        raise ValueError('Input has no picture stream')
    duration = stream_duration(video_stream, media)
    if not duration or duration <= 0:
        raise ValueError('Input has no usable picture duration')
    if voice is None and any(s['codec_type'] == 'audio' for s in media['streams']):
        voice = video
    if out.exists():
        raise ValueError(f'Output already exists: {out}')
    lanes = load_cues(manifest, cue_sheet, duration)
    with TemporaryDirectory(prefix='pan-sound-', dir=out.parent) as directory:
        audio = Path(directory) / 'mix.wav'
        render_audio(audio, voice, lanes, duration)
        premaster_peak = levels(['-i', str(audio)], true_peak=True)
        master_gain = min(0, -2.0 - premaster_peak)
        candidate = Path(directory) / out.name
        for _ in range(2):
            subprocess.run([
                'ffmpeg', '-v', 'error', '-nostdin', '-y', '-i', str(video), '-i', str(audio),
                '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
                '-af', f'volume={master_gain:.3f}dB', '-movflags', '+faststart', str(candidate),
            ], check=True)
            peak = levels(['-i', str(candidate)], true_peak=True)
            if peak <= -1:
                os.link(candidate, out)
                return {'output': str(out), 'duration': duration, 'cue_count': sum(map(len, lanes.values())),
                        'true_peak_dbtp': peak if math.isfinite(peak) else None, 'master_gain_db': master_gain}
            master_gain -= peak + 1.5
        raise ValueError('Encoded mix exceeded the true-peak ceiling')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for flag in ('video', 'manifest', 'cues', 'out'):
        parser.add_argument(f'--{flag}', type=Path, required=True)
    parser.add_argument('--voice', type=Path, help='Clean narration track. Defaults to the video audio stream.')
    args = parser.parse_args()
    try:
        result = mix(args.video, args.manifest, args.cues, args.out, args.voice)
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as exc:
        parser.exit(1, f'Mix failed: {exc}\n')
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
