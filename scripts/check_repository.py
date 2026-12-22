#!/usr/bin/env python3
"""Check portable paths, metadata, owned asset integrity and local Markdown links."""
import argparse
import hashlib
import json
import re
from pathlib import Path
from voice_identity import CAST, voice_choice

ROOT = Path(__file__).resolve().parents[1]
SKIP = {'.git', 'node_modules', '__pycache__', '.venv', 'outputs', 'rendered', '.generated', 'voice-cache', '.local'}


def check(root=ROOT):
    errors = []
    data = json.loads((root / 'assets/registry.json').read_text())
    ids, paths, digests = set(), set(), {}
    for row in data['assets']:
        if row['id'] in ids or row['path'] in paths:
            errors.append('duplicate asset id/path')
        ids.add(row['id'])
        paths.add(row['path'])
        path = (root / row['path']).resolve()
        if not path.is_relative_to(root.resolve()) or not path.is_file():
            errors.append(f'missing/outside asset: {row["id"]}')
            continue
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        if digest != row['sha256']:
            errors.append(f'asset changed without updating registry: {row["id"]}')
        if digest in digests:
            errors.append(f'duplicate asset bytes: {row["id"]} / {digests[digest]}')
        digests[digest] = row['id']
    rules = json.loads((root / 'config/rules.json').read_text())['rules']
    for key in ('id','key'):
        if not rules or any(not item.get(key) or not item.get('rule') for item in rules) or len({r.get(key) for r in rules}) != len(rules):
            errors.append(f'missing or duplicate rule field: {key}')
    brand = json.loads((root / 'config/brand.json').read_text())
    media = brand.get('editorial_media', {})
    if (media.get('prefer_live_action_for_process') is not True
            or type(media.get('min_photos')) is not int or media['min_photos'] < 1):
        errors.append('Keep the narrative photo and assess live action for real processes')
    audience = brand['production'].get('audience', {})
    if set(audience.get('rewards', [])) != {'学到新知识', '解决问题', '提供情绪价值'}:
        errors.append('audience.rewards must cover all three audience benefits')
    for key in ('first_result_seconds', 'gap_review_ms', 'number_review_count'):
        if type(audience.get(key)) is not int or audience[key] <= 0:
            errors.append(f'invalid audience review threshold: {key}')
    if brand['voices'].get('allow_fallback') is not False:
        errors.append('voices.allow_fallback must be false')
    for speaker in CAST:
        try:
            voice_choice({'speaker': speaker}, brand)
        except ValueError as exc:
            errors.append(str(exc))
    pacing = brand['voices'].get('dialogue', {})
    for key in ('same_ms', 'switch_ms', 'question_ms', 'tail_ms'):
        if type(pacing.get(key)) is not int or pacing[key] < 0:
            errors.append(f'invalid dialogue timing: {key}')
    count = brand['production'].get('series_lookback')
    if type(count) is not int or count < 1:
        errors.append('series_lookback must be a positive number of local comparisons')
    for field in ('male_master','female_master','side_sheet','front_sheet','male_desk_sheet','female_desk_sheet','shiba_master'):
        if brand['characters'][field] not in paths:
            errors.append(f'unregistered host reference: {field}')
    for name, config, w, h, picture in [('landscape', brand, 1920, 1080, 1080),
                                        ('portrait', brand['portrait'], 1080, 1920, 1580)]:
        fmt, layout, header = config['format'], config['layout'], config['cover_header']
        if (fmt['orientation'], fmt['width'], fmt['height'], layout['picture_height']) != (name,w,h,picture):
            errors.append(f'{name}: incorrect video profile')
        if header['avatar'] not in paths:
            errors.append(f'{name}: unregistered avatar')
        left, right = layout['important_left'], layout['important_right']
        top, bottom = layout['douyin_top_safe_y'], layout['important_bottom']
        if not (0 <= left <= header['center_x']-100 < header['center_x']+100 <= right <= w
                and 0 <= top <= header['avatar_top']
                and header['avatar_top']+header['avatar_size']+32 <= header['name_baseline']
                and header['name_baseline']+header['title_gap'] < layout['subject_bottom'] <= bottom <= picture
                and left <= layout['caption_x'] < layout['caption_x']+layout['caption_width'] <= right
                and all(layout['subject_bottom'] < layout[k+'top'] < layout[k+'bottom'] <= picture
                        for k in ('caption_', 'opening_caption_'))):
            errors.append(f'{name}: inconsistent protected regions')
        if name == 'landscape':
            if not (left <= layout['footer_x'] and layout['footer_x']+200+layout['protected_gap'] <= layout['caption_x']
                    and bottom+layout['protected_gap'] <= layout['footer_y'] <= h-48
                    and bottom+layout['protected_gap'] <= min(layout['caption_top'],layout['opening_caption_top'])):
                errors.append('landscape: overlap in lower third')
        elif layout['caption_bottom'] >= layout['opening_caption_top']:
            errors.append('portrait: expected separate opening caption slot')
    for path in root.rglob('*'):
        rel = path.relative_to(root)
        if any(part in SKIP for part in rel.parts) or not path.is_file():
            continue
        if path.is_symlink():
            errors.append(f'symlink is not portable: {rel}')
        if path.stat().st_size > 10 * 1024 * 1024:
            errors.append(f'oversized non-library file: {rel}')
        if path.suffix not in {'.md', '.json', '.py', '.ts', '.tsx', '.yaml', '.yml', '.txt', '.cjs'}:
            continue
        text = path.read_text(encoding='utf-8')
        if re.search(r'/(?:Users|home)/[^\s/]+/', text) or re.search(r'/private/(?:var|tmp)/', text):
            errors.append(f'machine-specific path: {rel}')
        if re.search(r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----', text) or re.search(r'\bsk-[A-Za-z0-9]{32,}\b', text):
            errors.append(f'possible credential material: {rel}')
        if path.suffix == '.md':
            for link in re.findall(r'\]\(([^)]+)\)', text):
                target = link.strip('<>').split('#')[0]
                if not target or '://' in target or target.startswith(('mailto:', '#')):
                    continue
                if not (path.parent / target).exists():
                    errors.append(f'broken local Markdown link in {rel}: {target}')
    return dict(ok=not errors, errors=errors, assets=len(ids))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=ROOT)
    args = parser.parse_args()
    result = check(args.root)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    raise SystemExit(0 if result['ok'] else 1)
