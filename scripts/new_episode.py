#!/usr/bin/env python3
"""Create a portable isolated episode from the reusable library."""
import argparse
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AUDIO_TOOLS = ('episode_sound.py', 'sound_cues.py', 'mix_sound_cues.py')


def create(out, asset_ids=(), root=ROOT):
    out = Path(out).resolve()
    if out.exists() and any(out.iterdir()):
        raise ValueError('Output must be new or empty; existing episode is not overwritten')
    shutil.copytree(root / 'assets/starter', out, dirs_exist_ok=True)
    shutil.copytree(root / 'library', out / 'src/library')
    (out / 'public').mkdir(exist_ok=True)
    for name in ['host-poses.png', 'front-poses.png', 'pan-avatar.png']:
        shutil.copy2(root / 'assets/characters' / name, out / 'public' / name)
    shutil.copy2(root / 'assets/fonts/head.woff', out / 'public/head.woff')
    shutil.copy2(root / 'assets/fonts/OFL-NotoSansSC.txt', out / 'public/OFL-NotoSansSC.txt')
    registry = json.loads((root / 'assets/registry.json').read_text())['assets']
    index = {r['id']: r for r in registry}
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
    (out / 'brand.json').write_text((root / 'config/brand.json').read_text())
    return out


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--assets', nargs='*', default=[])
    args = parser.parse_args()
    print(create(args.out, args.assets))
