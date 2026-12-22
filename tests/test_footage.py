"""Check the real-source and presentation requirements offline."""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'scripts'))
from direct import check_boxes, save, read
from footage import check_media, check_picture, probe, snapshot
from new_episode import create, episode_brand
from series_review import digest


class MediaTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        (self.root/'public').mkdir()
        self.manifest = self.root/'real-media.json'
        self.brand = episode_brand(ROOT)
        self.data = dict(fps=30, scenes=[dict(sceneId='shot', start=0, frames=30),
                                        dict(sceneId='reply', start=30, frames=30)])
        (self.root/'src').mkdir()
        save(self.root/'src/beats.json', [dict(hit=10), dict(hit=40)])
        self.choice = dict(mode='no_action', reason='只需核对原始票据上的到账日期')
        self.path = self.root/'public/shot.jpg'
        self.path.write_bytes(b'fixture')
        self.clip = dict(path='public/shot.jpg',kind='photo',source='camera',author='owner',
                         rights='original',date='2026-12-15',scene='shot',role='keys',
                         crop=[1920,1080],display=[1920,1080])
        self.record = dict(sha256=digest(self.path),detail='key teeth at full zoom')
        self.log = dict(presentation=dict(cover='key',sequence='dolly',risk='start and end'),
                        media_review={'public/shot.jpg':self.record})

    def check(self, *clips, size=('photo',2400,1600)):
        save(self.manifest,dict(videoPlan=self.choice, clips=list(clips)))
        with patch('footage.probe',return_value=size):
            return check_media(self.root,self.data,self.brand,self.log)

    def test_missing_unlicensed_duplicate_and_incorrect_scene(self):
        self.assertTrue(check_media(self.root,self.data,self.brand))
        self.assertTrue(self.check())
        self.assertFalse(self.check(self.clip))
        self.assertTrue(self.check(self.clip,self.clip))
        for field in ('rights','role','date','author','scene'):
            self.assertTrue(self.check(dict(self.clip,**{field:''})))
        self.assertTrue(self.check(dict(self.clip,path='../shot.jpg')))
        self.assertTrue(self.check(self.clip,size=('video',1920,1080)))

    def test_effective_pixels_and_orientation(self):
        self.assertTrue(self.check(self.clip,size=('photo',1919,1080)))
        self.assertTrue(self.check(self.clip,size=('photo',2400,1079)))
        self.assertTrue(self.check(dict(self.clip,crop=[1600,900]),size=('photo',3840,2160)))
        self.assertTrue(self.check(dict(self.clip,crop=[3000,2500])))
        self.assertFalse(self.check(dict(self.clip,crop=[1080,1920],display=[1080,1920]),
                                    size=('photo',1080,1920)))

    def test_decision_required_without_forcing_filler_or_migrating_legacy(self):
        self.choice = {}
        self.assertIn('videoPlan', self.check(self.clip)[0])
        self.choice = dict(mode='no_action',reason='待填')
        self.assertIn('reason', self.check(self.clip)[0])
        self.choice = dict(mode='use',reason='看清钥匙转动到开门')
        self.assertIn('清单不符', self.check(self.clip)[0])
        self.choice = dict(mode='unavailable',reason='动画示意锁舌如何回缩')
        self.assertIn('checked', self.check(self.clip)[0])
        self.choice['checked'] = '厂商演示仅有模糊的低清拷贝'
        self.assertFalse(self.check(self.clip))
        del self.brand['editorial_media']['prefer_live_action_for_process']
        save(self.manifest,dict(clips=[self.clip]))
        with patch('footage.probe',return_value=('photo',2400,1600)):
            self.assertFalse(check_media(self.root,self.data,self.brand,self.log))

    @patch('footage.check_picture')
    def test_video_needs_playback_and_cannot_count_as_photo(self, decode):
        movie = self.root/'public/clip.mov'
        movie.write_bytes(b'motion')
        review = dict(sha256=digest(movie),detail='lock',motion='2s key turn through cut')
        self.log['media_review']['public/clip.mov@5'] = review
        clip = dict(self.clip,path='public/clip.mov',kind='video',event='自摄开锁过程',
                    sourceIn=15,frames=[5,35])
        self.choice = dict(mode='use',reason='一镜看清开锁和推门的先后')
        self.assertIn('高清真实照片', self.check(clip,size=('video',1920,1080))[-1])
        save(self.manifest,dict(videoPlan=self.choice,clips=[self.clip,clip]))
        with patch('footage.probe',side_effect=lambda p: ('video' if p==movie.resolve() else 'photo',1920,1080)):
            self.assertFalse(check_media(self.root,self.data,self.brand,self.log))
            decode.assert_called_with(movie.resolve(),15,30,30)
            review['motion']=''
            self.assertIn('原速',check_media(self.root,self.data,self.brand,self.log)[0])
            for fields, msg in [({'crop':[1280,720]},'放大'),({'sourceIn':-1},'sourceIn'),
                                ({'frames':[30,50]},'对白轮次'),({'frames':[15,21]},'口播落点'),
                                ({'frames':[0,61]},'超出'),({'frames':[10,11]},'多帧'),({'event':''},'event')]:
                with self.subTest(fields=fields):
                    save(self.manifest,dict(videoPlan=self.choice,clips=[self.clip,dict(clip,**fields)]))
                    self.assertIn(msg,check_media(self.root,self.data,self.brand)[0])
            later = dict(clip,scene='reply',frames=[35,50])
            save(self.manifest,dict(videoPlan=self.choice,clips=[self.clip,clip,later]))
            self.assertIn('区间重复',check_media(self.root,self.data,self.brand)[0])
            later['sourceIn']=45
            save(self.manifest,dict(videoPlan=self.choice,clips=[self.clip,clip,later]))
            review['motion']='开门至接话时画面连续'
            self.assertIn('clip.mov@35',check_media(self.root,self.data,self.brand,self.log)[0])
            self.log['media_review']['public/clip.mov@35']=dict(review,motion='关门至锁定')
            self.assertFalse(check_media(self.root,self.data,self.brand,self.log))

    def test_source_changes_and_finance_default(self):
        self.log['presentation']['risk']=''
        self.assertTrue(self.check(self.clip))
        self.data['finance']=False
        self.assertFalse(self.check(self.clip))
        before = snapshot(self.root)
        self.path.write_bytes(b'changed')
        self.assertNotEqual(before, snapshot(self.root))
        self.assertTrue(self.check(self.clip))

    def test_portrait_notice_protected_only_while_visible(self):
        brand=episode_brand(ROOT,'portrait')
        scene=dict(start=0,kind='talk')
        beat=dict(cover=False,boxes=dict(subject=[100,1450,400,1510]))
        check_boxes(beat,1,21,scene,brand,30,[(21,40)])
        with self.assertRaisesRegex(ValueError,'风险提示'):
            check_boxes(beat,1,21,scene,brand,30,[(20,40)])

    def test_production_defaults(self):
        out=create(self.root/'episode',topic='本期财经')
        self.assertTrue(read(out/'src/episode.json')['finance'])
        self.assertIn('npm run media',read(out/'package.json')['scripts']['prerender'])
        self.assertTrue((out/'tools/footage.py').is_file())
        self.assertTrue((out/'src/library/FieldVideo.tsx').is_file())
        self.assertTrue(self.brand['editorial_media']['prefer_live_action_for_process'])
        self.assertEqual(read(out/'real-media.json')['videoPlan'],dict(mode='',reason=''))
        self.assertIn('media_review', read(out/'visual-review.json'))
        self.assertEqual(self.brand['editorial_media']['finance_notice'],
                         '投资有风险，本内容仅为科普讨论，不构成投资建议')
        for layout in (self.brand['layout'],episode_brand(ROOT,'portrait')['layout']):
            _,top,_,bottom=layout['notice_box']
            self.assertGreaterEqual(top,max(layout['caption_bottom'],layout['opening_caption_bottom'])+layout['protected_gap'])
            self.assertLess(bottom,layout['picture_height']-23)

    @unittest.skipUnless(shutil.which('ffmpeg') and shutil.which('ffprobe'),'FFmpeg required')
    def test_real_probe(self):
        for name, frames, kind in [('still.jpg',1,'photo'),('clip.mp4',3,'video')]:
            dest=self.root/name
            subprocess.run(['ffmpeg','-v','error','-f','lavfi','-i','color=red:s=1920x1080',
                            '-frames:v',str(frames),str(dest)],check=True)
            self.assertEqual(probe(dest),(kind,1920,1080))
        with self.assertRaisesRegex(ValueError,'完全相同'):
            check_picture(dest,0,3,25)

    @unittest.skipUnless(shutil.which('ffmpeg') and shutil.which('ffprobe'),'FFmpeg required')
    def test_selected_interval_uses_picture_time_not_audio_or_source_fps(self):
        path=self.root/'public/clock.mp4'
        subprocess.run(['ffmpeg','-v','error','-f','lavfi','-i','testsrc2=s=1920x1080:r=24:d=1',
                        '-f','lavfi','-i','sine=duration=2','-c:v','mpeg4','-c:a','aac',str(path)],check=True)
        check_picture(path,15,15,30)
        with self.assertRaisesRegex(ValueError,'越界'):
            check_picture(path,15,30,30)
