from pathlib import Path
from subprocess import CompletedProcess
import sys
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from douyin_review import cli_review, markdown, normalize


class DouyinReviewTests(unittest.TestCase):
    def test_flat_list_preserves_real_zero_and_missing_metric(self):
        videos, cursor = normalize([{
            'title': '测试标题 | 机制', 'CommentCountI64': 0, 'DiggCountI64': '16',
            'ShareCountI64': 2, 'CollectCount': 5,
        }])
        self.assertIsNone(cursor)
        self.assertEqual(videos[0]['comments'], 0)
        self.assertEqual(videos[0]['likes'], 16)
        self.assertEqual(videos[0]['shares'], 2)
        self.assertEqual(videos[0]['saves'], 5)
        self.assertIsNone(videos[0]['views'])
        report = markdown({'videos': videos, 'next_cursor': None, 'recorded_at': '2026-12-06T00:00:00+00:00'})
        self.assertIn('测试标题 \\| 机制 | — | — | 16 | 0 | 2 | 5', report)

    def test_nested_page_extracts_cursor_and_precise_id(self):
        response = {'data': {'AwemeList': [{'AwemeInfo': {'AwemeId': 1234567890123456789,
                                                        'CreateTime': 1796500000000,
                                                        'Statistics': {'PlayCount': 411}}}],
                             'Cursor': '1796400000000', 'HasMore': True}}
        videos, cursor = normalize(response)
        self.assertEqual(cursor, 1796400000000)
        self.assertEqual(videos[0]['id'], '1234567890123456789')
        self.assertEqual(videos[0]['views'], 411)
        self.assertTrue(videos[0]['published_at'].endswith('+00:00'))

    def test_rejects_unrecognized_payload_or_api_error(self):
        for response in ({'logged_in': False}, {'data': {'StatusCode': 1001, 'AwemeList': []}},
                         {'data': {'err_no': 1001, 'data': {'AwemeList': []}}}):
            with self.subTest(response=response), self.assertRaises(ValueError):
                normalize(response)

    def test_official_item_info_payload_reads_only_selected_fields(self):
        response = {'data': {'err_no': 0, 'data': {'AwemeList': [{
            'ItemInfo': {'BaseInfo': {'Id': 9876543210987654321, 'ItemTitle': ' ',
                                      'Desc': '合成测试标题', 'Caption': '别的文案', 'CreateTime': 1796500000},
                         'StatisticsInfo': {'CommentCountI64': 0, 'DiggCountI64': 14,
                                            'ShareCountI64': 3, 'CollectCount': 5}},
            'RelatedUserInfo': {'name': '不进入输出'},
        }]}}}
        videos, cursor = normalize(response)
        self.assertIsNone(cursor)
        self.assertEqual(videos, [{
            'id': '9876543210987654321', 'title': '合成测试标题',
            'published_at': '2026-12-05T19:46:40+00:00', 'views': None,
            'likes': 14, 'comments': 0, 'shares': 3, 'saves': 5,
        }])

    def test_wrapper_only_invokes_video_list_with_pagination(self):
        with patch('douyin_review.subprocess.run', return_value=CompletedProcess([], 0, stdout='[]')) as command:
            self.assertEqual(cli_review('/test/douyin-open-cli', 10, 1796400000000), [])
        self.assertEqual(command.call_args.args[0], ['/test/douyin-open-cli', 'video', 'list', '--count',
                                                     '10', '--max-time', '1796400000000'])
