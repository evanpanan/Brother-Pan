#!/usr/bin/env python3
"""Choose and time sound cues from a local manifest and the rendered picture timeline."""

import argparse
import json
import math
from bisect import bisect_left
from pathlib import Path


TYPES = {'sfx', 'short_music'}
SOURCE_RANK = {'animation': 2, 'cut': 1, 'subtitle': 0}
MAX_SFX_SECONDS = 1.5
DEFAULT_MIN_SFX_GAP = 0.2
SFX_LEVELS_DB = {'highlight': -6, 'transition': -12, 'ambience': -15}


def number(value, field, minimum=None):
    if (isinstance(value, bool) or not isinstance(value, (int, float))
            or not math.isfinite(value) or (minimum is not None and value < minimum)):
        raise ValueError(f'{field} 需要有效数值')
    return value


def nonempty_text(value, field):
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f'{field} 需要非空文本')
    return value


def records(data, field):
    items = data.get(field) if isinstance(data, dict) else None
    if not isinstance(items, list) or not all(isinstance(item, dict) for item in items):
        raise ValueError(f'{field} 需要对象列表')
    return items


def load_assets(manifest):
    assets = {}
    for asset in records(manifest, 'assets'):
        asset_id = nonempty_text(asset.get('id'), 'assets[].id')
        if asset_id in assets:
            raise ValueError(f'音频素材 ID 重复 {asset_id}')
        nonempty_text(asset.get('path'), f'{asset_id}.path')
        if asset.get('type') not in ('sfx', 'short_music'):
            raise ValueError(f'{asset_id}.type 需要 sfx 或 short_music')
        duration = number(asset.get('duration'), f'{asset_id}.duration', 0)
        source_start = number(asset.get('source_start', 0), f'{asset_id}.source_start', 0)
        if source_start >= duration:
            raise ValueError(f'{asset_id}.source_start 需要早于素材结尾')
        if 'gain_db' in asset:
            number(asset['gain_db'], f'{asset_id}.gain_db')
        scenes = asset.get('scenes')
        if not isinstance(scenes, list) or not scenes:
            raise ValueError(f'{asset_id}.scenes 需要至少一个适用场景')
        for scene in scenes:
            nonempty_text(scene, f'{asset_id}.scenes[]')
        assets[asset_id] = asset
    return assets


def choose_asset(event, assets):
    asset_id = event.get('asset')
    effect_type = event.get('type')
    if effect_type is not None and effect_type not in ('sfx', 'short_music'):
        raise ValueError(f'{event["label"]}.type 需要 sfx 或 short_music')
    if asset_id is not None:
        asset_id = nonempty_text(asset_id, 'events[].asset')
        asset = assets.get(asset_id)
        if not asset:
            raise ValueError(f'未登记的素材 ID {asset_id}')
        if effect_type is not None and asset['type'] != effect_type:
            raise ValueError(f'{event["label"]} 的音效类型与素材 {asset_id} 不一致')
        return asset
    if effect_type is None:
        effect_type = 'short_music' if event['scene'] == 'hook_music' else 'sfx'
    return next((asset for asset in assets.values()
                 if asset['type'] == effect_type and event['scene'] in asset['scenes']), None)


