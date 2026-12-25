#!/usr/bin/env python3
"""Create a portable isolated episode from the reusable library."""
import argparse
import hashlib
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
QUALITY_TOOLS = ('voice_identity.py', 'footage.py', 'proof_sheet.py', 'direct.py', 'review_episode.py', 'series_review.py', 'audit_episode.py', 'caption_rules.py',
                 'check_repeated_picture.py', 'check_portrait_stability.py', 'check_static_picture.py', 'verify_export.py')
AUDIO_TOOLS = ('episode_sound.py', 'sound_cues.py', 'mix_sound_cues.py')


def episode_brand(root, orientation=None):
    """Resolve one canvas before copying any files. Publishing stills are independent."""
    brand = json.loads((root / 'config/brand.json').read_text(encoding='utf-8'))
    portrait = brand.pop('portrait')
    if orientation == 'portrait':
        brand['format'].update(portrait['format'])
        for field in ('layout', 'cover_header', 'body_overlays'):
            brand[field] = portrait[field]
    elif orientation not in (None, 'landscape'):
        raise ValueError('orientation must be landscape or portrait')
    return brand


def create(out, asset_ids=(), root=ROOT, *, topic=None, orientation=None):
    out = Path(out).resolve()
    if out.exists() and any(out.iterdir()):
        raise ValueError('Output must be new or empty; existing episode is not overwritten')
    if topic is not None and not topic.strip():
        raise ValueError('Production topic cannot be empty')
    brand = episode_brand(root, orientation)
    shutil.copytree(root / 'assets/starter', out, dirs_exist_ok=True)
    shutil.copytree(root / 'library', out / 'src/library')
    (out / 'public').mkdir(exist_ok=True)
    registry = json.loads((root / 'assets/registry.json').read_text())['assets']
    index = {r['id']: r for r in registry}
    # Pin this project's approved cast. Later library updates do not migrate old projects.
    cast = {}
    for key in ('hosts-side', 'hosts-front', 'pan-avatar', 'pan-master', 'chili-master', 'pan-desk-poses', 'chili-desk-poses', 'shiba-rest'):
        row = index[key]
        source = root / row['path']
        local = root / '.local/pan-avatar.png'
        override = key == 'pan-avatar' and local.is_file() and not local.is_symlink()
        if override:
            source = local
        shutil.copy2(source, out / 'public' / source.name)
        cast[source.name] = hashlib.sha256(source.read_bytes()).hexdigest() if override else row['sha256']
    brand['characters']['asset_sha256'] = cast
    for name in ('head.woff', 'OFL-NotoSansSC.txt', 'MaShanZheng-Regular.ttf', 'OFL-MaShanZheng.txt'):
        shutil.copy2(root / 'assets/fonts' / name, out / 'public' / name)
    effects = json.loads((root / 'config/audio_manifest.json').read_text())['assets']
    audio_index = {row['id']: row for row in effects}
    manifest = []
    audio_assets = []
    for asset_id in asset_ids:
        row = index[asset_id]
        if row['kind'] not in {'background', 'illustration', 'reference', 'sound-effect'}:
            raise ValueError('Optional copy accepts image and sound-effect assets; code is already copied')
        target = out / 'public' / Path(row['path']).name
        if target.exists():
            raise ValueError('Asset filename collision')
        shutil.copy2(root / row['path'], target)
        manifest.append(dict(id=asset_id, path='public/' + target.name, kind=row['kind'], sha256=row['sha256'], origin=row['origin']))
        if asset_id in audio_index:
            audio_assets.append(dict(audio_index[asset_id], path=target.relative_to(out).as_posix()))
    (out / 'asset-manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    (out / 'audio_manifest.json').write_text(
        json.dumps({'assets': audio_assets}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8',
    )
    (out / 'tools').mkdir(exist_ok=True)
    for script in AUDIO_TOOLS:
        shutil.copy2(root / 'scripts' / script, out / 'tools' / script)
    (out / 'brand.json').write_text(json.dumps(brand, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    if topic:
        for name in QUALITY_TOOLS:
            shutil.copy2(root/'scripts'/name, out/'tools'/name)
        shutil.copytree(root/'assets/production',out/'src',dirs_exist_ok=True)
        def write(name,data):
            (out/name).write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
        write('script.json', [])
        write('real-media.json', {'videoPlan': {'mode': '', 'reason': ''}, 'clips': []})
        review = json.loads((out/'visual-review.json').read_text())
        review.update(media_review={}, presentation=dict(cover='', sequence='', risk='', ai_production_badges=None))
        write('visual-review.json', review)
        write('src/episode.json',dict(title=topic, finance=True, account=brand['account'], fps=brand['format']['fps'],
                                      sources=[], scenes=[]))
        write('src/scene-kinds.json', [])
        write('src/beats.json', [])
        package=json.loads((out/'package.json').read_text())
        package['scripts'].update({'plan':'python3 tools/direct.py plan',
                                   'series':'python3 tools/series_review.py',
                                   'media':'python3 tools/footage.py',
                                   'prerender':'npm run plan && npm run media && python3 tools/audit_episode.py . && npm run check',
                                   'scan':'python3 tools/review_episode.py scan',
                                   'release':'python3 tools/review_episode.py release'})
        write('package.json', package)
    return out


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--assets', nargs='*', default=[])
    parser.add_argument('--topic', help='Create a clean production workspace. Omit for the silent library demo.')
    parser.add_argument('--orientation', choices=('landscape', 'portrait'),
                        help='Default 16:9 landscape. Choose portrait only for an explicit 9:16 request.')
    args = parser.parse_args()
    print(create(args.out, args.assets, topic=args.topic, orientation=args.orientation))
