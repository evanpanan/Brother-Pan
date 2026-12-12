import importlib.util
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from proof_sheet import BAR, PAD, WIDTH, create


@unittest.skipUnless(shutil.which('ffmpeg') and shutil.which('ffprobe') and importlib.util.find_spec('PIL'),
                     'Needs Pillow, ffmpeg and ffprobe')
class ProofSheet(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name) / '试拍'
        (self.root / 'src').mkdir(parents=True)
        self.video = self.root / '成片.mkv'
        brand = dict(format=dict(width=216, height=384, fps=6),
                     layout=dict(caption_x=36, caption_width=144, caption_top=250, caption_bottom=270,
                                 opening_caption_top=300, opening_caption_bottom=320))
        (self.root / 'brand.json').write_text(json.dumps(brand))
        self.beats = [dict(id=f'镜/{i}', start=a, hit=b, end=z, cover=i == 0)
                      for i, (a, b, z) in enumerate([(0, 0, 3), (3, 8, 9), (9, 14, 23),
                                                     (23, 23, 24), (24, 48, 72)])]
        self.save()
        # A unique red value identifies each source frame independently of its label.
        raw = b''.join(bytes([f + 60, 90, 120]) * (216 * 384) for f in range(72))
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-f', 'rawvideo', '-s', '216x384',
                        '-pix_fmt', 'rgb24', '-r', '6', '-i', 'pipe:0', '-c:v', 'ffv1', str(self.video)],
                       input=raw, check=True)

    def save(self):
        (self.root / 'src/beats.json').write_text(json.dumps(self.beats))

    def test_exact_frame_paging_and_cover_specific_mask(self):
        from PIL import Image
        report = create(self.root, self.video)
        directory = self.root / 'proof'
        self.assertEqual(json.loads((directory / 'proof.json').read_text()), report)
        self.assertEqual(report['frame_count'], 72)
        self.assertFalse(report['audio_heard'])
        self.assertEqual(len(report['pages']), 2)
        self.assertEqual(report['opening_frames'], list(range(0, 72, 6)))

        def pixel(image, row, column, y):
            return image.getpixel((PAD + column * (WIDTH + PAD) + 100,
                                   PAD + row * (384 + BAR + PAD) + BAR + y))
        with Image.open(directory / 'opening.png') as overview:
            for n, frame in enumerate(report['opening_frames']):
                self.assertEqual(pixel(overview, n // 4, n % 4, 310), (frame + 60, 90, 120))
        for beat, shot in zip(self.beats, report['shots']):
            frames = [beat['start'], beat['hit'], beat['end'] - 1]
            self.assertEqual(shot['frames'], frames)
            row = shot['row'] - 1
            with Image.open(directory / shot['file']) as page:
                for n, f in enumerate(frames):
                    masked, visible = (310, 260) if beat['cover'] else (260, 310)
                    self.assertEqual(pixel(page, row, n, visible), (f + 60, 90, 120))
                    self.assertEqual(pixel(page, row, n, masked), (50, 55, 66))

    def test_stale_end_or_gap_rejected_without_false_report(self):
        for end in (71, 73):
            self.beats[-1]['end'] = end
            self.save()
            with self.assertRaises(ValueError):
                create(self.root, self.video)
        self.beats[-1].update(start=25, end=72)
        self.save()
        with self.assertRaisesRegex(ValueError, '第 5 镜'):
            create(self.root, self.video)
        self.assertFalse((self.root / 'proof/proof.json').exists())


if __name__ == '__main__':
    unittest.main()
