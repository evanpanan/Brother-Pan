import asyncio
import hashlib
import json
import sys
import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from caption_rules import clean_caption, clean_srt, clean_timeline
from prepare_voice import pages, voice_key, pronunciation_text, voice_choice, reaction_gap, manual_caps
from new_episode import create
from episode_sound import picture_events
from audit_episode import audit
from register_asset import register


class Captions(unittest.TestCase):
    def test_numeric_and_language_semantics(self):
        for raw, wanted in json.loads((ROOT / 'tests/caption_cases.json').read_text()):
            with self.subTest(raw=raw):
                self.assertEqual(clean_caption(raw), wanted)

    def test_srt_timings_preserved(self):
        text='1\n00:00:01,200 --> 00:00:03,400\n车价29,990美元，月费呢？\n'
        cleaned=clean_srt(text)
        self.assertIn('00:00:01,200 --> 00:00:03,400', cleaned)
        self.assertIn('车价29990美元月费呢？', cleaned)

    def test_jargon_corrected_in_voice_only(self):
        config=json.loads((ROOT/'config/brand.json').read_text())
        self.assertEqual(pronunciation_text('行话叫订单流付款。', config),'航话叫订单流付款。')
        self.assertEqual(pronunciation_text('行走和行权',config),'行走和行权')
        words=[dict(text='航话',startMs=10,endMs=520)]
        self.assertEqual(pages(words,'行话。',spoken_source='航话。')[0]['text'],'行话')

    def test_new_films_use_full_scene_covers(self):
        with tempfile.TemporaryDirectory() as folder:
            for layout, axis in [('landscape',960),('portrait',540)]:
                out=create(Path(folder)/layout, topic='新片', orientation=layout)
                brand=json.loads((out/'brand.json').read_text())
                self.assertEqual(brand['cover_header']['center_x'],axis)
                self.assertIn('<SceneCover ',(out/'src/Root.tsx').read_text())
                self.assertIn('data-role="full-scene"',(out/'src/library/PublishCover.tsx').read_text())

    def test_narration_not_cleaned(self):
        data={'scenes':[{'text':'等等，真的吗？','caps':[{'text':'等等，真的吗？'}]}]}
        clean_timeline(data)
        self.assertEqual(data['scenes'][0]['text'], '等等，真的吗？')
        self.assertEqual(data['scenes'][0]['caps'][0]['text'], '等等真的吗？')

    def test_real_word_timing_and_question(self):
        result=pages([{'text':'真的','startMs':100,'endMs':400},{'text':'吗','startMs':400,'endMs':700}], '真的吗？')
        self.assertEqual(result,[{'text':'真的吗？','startMs':100,'endMs':700}])

    def test_pronunciation_keeps_written_caption_and_word_times(self):
        config={'pronunciation':{'same_length_substitutions':{'行情':'航情'}}}
        self.assertEqual(pronunciation_text('今天的行情。', config), '今天的航情。')
        for words in [
            [{'text':'航情','startMs':100,'endMs':500}],
            [{'text':'航','startMs':100,'endMs':300},{'text':'情','startMs':300,'endMs':500}],
        ]:
            self.assertEqual(pages(words, '行情。', spoken_source='航情。'),
                             [{'text':'行情','startMs':100,'endMs':500}])
        with self.assertRaises(ValueError):
            pronunciation_text('行情', {'pronunciation':{'same_length_substitutions':{'行情':'háng qíng'}}})

    def test_only_microsoft_host_pair_is_accepted(self):
        config = json.loads((ROOT/'config/brand.json').read_text())
        for speaker, expected in [('M', 'zh-CN-YunjianNeural'), ('F', 'zh-CN-XiaoxiaoNeural')]:
            provider, voice = voice_choice({'speaker':speaker}, config)
            self.assertEqual((provider, voice['id']), ('edge-tts', expected))
        for provider, voice in [('kokoro','zm_yunjian'), ('kokoro','zh-CN-YunjianNeural'),
                                ('edge-tts','zh-CN-XiaoxiaoNeural'), ('edge-tts','zm_yunjian'),
                                (None, 'zh-CN-YunjianNeural')]:
            with self.subTest(provider=provider, voice=voice), self.assertRaisesRegex(ValueError,'仅允许微软'):
                voice_choice({'speaker':'M'}, {'voices':{'male':{'provider':provider,'id':voice}}})
        with self.assertRaisesRegex(ValueError,'audioFile'):
            voice_choice(dict(speaker='F',audioFile='recordings/dub.wav'),config)

    def test_check_all_turns_before_sending_any_and_leave_original_on_failure(self):
        from prepare_voice import produce
        with tempfile.TemporaryDirectory() as tmp:
            project = create(Path(tmp) / 'work', topic='双人配音')
            voice = project/'public/narration.wav'
            voice.write_bytes(b'unchanged')
            script = project/'script.json'
            rows = [dict(speaker='M', text='谁卖了？'), dict(speaker='F', text='我来查。')]
            script.write_text(json.dumps([rows[0], dict(rows[1],audioFile='recordings/dub.wav')]))
            with patch('prepare_voice.edge_take',side_effect=RuntimeError('offline')) as invoke:
                with self.assertRaisesRegex(ValueError,'audioFile'):
                    asyncio.run(produce(project))
                invoke.assert_not_called()
                script.write_text(json.dumps(rows))
                with self.assertRaisesRegex(RuntimeError,'offline'):
                    asyncio.run(produce(project))
                self.assertEqual(invoke.call_count, 1)
            self.assertEqual(voice.read_bytes(), b'unchanged')
            self.assertFalse((project/'outputs/captions.srt').exists())

    def test_reaction_and_caption_overrides(self):
        a = {'text':'真的吗？','speaker':'F'}
        b = {'text':'真的。','speaker':'M'}
        self.assertGreater(reaction_gap(a,b), reaction_gap(b,b))
        self.assertEqual(reaction_gap(dict(a,gapAfterMs=920),b), 920)
        cues = [{'text':'真的！','startMs':0,'endMs':750}]
        self.assertEqual(manual_caps(cues, '真的。', 840)[0]['text'], '真的')
        with self.assertRaises(ValueError):
            manual_caps(cues, '是真的。', 840)

    def test_broken_provider_words_cannot_replace_financial_caption(self):
        display = '行情跌了-1.5%？'
        # Provider omitted a character and the signed percentage. Reject its
        # fallback text rather than deliver the pronunciation aid or a wrong number.
        incomplete = pages([{'text':'航情跌1','startMs':40,'endMs':660}], display,
                           spoken_source='航情跌了-1.5%？')
        with self.assertRaisesRegex(ValueError, '显示文稿'):
            manual_caps(incomplete, display, 920)
        fixed = [{'text':'行情跌了-1.5%？','startMs':40,'endMs':660}]
        self.assertEqual(manual_caps(fixed, display, 920), fixed)

    def test_voice_cache_invalidates_configuration(self):
        keys={voice_key('同一句话',v,r,p) for v,r,p in [('male','+8%','+0Hz'),('female','+8%','+0Hz'),('male','+5%','+0Hz'),('male','+8%','+2Hz')]}
        self.assertEqual(len(keys),4)