def build_candidate(event, assets, total_duration):
    label = nonempty_text(event.get('label'), 'events[].label')
    scene = nonempty_text(event.get('scene'), f'{label}.scene')
    source = nonempty_text(event.get('source'), f'{label}.source')
    if source not in SOURCE_RANK:
        raise ValueError(f'{label}.source 需要 animation、cut 或 subtitle')
    if 'time' in event and 'start' in event and event['time'] != event['start']:
        raise ValueError(f'{label} 的 time 与 start 不一致')
    time = number(event.get('time', event.get('start')), f'{label}.time', 0)
    if time >= total_duration:
        raise ValueError(f'{label}.time 需要早于成片结尾')
    priority = number(event.get('priority', 0), f'{label}.priority')
    clip_limit = total_duration - time
    if 'duration' in event:
        clip_limit = min(clip_limit, number(event['duration'], f'{label}.duration', 0))
    if 'end' in event:
        clip_limit = min(clip_limit, number(event['end'], f'{label}.end', time) - time)
    if clip_limit <= 0:
        raise ValueError(f'{label} 需要正的片段时长')

    cue = {'time': time, 'label': label, 'scene': scene, 'source': source, 'priority': priority}
    if 'shot_id' in event:
        cue['shot_id'] = nonempty_text(event['shot_id'], f'{label}.shot_id')
    if 'frame' in event:
        frame = event['frame']
        if type(frame) is not int or frame < 0:
            raise ValueError(f'{label}.frame 需要非负整数')
        cue['frame'] = frame
    asset = choose_asset(event, assets)
    if not asset:
        return cue, 'no_matching_asset'
    effect_type = asset['type']
    source_start = number(event.get('source_start', asset.get('source_start', 0)), f'{label}.source_start', 0)
    remaining_duration = asset['duration'] - source_start
    if remaining_duration <= 0:
        raise ValueError(f'{label}.source_start 需要早于素材结尾')
    duration = min(remaining_duration, clip_limit)
    if effect_type == 'sfx':
        duration = min(duration, MAX_SFX_SECONDS)
        default_gain = SFX_LEVELS_DB.get(scene, -10)
    else:
        default_gain = -18 if scene in {'hook_music', 'highlight'} else -22
    gain = number(event.get('gain_db', asset.get('gain_db', default_gain)), f'{label}.gain_db')
    cue.update(asset=asset['id'], type=effect_type, duration=duration, gain_db=gain, source_start=source_start)
    if effect_type == 'short_music':
        cue['fade_in'] = min(0.25, duration / 4)
        cue['fade_out'] = min(0.45, duration / 3)
    return cue, None


def find_conflict(cues, cue, gap):
    index = bisect_left([accepted['time'] for accepted in cues], cue['time'])
    margin = 1e-9
    if index > 0:
        previous = cues[index - 1]
        if cue['time'] + margin < previous['time'] + previous['duration'] + gap:
            return index, previous
    if index < len(cues):
        following = cues[index]
        if following['time'] == cue['time'] or following['time'] + margin < cue['time'] + cue['duration'] + gap:
            return index, following
    return index, None


def build_cues(manifest, timeline, *, min_gap=DEFAULT_MIN_SFX_GAP):
    """Select cues without moving their input timing. Keep rejected events visible for review."""
    assets = load_assets(manifest)
    events = records(timeline, 'events')
    duration = number(timeline.get('duration'), 'duration', 0)
    if duration <= 0:
        raise ValueError('duration 需要正的成片时长')
    number(min_gap, 'min_gap', 0)
    candidates, skipped = [], []
    for event in events:
        cue, reason = build_candidate(event, assets, duration)
        if reason:
            skipped.append({**cue, 'reason': reason})
        else:
            candidates.append(cue)
    candidates.sort(key=lambda cue: (-cue['priority'], -SOURCE_RANK[cue['source']], cue['time']))
    selected = {kind: [] for kind in TYPES}
    for cue in candidates:
        kind = cue['type']
        track = selected[kind]
        index, conflict = find_conflict(track, cue, min_gap if kind == 'sfx' else 0)
        if conflict:
            skipped.append({**cue, 'reason': 'cue_conflict', 'kept': conflict['label']})
        else:
            track.insert(index, cue)
    cues = sorted(selected['sfx'] + selected['short_music'], key=lambda cue: (cue['time'], cue['type']))
    return {'duration': duration, 'cues': cues, 'skipped': sorted(skipped, key=lambda cue: cue['time'])}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--manifest', required=True, type=Path)
    parser.add_argument('--events', required=True, type=Path)
    parser.add_argument('--out', required=True, type=Path)
    parser.add_argument('--min-gap', type=float, default=DEFAULT_MIN_SFX_GAP, help='短音效之间至少留出的秒数')
    args = parser.parse_args()
    try:
        manifest = json.loads(args.manifest.read_text(encoding='utf-8-sig'))
        timeline = json.loads(args.events.read_text(encoding='utf-8-sig'))
        result = build_cues(manifest, timeline, min_gap=args.min_gap)
        args.out.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    except (ValueError, OSError) as error:
        parser.exit(2, f'{error}\n')


if __name__ == '__main__':
    main()
