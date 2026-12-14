import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_repeated_picture import SIZE, WIDTH, matches, scan_video, sustained_layouts, shared_layouts


def picture(x, y=8, shade=0):
    frame = bytearray([30 + shade]) * SIZE
    for row in range(y, y + 4):
        i = row * WIDTH + x
        frame[i:i + 3] = bytes([215 + shade]) * 3
    return bytes(frame)


def inside(sequence):
    return list(matches(sequence, sequence, 6, True))


class RepeatedPicture(unittest.TestCase):
    def test_shared_composition_changed_lighting_and_small_object(self):
        def props(x,shade):
            pic=bytearray(picture(x,shade=shade))
            for y in range(8,26):
                pic[y*WIDTH+10:y*WIDTH+22]=bytes([225-shade])*12
            return bytes(pic)
        current=sustained_layouts([props(3,0)]*18,6,True)
        previous=sustained_layouts([bytes(SIZE)]*12+[props(26,20)]*18,6,True)
        [row]=list(shared_layouts(current,previous,6))
        self.assertEqual((row['start_seconds'],row['match_start_seconds']),(0,2))
        self.assertFalse(sustained_layouts([bytes(SIZE)]*12,6,True))
        self.assertFalse(sustained_layouts([props(3,0)]*3,6,True))

    def test_one_loop_not_every_harmonic(self):
        cycle = [picture(4 * x) for x in range(6)]
        for repetitions in (2, 6):
            [loop] = inside(cycle * repetitions)
            self.assertEqual(loop['kind'], 'loop')
            self.assertEqual((loop['start_seconds'], loop['end_seconds']), (0, repetitions))
            self.assertEqual(loop['period_seconds'], 1)

    def test_replay_across_cut_with_small_luma_shift(self):
        before = [picture(x) for x in range(12)]
        interlude = [picture(x, y=20) for x in range(18)]
        repeated = [picture(x, shade=2) for x in range(12)]
        [hit] = inside(before + interlude + repeated)
        self.assertEqual(hit['kind'], 'replay')
        self.assertEqual((hit['start_seconds'], hit['end_seconds']), (5, 7))
        self.assertEqual((hit['match_start_seconds'], hit['match_end_seconds']), (0, 2))
        [hit] = matches(repeated, interlude + before, 6, False)
        self.assertEqual(hit['kind'], 'previous')
        self.assertEqual((hit['start_seconds'], hit['match_start_seconds']), (0, 3))

    def test_static_flash_small_noise_and_irreversible_change(self):
        self.assertFalse(inside([picture(1)] * 90))
        self.assertFalse(inside([bytes([color]) * SIZE for color in (40, 175)] * 12))
        self.assertFalse(inside([picture(0, shade=level) for level in range(4)] * 12))
        self.assertFalse(inside([picture(x) for x in range(30)]))
        # A small area changes continuously in the same direction and never resets.
        self.assertFalse(inside([bytes([8 * x]) * 40 + bytes(SIZE - 40) for x in range(30)]))

    def test_same_background_and_different_trajectory(self):
        a = [picture(x) for x in range(16)]
        b = [picture(x, y=12) for x in range(16)]
        self.assertFalse(list(matches(a, b, 6, False)))
        self.assertFalse(list(matches(a, a[::-1], 6, False)))

    def test_reject_invalid_settings_before_decode(self):
        for options in ({'picture_bottom': .1}, {'sample_rate': 0}, {'picture_top': .55, 'picture_bottom': .6}):
            with self.assertRaises(ValueError):
                scan_video('unused.mp4', **options)

    @unittest.skipUnless(shutil.which('ffmpeg'), 'ffmpeg required for integration test')
    def test_cli_excludes_caption_and_footer_retains_lower_action(self):
        def clip(path, action):
            raw = bytearray()
            for frame in range(24):
                image = bytearray(108 * 192)
                # Moving decorations and a changing subtitle in the excluded bands.
                bands = [(8, 22), (107, 116), (152, 188)]
                if action:
                    bands.append((122, 136))
                for a, b in bands:
                    for y in range(a, b):
                        x = y * 108 + (frame % 6) * 16
                        image[x:x + 14] = b'\xff' * 14
                raw.extend(image)
            subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-f', 'rawvideo', '-s', '108x192',
                            '-pix_fmt', 'gray', '-r', '6', '-i', 'pipe:0', '-c:v', 'ffv1', str(path)],
                           input=raw, check=True)

        with tempfile.TemporaryDirectory() as directory:
            old = Path(directory) / '旧作.mkv'
            new = Path(directory) / '本期.mkv'
            clip(old, False)
            clip(new, True)
            self.assertFalse(scan_video(old)['repeated_picture_candidates'])
            result = json.loads(subprocess.check_output([
                sys.executable, str(ROOT / 'scripts/check_repeated_picture.py'), str(new), '--compare', str(old),
            ]))
            self.assertTrue(result['advisory_only'])
            self.assertEqual(result['references'], [{'name': old.name, 'sampled_frames': 24}])
            [row] = result['repeated_picture_candidates']
            self.assertEqual((row['kind'], row['period_seconds'], row['end_seconds']), ('loop', 1, 4))


if __name__ == '__main__':
    unittest.main()