class PortableEpisode(unittest.TestCase):
    def test_cannot_replace_the_original_recording_with_the_mix(self):
        from prepare_voice import produce
        with tempfile.TemporaryDirectory() as tmp:
            project = create(Path(tmp) / 'film')
            original = project / 'public/narration.wav'
            original.write_bytes(b'my one original take')
            rows = [{'speaker': 'F', 'text': '真的？', 'audioFile': 'public/narration.wav'}]
            (project / 'script.json').write_text(json.dumps(rows))
            with self.assertRaisesRegex(ValueError, 'recordings/'):
                asyncio.run(produce(project))
            self.assertEqual(original.read_bytes(), b'my one original take')

    def test_new_project_and_no_overwrite(self):
        with tempfile.TemporaryDirectory(prefix='brother pan ') as temp:
            out=Path(temp)/'中文 episode'
            create(out)
            self.assertTrue((out/'public/front-poses.png').is_file())
            self.assertTrue((out/'src/library/vector/chips.tsx').is_file())
            self.assertTrue((out/'package-lock.json').is_file())
            self.assertTrue(audit(out)['ok'])
            script = json.loads((out/'script.json').read_text())
            timeline = json.loads((out/'src/episode.json').read_text())
            opening = next(row for row in script if row['sceneId']=='hello-chili')
            scene = next(row for row in timeline['scenes'] if row['sceneId']=='hello-chili')
            self.assertEqual(opening['text'], scene['text'])
            self.assertTrue(opening['text'].startswith('今天看看'))
            self.assertEqual(scene['caps'][0]['text'], '今天看看')
            with self.assertRaises(ValueError):
                create(out)

    def test_new_episode_sound_uses_portable_paths_and_action_frame(self):
        with tempfile.TemporaryDirectory() as temp:
            out = create(Path(temp) / 'episode', ['mechanical-button'])
            manifest = json.loads((out / 'audio_manifest.json').read_text())
            effect = manifest['assets'][0]
            self.assertEqual(effect['path'], 'public/mechanical-button.wav')
            self.assertTrue((out / effect['path']).is_file())
            self.assertTrue((out / 'tools/episode_sound.py').is_file())
            timeline = json.loads((out / 'src/episode.json').read_text())
            [event] = picture_events(timeline)['events']
            self.assertEqual((event['shot_id'], event['frame'], event['time']),
                             ('chip-open', 336, 11.2))

    def test_cut_and_subtitle_use_final_video_frames(self):
        shots = [
            {'sceneId': 'first', 'start': 0, 'frames': 30},
            {
                'sceneId': 'second',
                'start': 30,
                'frames': 60,
                'cutSound': {'scene': 'hook_music', 'endFrame': 30},
                'caps': [
                    {'text': '看这里', 'startMs': 10},
                    {'text': '关键变化', 'startMs': 101},
                ],
                'captionSounds': [{'match': '关键变化', 'scene': 'highlight'}],
            },
        ]
        result = picture_events({'fps': 30, 'scenes': shots})
        self.assertEqual(result['duration'], 3)
        cut, subtitle = result['events']
        self.assertEqual((cut['source'], cut['frame'], cut['end']), ('cut', 30, 2))
        self.assertEqual((subtitle['source'], subtitle['frame']), ('subtitle', 34))
        with self.assertRaisesRegex(ValueError, 'expected one finalized caption'):
            shots[1]['caps'].append({'text': '关键变化', 'startMs': 200})
            picture_events({'fps': 30, 'scenes': shots})

    def test_new_portrait_cover_respects_top_safe_area(self):
        with tempfile.TemporaryDirectory() as temp:
            out = create(Path(temp) / 'episode', orientation='portrait')
            brand = json.loads((out / 'brand.json').read_text())
            safe_top = brand['layout']['douyin_top_safe_y']
            cover = brand['cover_header']
            self.assertEqual(safe_top, 320)
            self.assertGreaterEqual(cover['avatar_top'], safe_top)
            self.assertGreaterEqual(cover['name_baseline'] - 32,
                                    cover['avatar_top'] + cover['avatar_size'])

    def test_detect_separated_photo_even_under_different_id(self):
        with tempfile.TemporaryDirectory() as temp:
            out=create(Path(temp)/'episode')
            (out/'public/photo-a.png').write_bytes(b'same-photo')
            (out/'public/photo-b.png').write_bytes(b'same-photo')
            (out/'asset-manifest.json').write_text(json.dumps([{'id':'a','path':'public/photo-a.png','kind':'photo'},{'id':'b','path':'public/photo-b.png','kind':'photo'}]))
            path=out/'src/episode.json';data=json.loads(path.read_text())
            data['scenes'][0]['assets']=['a'];data['scenes'][2]['assets']=['b']
            path.write_text(json.dumps(data))
            self.assertIn('same photo/video has multiple separated intervals',audit(out)['errors'])

    def test_discontinuous_time_and_unverified_claim(self):
        with tempfile.TemporaryDirectory() as temp:
            out=create(Path(temp)/'episode');path=out/'src/episode.json';data=json.loads(path.read_text())
            data['scenes'][1]['start']+=1;data['scenes'][2]['factual']=True
            path.write_text(json.dumps(data));errors=audit(out)['errors']
            self.assertTrue(any('discontinuous' in s for s in errors))
            self.assertTrue(any('source' in s for s in errors))

    def test_unknown_scene_is_not_a_successful_default_duo(self):
        with tempfile.TemporaryDirectory() as temp:
            out=create(Path(temp)/'episode');path=out/'src/episode.json';data=json.loads(path.read_text())
            data['scenes'][2]['kind']='new-mechanism-not-implemented'
            path.write_text(json.dumps(data))
            self.assertTrue(any('unimplemented' in s for s in audit(out)['errors']))

    def test_empty_episode_and_bad_fps_fail(self):
        with tempfile.TemporaryDirectory() as temp:
            out=create(Path(temp)/'episode');path=out/'src/episode.json';data=json.loads(path.read_text())
            data['scenes']=[];path.write_text(json.dumps(data))
            self.assertFalse(audit(out)['ok'])
            data['fps']=0;path.write_text(json.dumps(data))
            self.assertFalse(audit(out)['ok'])

    def test_asset_deduplication(self):
        with tempfile.TemporaryDirectory() as temp:
            root=Path(temp);(root/'assets').mkdir();(root/'assets/registry.json').write_text('{"assets":[]}')
            (root/'assets/a.png').write_bytes(b'illustration');(root/'assets/b.png').write_bytes(b'illustration')
            register(Path('assets/a.png'),'a','illustration',[],'original-generated',root=root)
            with self.assertRaises(ValueError):
                register(Path('assets/b.png'),'b','illustration',[],'original-generated',root=root)


if __name__=='__main__':
    unittest.main()
