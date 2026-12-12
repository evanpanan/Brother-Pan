#!/usr/bin/env python3
"""Build and mix sound cues from a rendered Remotion episode timeline."""

import argparse
import json
import math
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory


def picture_events(episode, beats=()):
    """Turn marked action frames, cuts, and on-screen captions into cue events."""
    fps = episode['fps']
    if not isinstance(fps, (int, float)) or not math.isfinite(fps) or fps <= 0:
        raise ValueError('Episode FPS must be positive')
    scenes = episode['scenes']
    if not scenes:
        raise ValueError('Episode contains no shots')
    events = []
    cursor = 0
    for shot in scenes:
        shot_id = shot['sceneId']
        start = shot['start']
        frames = shot['frames']
        if start != cursor or type(frames) is not int or frames < 1:
            raise ValueError(f'{shot_id}: invalid or discontinuous shot timing')
        cursor += frames

        def add(mark, frame, source, fallback_label):
            if type(frame) is not int or not 0 <= frame < frames:
                raise ValueError(f'{shot_id}: {fallback_label} starts outside the shot')
            event = dict(mark)
            end_frame = event.pop('endFrame', None)
            if end_frame is not None:
                if type(end_frame) is not int or not frame < end_frame <= frames:
                    raise ValueError(f'{shot_id}: {fallback_label} has an invalid endFrame')
                event['end'] = (start + end_frame) / fps
            event.update(
                frame=start + frame,
                time=(start + frame) / fps,
                source=source,
                shot_id=shot_id,
            )
            event.setdefault('label', fallback_label)
            events.append(event)

        for beat in beats:
            if 'sound' not in beat or not start <= beat['start'] < cursor:
                continue
            if not beat['start'] <= beat['hit'] < beat['end'] <= cursor:
                raise ValueError(f'{shot_id}: invalid beat timing')
            add(beat['sound'], beat['hit']-start, 'animation', beat['id'])
        action_ids = set()
        for action in shot.get('visual', {}).get('actions', []):
            action_id = action['id']
            if action_id in action_ids:
                raise ValueError(f'{shot_id}: duplicate action marker {action_id}')
            action_ids.add(action_id)
            if 'sound' in action:
                add(action['sound'], action['frame'], 'animation', action_id)
        if 'cutSound' in shot:
            add(shot['cutSound'], 0, 'cut', shot_id)
        for caption_sound in shot.get('captionSounds', []):
            mark = dict(caption_sound)
            phrase = mark.pop('match')
            if not isinstance(phrase, str) or not phrase.strip():
                raise ValueError(f'{shot_id}: caption match must be nonempty text')
            matches = [cap for cap in shot.get('caps', []) if phrase in cap['text']]
            if len(matches) != 1:
                raise ValueError(f'{shot_id}: expected one finalized caption matching {phrase!r}')
            caption_frame = math.ceil(matches[0]['startMs'] * fps / 1000 - 1e-9)
            add(mark, caption_frame, 'subtitle', phrase)
    return {'duration': cursor / fps, 'events': sorted(events, key=lambda event: event['time'])}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--episode', type=Path, default=Path('src/episode.json'))
    parser.add_argument('--manifest', type=Path, default=Path('audio_manifest.json'))
    parser.add_argument('--video', type=Path, default=Path('outputs/video.mp4'))
    parser.add_argument('--out', type=Path, default=Path('outputs/video-with-sound.mp4'))
    parser.add_argument('--cues', type=Path, help='Default: sound_cues.json next to --out')
    parser.add_argument('--voice', type=Path, help='Use a separate clean narration track')
    args = parser.parse_args()
    siblings = Path(__file__).resolve().parent
    cues = args.cues or args.out.with_name('sound_cues.json')
    try:
        inputs = [args.episode, args.manifest, args.video] + ([args.voice] if args.voice else [])
        input_paths = {path.resolve() for path in inputs}
        output_paths = {path.resolve() for path in (args.out, cues)}
        if len(output_paths) != 2 or output_paths & input_paths:
            raise ValueError('Mixed video and cue sheet must use different paths from each other and from the inputs')
        if not args.video.is_file():
            raise ValueError(f'Render the narration version first: {args.video}')
        beats = args.episode.with_name('beats.json')
        events = picture_events(json.loads(args.episode.read_text(encoding='utf-8')),
                                json.loads(beats.read_text(encoding='utf-8')) if beats.exists() else [])
        cues.parent.mkdir(parents=True, exist_ok=True)
        args.out.parent.mkdir(parents=True, exist_ok=True)
        with (
            TemporaryDirectory(prefix='.sound-cues-', dir=cues.parent) as cue_work,
            TemporaryDirectory(prefix='.sound-video-', dir=args.out.parent) as mix_work,
        ):
            event_path = Path(cue_work) / 'picture_events.json'
            staged_cues = Path(cue_work) / 'sound_cues.json'
            staged_video = Path(mix_work) / args.out.name
            event_path.write_text(json.dumps(events, ensure_ascii=False), encoding='utf-8')
            subprocess.run(
                [sys.executable, str(siblings / 'sound_cues.py'), '--manifest', str(args.manifest),
                 '--events', str(event_path), '--out', str(staged_cues)],
                check=True,
            )
            command = [
                sys.executable, str(siblings / 'mix_sound_cues.py'), '--video', str(args.video),
                '--manifest', str(args.manifest), '--cues', str(staged_cues), '--out', str(staged_video),
            ]
            if args.voice:
                command.extend(['--voice', str(args.voice)])
            result = subprocess.run(command, check=True, capture_output=True, text=True)
            staged_cues.replace(cues)
            staged_video.replace(args.out)
            report = json.loads(result.stdout)
            report.update(output=str(args.out), cue_sheet=str(cues))
            print(json.dumps(report, ensure_ascii=False, indent=2))
            return 0
    except (KeyError, TypeError, ValueError, OSError) as exc:
        parser.exit(2, f'episode_sound: {exc}\n')
    except subprocess.CalledProcessError as exc:
        if exc.stderr:
            print(exc.stderr, end='', file=sys.stderr)
        return exc.returncode


if __name__ == '__main__':
    raise SystemExit(main())
