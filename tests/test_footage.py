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
from footage import check_media, probe, snapshot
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
        self.data = dict(scenes=[dict(sceneId='shot')])
        self.path = self.root/'public/shot.jpg'
        self.path.write_bytes(b'fixture')
        self.clip = dict(path='public/shot.jpg',kind='photo',source='camera',author='owner',
                         rights='original',date='2026-12-15',scene='shot',role='keys',
                         crop=[1920,1080],display=[1920,1080])
        self.record = dict(sha256=digest(self.path),detail='key teeth at full zoom')
        self.log = dict(presentation=dict(cover='key',sequence='dolly',risk='start and end'),
                        media_review={'public/shot.jpg':self.record})

    def check(self, *clips, size=('photo',2400,1600)):
        save(self.manifest,dict(clips=list(clips)))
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

    def test_video_needs_playback_and_cannot_count_as_photo(self):
        movie = self.root/'public/clip.mov'
        movie.write_bytes(b'motion')
        review = dict(sha256=digest(movie),detail='lock',motion='2s key turn through cut')
        self.log['media_review']['public/clip.mov'] = review
        clip = dict(self.clip,path='public/clip.mov',kind='video')
        self.assertTrue(self.check(clip,size=('video',1920,1080)))
        save(self.manifest,dict(clips=[self.clip,clip]))
        with patch('footage.probe',side_effect=lambda p: ('video' if p==movie.resolve() else 'photo',1920,1080)):
            self.assertFalse(check_media(self.root,self.data,self.brand,self.log))
            review['motion']=''
            self.assertIn('原速',check_media(self.root,self.data,self.brand,self.log)[0])
            clip['crop']=[1280,720]
            save(self.manifest,dict(clips=[self.clip,clip]))
            self.assertIn('放大',check_media(self.root,self.data,self.brand)[0])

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
