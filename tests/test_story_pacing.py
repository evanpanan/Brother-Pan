"""The new pacing defaults must not disturb a recorded take or an old episode."""
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'scripts'))
from direct import audience_notes, read
from prepare_voice import reaction_gap, turn_frames

BRAND = read(ROOT/'config/brand.json')
PACE = BRAND['voices']['dialogue']
PAN = dict(speaker='M', text='再看另一笔。')
CHILI = dict(speaker='F', text='谁拿走了？')


class StoryPacing(unittest.TestCase):
    def test_gap_override_and_old_projects(self):
        self.assertEqual(reaction_gap(PAN, PAN, PACE), 110)
        self.assertEqual(reaction_gap(PAN, CHILI, PACE), 140)
        self.assertEqual(reaction_gap(CHILI, PAN, PACE), 185)
        self.assertEqual(reaction_gap(CHILI, PAN), 750)
        self.assertEqual(reaction_gap(PAN, CHILI), 580)
        self.assertEqual(reaction_gap(PAN, PAN), 320)
        self.assertEqual(reaction_gap(dict(PAN, gapAfterMs=0), CHILI, PACE), 0)
        with self.assertRaises(ValueError):
            reaction_gap(dict(PAN, gapAfterMs=-1), CHILI, PACE)

    def test_only_trim_surplus_synthesized_silence(self):
        def frames(row=PAN, after=CHILI, pace=PACE, voice=800, aligned=960):
            return turn_frames(row, after, pace, 1600, voice, aligned, 30)
        self.assertEqual(frames(), 33)  # last aligned word ends at 960 ms
        self.assertEqual(frames(voice=1100), 38)
        self.assertEqual(frames(voice=1590), 52)  # pad if the tail was too short
        self.assertEqual(frames(dict(PAN, gapAfterMs=1000)), 54)
        for row in [dict(PAN, audioFile='local.wav'), dict(PAN, captionCues=[])]:
            self.assertEqual(frames(row), 48)
        self.assertEqual(frames(after=None), 48)
        self.assertEqual(frames(pace=None), 48)

    def test_actual_gaps_and_numeric_load_are_advisory(self):
        data = dict(fps=30, scenes=[
            dict(PAN, sceneId='a', start=0, voicedMs=[[80,600],[750,1050]],
                 text='从一百股，到3.5%，再到1,200元。'),
            dict(CHILI, sceneId='b', start=45, voicedMs=[[100,900]]),
            dict(PAN, sceneId='c', start=78, voicedMs=[[50,980]], text='二〇一五年和2019年'),
            dict(PAN, sceneId='d', start=141, voicedMs=[[50,800]])])
        plan = dict(audience=dict(reward='学到新知识', first_beat='d/1'))
        cues = [dict(id='d/1', hit=153, cue='先看', result='可见条款')]
        notes = '\n'.join(audience_notes(data, plan, cues, BRAND['production']))
        self.assertIn('5.10 秒', notes)
        self.assertIn('提前', notes)
        self.assertIn('a → b 换人约 550', notes)
        self.assertNotIn('b → c', notes)
        self.assertIn('2 次换人接话中位间隔 400', notes)
        self.assertIn('一百股、3.5%、1,200元', notes)
        self.assertNotIn('c 数字密集', notes)
        self.assertEqual(audience_notes(data, {}, [], {}), [])
