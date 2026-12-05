#!/usr/bin/env python3
"""Save a local review snapshot from the official Douyin CLI video list."""

import argparse
from datetime import datetime, timezone
from html import escape
import json
from pathlib import Path
import subprocess
from zoneinfo import ZoneInfo


ROOT = Path(__file__).resolve().parents[1]
REVIEW_DIR = ROOT / '.local' / 'douyin-review'
SHANGHAI = ZoneInfo('Asia/Shanghai')
FIELDS = {
    'views': ('ViewCountI64', 'ViewCount', 'PlayCountI64', 'PlayCount'),
    'likes': ('DiggCountI64', 'DiggCount', 'LikeCount'),
    'comments': ('CommentCountI64', 'CommentCount'),
    'shares': ('ShareCountI64', 'ShareCount'),
    'saves': ('CollectCountI64', 'CollectCount', 'FavoriteCount'),
}


def keys(value):
    return {key.replace('_', '').casefold(): item for key, item in value.items()} if isinstance(value, dict) else {}


def get(data, *names):
    return next((data[name.casefold()] for name in names if data.get(name.casefold()) is not None), None)


def count(value):
    if isinstance(value, str) and value.isascii() and value.isdecimal():
        value = int(value)
    return value if type(value) is int and value >= 0 else None


def iso_time(value):
    epoch = count(value)
    if not epoch:
        return None
    try:
        second = epoch / 1000 if epoch >= 10**11 else epoch
        return datetime.fromtimestamp(second, timezone.utc).isoformat(timespec='seconds')
    except (ValueError, OverflowError, OSError):
        return None


def video_rows(response):
    """Read a video-list page, preserving the actual next cursor when present."""
    cursor = None
    while isinstance(response, dict):
        data = keys(response)
        code = get(data, 'StatusCode', 'ErrorCode', 'ErrNo', 'Code')
        if data.get('ok') is False or data.get('success') is False or code not in (None, 0, '0', 200, '200'):
            raise ValueError('抖音返回业务错误，请检查授权状态和作品读取权限。')
        if get(data, 'HasMore') in (False, 0, '0'):
            cursor = None
        else:
            cursor = count(get(data, 'Cursor', 'NextCursor', 'MaxTime')) or cursor
        rows = get(data, 'AwemeList', 'VideoList', 'ItemList', 'Items', 'Videos', 'List')
        response = rows if rows is not None else get(data, 'Data', 'Result')
    if not isinstance(response, list) or not all(isinstance(row, dict) for row in response):
        raise ValueError('作品列表的返回结构无法识别，核对当前 CLI 版本再读取。')
    return response, cursor


def normalize(response):
    rows, cursor = video_rows(response)
    videos = []
    for raw in rows:
        item = keys(raw)
        item.update(keys(get(item, 'AwemeInfo', 'VideoInfo', 'ItemInfo')))
        base = keys(get(item, 'BaseInfo'))
        stats = {**item, **keys(get(item, 'StatisticsInfo', 'Statistics', 'Stats', 'AwemeStatistics'))}
        item_id = get(base, 'Id') or get(item, 'AwemeId', 'ItemId', 'VideoId')
        title_fields = {**item, **base}
        title = next((title_fields[name] for name in ('itemtitle', 'title', 'desc', 'description', 'caption')
                      if isinstance(title_fields.get(name), str) and title_fields[name].strip()), None)
        videos.append({
            'id': str(item_id) if count(item_id) else None,
            'title': title,
            'published_at': iso_time(get(title_fields, 'CreateTime', 'PublishTime')),
            **{field: count(get(stats, *aliases)) for field, aliases in FIELDS.items()},
        })
    return videos, cursor


def markdown(snapshot):
    def display_time(value):
        return datetime.fromisoformat(value).astimezone(SHANGHAI).strftime('%Y-%m-%d %H:%M:%S') if value else '—'

    operation = '导入时间' if snapshot.get('mode') == 'import' else '读取时间'
    recorded_at = display_time(snapshot['recorded_at'])
    lines = [
        '# 抖音作品互动快照', '',
        f"{operation} {recorded_at}（北京时间） · 作品 {len(snapshot['videos'])} 条", '',
        '取自 `video list`。这些是作品快照。缺字段用「—」，0 表示接口明确返回零。',
        '完播率、留存曲线和作品涨粉从创作者中心核对。比较表现时对齐发布后经过的时间。', '',
        '| 作品 | 发布时间（北京时间） | 播放 | 点赞 | 评论 | 分享 | 收藏 |',
        '| --- | --- | ---: | ---: | ---: | ---: | ---: |',
    ]
    for item in snapshot['videos']:
        title = escape(' '.join((item['title'] or '未命名作品').split()))
        title = title.replace('[', '&#91;').replace('`', '&#96;').replace('|', '\\|')
        metrics = [str(item[field]) if item[field] is not None else '—' for field in FIELDS]
        lines.append('| ' + ' | '.join([title, display_time(item['published_at']), *metrics]) + ' |')
    if snapshot['next_cursor']:
        lines.extend(['', f"往前翻页可用 `--before {snapshot['next_cursor']}`。"])
    return '\n'.join(lines) + '\n'


def cli_review(binary, page_size, before):
    args = [binary, 'video', 'list', '--count', str(page_size)]
    if before:
        args.extend(['--max-time', str(before)])
    result = subprocess.run(args, capture_output=True, encoding='utf-8', timeout=45, check=False)
    if result.returncode:
        raise ValueError('官方 CLI 未返回作品。用同一安装的 `auth status` 检查扫码授权。')
    return json.loads(result.stdout)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cli', default='douyin-open-cli', help='官方 CLI 程序名或绝对路径')
    parser.add_argument('--count', type=int, default=10, help='本次读取条数，1–30')
    parser.add_argument('--before', type=int, help='前页返回的毫秒级 Cursor')
    parser.add_argument('--input', type=Path, help='用已有的本地 video list JSON 生成报告')
    args = parser.parse_args()
    if not 1 <= args.count <= 30 or (args.before is not None and args.before < 1):
        parser.error('--count 必须在 1–30，--before 必须为正整数。')
    try:
        payload = (json.loads(args.input.read_text(encoding='utf-8-sig')) if args.input
                   else cli_review(args.cli, args.count, args.before))
        videos, cursor = normalize(payload)
        now = datetime.now(timezone.utc)
        snapshot = {
            'source': 'douyin-open-cli video list',
            'recorded_at': now.isoformat(timespec='seconds'),
            'mode': 'import' if args.input else 'live',
            'next_cursor': cursor,
            'videos': videos,
        }
        folder = REVIEW_DIR / now.strftime('%Y%m%dT%H%M%S.%fZ')
        folder.mkdir(mode=0o700, parents=True)
        (folder / 'snapshot.json').write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        report = folder / '复盘快照.md'
        report.write_text(markdown(snapshot), encoding='utf-8')
    except (OSError, ValueError, subprocess.TimeoutExpired) as error:
        parser.exit(1, f'读取抖音数据失败：{error}\n')
    print(report)


if __name__ == '__main__':
    main()
