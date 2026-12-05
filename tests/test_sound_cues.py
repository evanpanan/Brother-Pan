import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


SCRIPTS = Path(__file__).resolve().parents[1] / 'scripts'
sys.path.insert(0, str(SCRIPTS))
from sound_cues import build_cues


MANIFEST = {'assets': [
    {'id': 'paper', 'path': 'sfx/paper.wav', 'type': 'sfx', 'duration': 3, 'scenes': ['pop']},
    {'id': 'latch', 'path': 'sfx/latch.wav', 'type': 'sfx', 'duration': 0.3, 'scenes': ['highlight']},
    {'id': 'score', 'path': 'sfx/score.wav', 'type': 'short_music', 'duration': 5, 'scenes': ['hook_music']},
]}


def event(time, scene, label, source='animation', **extra):
    return dict(time=time, scene=scene, label=label, source=source, **extra)


class SoundCues(unittest.TestCase):
    def test_visual_timing_wins_and_quiet_spacing_intact(self):
        result = build_cues(MANIFEST, {'duration': 8, 'events': [
            event(0.9, 'pop', '字幕提示', 'subtitle'),
            event(1.0, 'pop', '转场', 'cut'),
            event(1.125, 'highlight', '盖章接触', shot_id='stamp', frame=27),
            event(1.6, 'pop', '太近的字幕', 'subtitle'),
            event(1.7, 'pop', '文件滑入'),
            event(2.0, 'unknown', '无可用素材'),
            event(7.8, 'pop', '片尾'),
        ]})
        self.assertEqual([cue['time'] for cue in result['cues']], [1.125, 1.7, 7.8])
        self.assertEqual([cue['asset'] for cue in result['cues']], ['latch', 'paper', 'paper'])
        self.assertEqual([cue['gain_db'] for cue in result['cues']], [-6, -10, -10])
        self.assertEqual((result['cues'][0]['shot_id'], result['cues'][0]['frame']), ('stamp', 27))
        self.assertEqual(result['cues'][1]['duration'], 1.5)
        self.assertAlmostEqual(result['cues'][2]['duration'], 0.2)
        self.assertEqual([(cue['label'], cue['reason']) for cue in result['skipped']], [
            ('字幕提示', 'cue_conflict'), ('转场', 'cue_conflict'),
            ('太近的字幕', 'cue_conflict'), ('无可用素材', 'no_matching_asset'),
        ])

    def test_short_music_trim_and_priority(self):
        result = build_cues(MANIFEST, {'duration': 8, 'events': [
            event(0.9, 'hook_music', '预告', end=2.0, source_start=0.5),
            event(1.0, 'pop', '纸张'),
            event(1.1, 'highlight', '重点提示', 'cut', priority=5, gain_db=-9),
            event(1.5, 'hook_music', '冲突的音乐', 'cut', duration=2.0),
            event(2.0, 'hook_music', '短尾声', duration=0.1, source_start=4.9),
        ]})
        music, highlight, tail = result['cues']
        self.assertAlmostEqual(music['duration'], 1.1)
        self.assertEqual(music['source_start'], 0.5)
        self.assertEqual(music['gain_db'], -18)
        self.assertAlmostEqual(tail['duration'], 0.1)
        self.assertLessEqual(tail['fade_in'] + tail['fade_out'], tail['duration'])
        self.assertEqual((highlight['time'], highlight['gain_db'], highlight['priority']), (1.1, -9, 5))
        self.assertEqual([cue['kept'] for cue in result['skipped']], ['重点提示', '预告'])

    def test_invalid_values_rejected(self):
        for item in (
            event(True, 'pop', '坏时间'), event(float('nan'), 'pop', '坏时间'),
            event(9, 'pop', '视频以外'), event(0, 'pop', '没有登记', asset='missing'),
            event(0, 'pop', '没有时长', duration=0), event(0, 'pop', '超出素材', source_start=9),
        ):
            with self.subTest(item=item), self.assertRaises(ValueError):
                build_cues(MANIFEST, {'duration': 8, 'events': [item]})

    def test_accept_exact_gap_and_cli_output(self):
        timeline = {'duration': 4, 'events': [event(1, 'highlight', '上一个'), event(1.5, 'pop', '下一个')]}
        with tempfile.TemporaryDirectory() as tmp:
            manifest_path = Path(tmp) / 'audio_manifest.json'
            event_path = Path(tmp) / 'picture_events.json'
            output_path = Path(tmp) / 'sound_cues.json'
            manifest_path.write_text(json.dumps(MANIFEST), encoding='utf-8')
            event_path.write_text(json.dumps(timeline, ensure_ascii=False), encoding='utf-8')
            subprocess.run([sys.executable, str(SCRIPTS / 'sound_cues.py'), '--manifest', str(manifest_path),
                            '--events', str(event_path), '--out', str(output_path)], check=True)
            result = json.loads(output_path.read_text(encoding='utf-8'))
        self.assertEqual([cue['label'] for cue in result['cues']], ['上一个', '下一个'])
        self.assertEqual(result['skipped'], [])
