#!/usr/bin/env python3
"""Search the small metadata index without reading all source/assets."""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def search(query, limit=8):
    words = query.lower().split()
    rows = json.loads((ROOT / 'assets/registry.json').read_text())['assets']
    hits = []
    for row in rows:
        corpus = ' '.join(str(row.get(k, '')) for k in ['id', 'tags', 'description', 'kind']).lower()
        score = sum(word in corpus for word in words)
        if score:
            hits.append((score, row))
    return [row for _, row in sorted(hits, key=lambda x: (-x[0], x[1]['id']))[:limit]]


def search_douyin_sounds(query, limit=8):
    catalog = json.loads((ROOT / 'config/douyin_sound_catalog.json').read_text(encoding='utf-8'))
    words = query.casefold().split()
    if not words:
        return catalog
    hits = []
    for cue in catalog['cues']:
        titles = [observation['title'] for observation in cue.get('observed', [])]
        searchable = ' '.join([cue['id'], cue['label'], *cue['search'], *titles]).casefold()
        score = sum(word in searchable for word in words)
        if score:
            hits.append((score, cue))
    return {**catalog, 'cues': [cue for _, cue in sorted(hits, key=lambda hit: -hit[0])[:limit]]}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('query', nargs='*')
    parser.add_argument('--douyin-sound', action='store_true', help='Search sound ideas, Jianying entries and portable candidates')
    parser.add_argument('--limit', type=int, default=8)
    args = parser.parse_args()
    if not args.query and not args.douyin_sound:
        parser.error('query is required unless --douyin-sound is selected')
    lookup = search_douyin_sounds if args.douyin_sound else search
    print(json.dumps(lookup(' '.join(args.query), args.limit), ensure_ascii=False, indent=2))
