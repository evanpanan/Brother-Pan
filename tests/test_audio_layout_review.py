"""Use small synthetic fixtures. No video, sound bank or account data."""
from pathlib import Path
import sys
import unittest
import json
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from audit_episode import closing_issue
from check_repeated_picture import recurring_layouts, WIDTH, HEIGHT
from review_episode import check_score

brand=json.loads((Path(__file__).resolve().parents[1]/'config/brand.json').read_text())

class Checks(unittest.TestCase):
    def test_call_to_action_needs_a_landing(self):
        def issue(*parts,override=None):
            return closing_issue([{'text':s} for s in parts],brand,override)
        for parts in [('关注华尔街潘哥。',),('关注，华尔街潘哥！','我们下期见。'),('关注华尔街','潘哥…')]:
            self.assertTrue(issue(*parts))
        self.assertIsNone(issue('关注华尔街潘哥。','分红到账后，持仓价值也要一起看。'))
        self.assertIsNone(issue('算不出来。'))
        self.assertIsNone(issue('关注华尔街潘哥。',override='用户要求结尾原样保留'))

    def test_music_requires_same_window_listening_and_rights(self):
        def score(**row):
            return check_score({'score':row},30,lambda p:isinstance(p,list) and len(p)==2 and 0<=p[0]<p[1]<=30,brand)
        self.assertFalse(score(choice='none'))
        self.assertTrue(score())
        w=dict(seconds=[5,10],heard_both=True,difference='落笔前退乐')
        row=dict(choice='keep',source='本期编写',license='自录',under_ending=True,comparisons=[w])
        self.assertTrue(score(**row))
        row['comparisons'].append(dict(w,seconds=[25,30]))
        self.assertFalse(score(**row))
        self.assertTrue(score(**dict(row,source='')))
        self.assertTrue(score(**dict(row,comparisons=[dict(w,heard_both=False)])))
        self.assertTrue(score(**dict(row,comparisons=[dict(w,seconds=[10,40])])))
        self.assertTrue(score(**dict(row,comparisons='音量合格')))

    def test_repeated_end_layouts_even_with_different_shot_lengths(self):
        seq=[];beats=[]
        for i,seconds in enumerate([3,6,4]):
            start=len(seq)*5
            seq.extend([bytes([30+i*10])*(WIDTH*HEIGHT)]*(seconds*6))
            pic=bytearray(seq[-1])
            for y in range(6,19):
                for x in (3,13,23):pic[y*WIDTH+x:y*WIDTH+x+6]=bytes([230-i*10])*6
            pic[10*WIDTH+4+i]=50
            seq[-3:]=[bytes(pic)]*3
            beats.append(dict(id='turn'+str(i),start=start,end=len(seq)*5))
        found=list(recurring_layouts(seq,6,beats,30))
        self.assertEqual(len(found),1)
        self.assertEqual(list(found[0]['shot_times']),['turn0','turn1','turn2'])
        self.assertFalse(list(recurring_layouts(seq,6,beats[:2],30)))
        # Repeating captions outside the subject area should not trigger a match.
        mats=[bytes(WIDTH*25)+frame[WIDTH*25:] for frame in seq]
        self.assertFalse(list(recurring_layouts(mats,6,beats,30)))
