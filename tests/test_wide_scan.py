"""Use synthetic, offline clips to check active-picture detection in both layouts."""
import json
from pathlib import Path
import runpy
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_repeated_picture import scan_video as repeats
from check_portrait_stability import scan_video as stability
from review_episode import scan
from verify_export import verify


@unittest.skipUnless(shutil.which('ffmpeg') and shutil.which('ffprobe'), 'FFmpeg required')
class WideScan(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)

    def clip(self, name, frames, size='192x108'):
        path = self.root/name
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-f', 'rawvideo', '-s', size,
                        '-pix_fmt', 'gray', '-r', '6', '-i', 'pipe:0', '-c:v', 'ffv1', str(path)],
                       input=b''.join(frames), check=True)
        return path

    def test_full_bleed_preserves_flash_and_cut_diagnostics(self):
        a, b = (bytes([level]) * (192*108) for level in (40, 210))
        path = self.clip('flash.mkv', [a]*6+[b]+[a]*6+[b]*3+[a]*8)
        result = stability(path, diagnose_flashes=True, diagnose_short_shots=True)
        self.assertTrue(result['ok'])
        self.assertEqual(result['reserve_frames_checked'], 0)
        self.assertEqual(result['picture_flash_candidate_examples'][0]['frame'], 6)
        self.assertEqual(result['short_shot_candidate_examples'][0]['start_frame'], 13)

    def test_landscape_action_in_old_caption_band_and_portrait_reference(self):
        def frames(y):
            for i in range(24):
                frame = bytearray(192*108)
                for row in range(y, y+6):
                    x = row*192 + i%6*30
                    frame[x:x+27] = b'\xff'*27
                yield frame
        old = self.clip('portrait.mkv', [bytes(108*192)]*24, '108x192')
        path = self.clip('wide.mkv', frames(60))
        result = repeats(path, [old])
        self.assertEqual(result['picture_fractions'], [60/1080, 850/1080])
        self.assertEqual(result['references'][0]['picture_fractions'], [320/1920, 1400/1920])
        self.assertEqual(result['repeated_picture_candidates'][0]['kind'], 'loop')
        self.assertFalse(repeats(self.clip('captions.mkv', frames(92)))['repeated_picture_candidates'])

    def test_portrait_reserve_still_applies_after_opening(self):
        bright = bytes([210]) * (108*192)
        clean = bright[:108*158] + bytes(108*34)
        path = self.clip('portrait.mkv', [bright]*21 + [clean, bright, clean], '108x192')
        result = stability(path, reserve_from=21)
        self.assertEqual(result['reserve_frames_checked'], 3)
        self.assertEqual([r['frame'] for r in result['nonblack_reserve_examples']], [22])

    def test_scan_rehearsal_full_height_through_end(self):
        build = runpy.run_path(str(ROOT/'examples/price-gap/create.py'))['build']
        project = build(self.root/'film')
        video = self.root/'white.mkv'
        subprocess.run(['ffmpeg','-nostdin','-v','error','-f','lavfi','-i',
                        'color=white:size=1920x1080:rate=30','-frames:v','264',
                        '-c:v','mpeg4',str(video)], check=True)
        self.assertTrue(verify(video, allow_silent=True)['ok'])
        self.assertFalse(verify(video, True, 1080, 1920)['ok'])
        self.assertEqual(scan(project,video,[])['errors'], [])
        result = json.loads((project/'outputs/scan.json').read_text())
        self.assertEqual(result['landscape']['decoded_frames'], 264)
        crop = result['first_frame_crop']
        self.assertEqual(crop['rect'], [240, 0, 1680, 1080])
        data = (project/'outputs'/crop['file']).read_bytes()
        self.assertEqual(data[16:24], (1440).to_bytes(4,'big') + (1080).to_bytes(4,'big'))
        self.assertEqual(result['static']['picture_rows'], [60,850])
        self.assertIn('hold', {row['id'].split('-')[0] for row in result['review_queue']})
