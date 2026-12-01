import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from check_portrait_stability import scan_luma


class PortraitStability(unittest.TestCase):
    def test_detects_tiled_frames_without_flagging_a_stable_cut(self):
        # [main picture, badge, black platform reserve]
        dark = bytes((20, 200, 0, 0))
        bright = bytes((200, 200, 0, 0))
        tiled = bytes((20, 20, 20, 20))
        good = scan_luma([dark, dark, bright, bright], reserve_offset=2, picture_end=1)
        self.assertEqual(good, (4, 0, [], []))
        self.assertEqual(
            scan_luma([bright, tiled, bright], reserve_offset=2, picture_end=1),
            (3, 20, [1], [1]),
        )

    def test_flags_held_tiles_and_optionally_finds_picture_only_flashes(self):
        good = bytes((30, 180, 0))
        broken = bytes((30, 180, 40))
        bright = bytes((200, 180, 0))
        frames = [good, broken, broken, good, bright, good]
        self.assertEqual(scan_luma(frames, reserve_offset=2), (6, 40, [1, 2], []))
        self.assertEqual(scan_luma(frames, reserve_offset=2, picture_end=1), (6, 40, [1, 2], [4]))
