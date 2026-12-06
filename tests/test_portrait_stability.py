import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from check_portrait_stability import scan_luma, short_shot_candidates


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

    def test_reports_a_fourteen_frame_insertion_between_two_distinct_cuts(self):
        picture_a = bytes((30, 0))
        picture_b = bytes((170, 0))
        picture_c = bytes((90, 0))
        cut_edges = []
        frames = [picture_a] * 36 + [picture_b] * 14 + [picture_c] * 36
        _, _, black_bad, flashes = scan_luma(frames, 1, picture_end=1, cut_edges=cut_edges)
        self.assertEqual((black_bad, flashes), ([], []))
        candidates = short_shot_candidates(cut_edges, fps=30)
        self.assertEqual(candidates, [{
            "start_frame": 36, "end_frame_exclusive": 50,
            "start_seconds": 1.2, "end_seconds": 1.667, "duration_seconds": 0.467,
        }])
        self.assertEqual(short_shot_candidates([36], fps=30), [])
        self.assertEqual(short_shot_candidates([36, 42, 43, 44, 45], fps=30), [])
