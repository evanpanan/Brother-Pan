"""Local media preflight. Pixel counts do not certify focus, rights or a viewing."""
import datetime
import json
from pathlib import Path
import subprocess

from direct import filled, read
from series_review import digest


def probe(path):
    result = subprocess.run([
        'ffprobe', '-v', 'error', '-protocol_whitelist', 'file', '-select_streams', 'V:0',
        '-show_entries', 'stream=width,height,nb_frames:stream_side_data=rotation:format=format_name',
        '-of', 'json', str(path),
    ], check=True, capture_output=True, text=True, timeout=30)
    data = json.loads(result.stdout)
    if not data.get('streams'):
        raise ValueError('找不到图像或视频流')
    stream = data['streams'][0]
    w, h = stream['width'], stream['height']
    if any(abs(row.get('rotation', 0)) % 180 == 90 for row in stream.get('side_data_list', [])):
        w, h = h, w
    fmt = data['format']['format_name']
    still = (fmt in {'image2', 'image2pipe'} or fmt.endswith('_pipe')) and stream.get('nb_frames', '1') == '1'
    if not still and stream.get('nb_frames') == '1':
        raise ValueError('单帧视频不能充当实拍镜头')
    return ('photo' if still else 'video'), w, h


def pair(value):
    return isinstance(value, list) and len(value) == 2 and all(type(n) is int and n > 0 for n in value)


def snapshot(root):
    """Bind both declared framing and source bytes to the export review."""
    path = root/'real-media.json'
    return dict(manifest=digest(path),
                files={row['path']: digest(root/row['path']) for row in read(path)['clips']})


def check_media(root, data, brand, log=None):
    """log=None during preflight. Pass the export-bound viewing log for release."""
    policy = brand['editorial_media']
    manifest = root / 'real-media.json'
    if not manifest.is_file():
        return ['缺 real-media.json，登记本期真实照片及全部实拍片段']
    media = read(manifest)
    if not isinstance(media, dict) or not isinstance(media.get('clips'), list):
        return ['real-media.json 应提供 clips 数组']
    if type(data.get('finance', True)) is not bool:
        return ['finance 必须是布尔值']
    errors, seen, photos = [], set(), 0
    base = (root / 'public').resolve()
    if not base.is_relative_to(root.resolve()):
        return ['public 不能指向工程外的目录']
    scenes = {s['sceneId'] for s in data['scenes']}
    for i, row in enumerate(media['clips'], 1):
        label = f'实拍 {i}'
        try:
            if not isinstance(row, dict) or not filled(row.get('path')):
                raise ValueError('缺本地素材路径')
            label = row['path']
            path = (root / label).resolve()
            if not path.is_relative_to(base) or not path.is_file() or label != path.relative_to(root.resolve()).as_posix():
                raise ValueError('需使用工程内 public/ 相对路径')
            if row.get('scene') not in scenes:
                raise ValueError('填写实拍对应的真实 sceneId')
            if not all(filled(row.get(k)) for k in ('source', 'author', 'rights', 'date', 'role')):
                raise ValueError('缺来源、作者、许可、核对日期或叙事用途')
            datetime.date.fromisoformat(row['date'])
            kind, w, h = probe(path)
            if kind != row.get('kind'):
                raise ValueError('照片与视频类型不符')
            if max(w,h) < policy['min_long_edge'] or min(w,h) < policy['min_short_edge']:
                raise ValueError(f'片源只有 {w}×{h}，换高清原件或原创渲染')
            crop, display = row.get('crop'), row.get('display')
            if not pair(crop) or not pair(display):
                raise ValueError('缺最紧取景的有效像素 crop 和上屏像素 display')
            if not all(shown <= used <= raw for shown, used, raw in zip(display, crop, (w,h))):
                raise ValueError('取景超原片或需放大，改构图、换源或重渲')
            sha = digest(path)
            if kind == 'photo':
                if sha in seen:
                    raise ValueError('同一张照片只用一个连续区间')
                photos += 1
                seen.add(sha)
            if log is not None:
                review = log.get('media_review', {}).get(label, {})
                if review.get('sha256') != sha or not filled(review.get('detail')):
                    raise ValueError('缺对应文件指纹及成片原尺寸细节复核')
                if kind == 'video' and not filled(review.get('motion')):
                    raise ValueError('实拍视频须记录原速播放时主体运动、压缩和接缝表现')
        except (KeyError, TypeError, ValueError, OSError, subprocess.SubprocessError) as exc:
            errors.append(f'{label} · {exc}')
    if photos < policy['min_photos']:
        errors.append('正式片须有与叙事相关的高清真实照片，实拍视频、截屏或渲染不能顶替')
    if log is not None:
        presentation = log.get('presentation', {})
        for key, item in [('cover', '封面及标题'), ('sequence', '镜头、转场与字幕')]:
            if not filled(presentation.get(key)):
                errors.append('需对照近作说明本期如何设计' + item)
        if data.get('finance', True) and not filled(presentation.get('risk')):
            errors.append('核对财经片头尾的风险提示及字幕避让')
    return errors


if __name__ == '__main__':
    root = Path.cwd()
    data = read(root / 'src/episode.json')
    if data.get('audio'):
        problems = check_media(root, data, read(root / 'brand.json'))
        if problems:
            raise SystemExit('\n'.join(problems))
        for row in read(root / 'real-media.json')['clips']:
            print(row['scene'], row['path'], digest(root / row['path']))
        print('片源与取景尺寸通过。导出后按原尺寸复核细节和运动。')
