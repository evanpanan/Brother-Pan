"""Regressions for production workspaces, timed direction and review bookkeeping."""
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'scripts'))
import direct
from audit_episode import audit
from check_portrait_stability import scan_luma
from direct import read, save, digest
from episode_sound import picture_events
from new_episode import create
from review_episode import release, expected_srt

rehearse = runpy.run_path(str(ROOT/'examples/price-gap/create.py'))['build']


class Timing(unittest.TestCase):
    def test_production_cast_and_story_reference(self):
        with tempfile.TemporaryDirectory() as tmp:
            workspace = Path(tmp) / "new"
            create(workspace, topic="独立表演检查")
            brand = read(workspace / "brand.json")
            self.assertEqual(brand["automatic_art_direction"]["reference"], "Introducing GPT-6.3 Astra")
            cast = brand["characters"]
            self.assertIn("黑色眉眼", cast["male_hair"])
            for key in ("male_master", "female_master", "shiba_master", "male_desk_sheet", "female_desk_sheet"):
                src = ROOT / cast[key]
                self.assertEqual(digest(src), digest(workspace / "public" / src.name))
                self.assertEqual(cast["asset_sha256"][src.name], digest(src))
            studio = Path("library/hosts/Studio.tsx")
            self.assertEqual(digest(ROOT / studio), digest(workspace / "src" / studio))
            component = (workspace / "src" / studio).read_text(encoding="utf-8")
            for source in ("-master.png", "-desk-poses.png", "shiba-rest.png"):
                self.assertIn(source, component)
            for pose in ("portrait", "desk0", "desk1", "desk2", "desk3"):
                self.assertIn(pose, component)
            self.assertIn("useArt(file, 1254, 1254)", component)
            self.assertNotIn("const palm =", component)
            self.assertIn("整套高清原画", cast["performance"])

    def test_cli_portrait_is_opt_in_and_does_not_change_next_episode(self):
        with tempfile.TemporaryDirectory() as tmp:
            def scaffold(name, *opts):
                root = Path(tmp)/name
                subprocess.run([sys.executable, str(ROOT/'scripts/new_episode.py'),
                                '--out', str(root), *opts], check=True, capture_output=True)
                config = read(root/'brand.json')
                self.assertNotIn('portrait', config)
                return config
            tall = scaffold('explicit', '--orientation', 'portrait', '--topic', '本期竖版')
            wide = scaffold('default', '--topic', '抖音预览')
            self.assertEqual(wide, scaffold('demo'))
            self.assertEqual(wide, scaffold('explicit-wide', '--orientation', 'landscape'))
            for item, orientation, w, h, picture in [(wide,'landscape',1920,1080,1080),
                                                       (tall,'portrait',1080,1920,1580)]:
                fmt = item['format']
                self.assertEqual((fmt['orientation'],fmt['width'],fmt['height'],fmt['fps']),
                                 (orientation,w,h,30))
                self.assertEqual(item['layout']['picture_height'], picture)
                self.assertIs(item['editorial_media']['ai_production_badges'], False)
            for field in ('characters','voices','douyin_publish_covers','captions'):
                self.assertEqual(tall[field], wide[field])
            with self.assertRaisesRegex(ValueError, 'orientation'):
                create(Path(tmp)/'invalid', orientation='square')

    def test_wide_camera_protects_offset_header_and_lower_third(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = rehearse(Path(tmp)/'wide')
            self.assertIn('横屏 1920×1080', (root/'visual-direction.md').read_text())
            data, _, beats, _ = direct.compile_plan(root)
            self.assertEqual([b['hit'] for b in beats], [28,116,217])
            first = beats[0]
            for bounds, message in [([380,80,500,170], '头像账号'),
                                    ([10,400,90,820], '平台 UI'),
                                    ([120,915,280,948], '平台 UI'),
                                    ([850,904,1000,950], '平台 UI')]:
                with self.subTest(bounds=bounds), self.assertRaisesRegex(ValueError, message):
                    first['boxes']['label'] = bounds
                    direct.check_boxes(first,0,90,data['scenes'][0],read(root/'brand.json'),30)

    def test_title_can_sit_beside_brand_within_thumbnail_crop(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = rehearse(Path(tmp)/'wide')
            data, _, beats, _ = direct.compile_plan(root)
            brand = read(root/'brand.json')
            def place(title):
                beat = dict(beats[0], boxes=dict(title=title,subject=[320,340,1340,680]))
                direct.check_boxes(beat,0,90,data['scenes'][0],brand,30)
            place([660,80,1560,250])
            with self.assertRaisesRegex(ValueError,'头像账号'):
                place([635,80,1560,250])
            with self.assertRaisesRegex(ValueError,'4:3'):
                place([660,80,1730,250])
            brand['cover_header']['center_x']=50
            with self.assertRaisesRegex(ValueError,'平台 UI'):
                place([660,80,1560,250])

    def test_clean_topic_preserves_masters_without_demo_or_speech(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = create(Path(tmp)/'clean', topic='测试本期')
            self.assertEqual(read(root/'script.json'), [])
            self.assertEqual(read(root/'src/scene-kinds.json'), [])
            self.assertNotIn('audio', read(root/'src/episode.json'))
            for name in ('pan-master.png','chili-master.png','pan-avatar.png',
                         'host-poses.png','front-poses.png','pan-desk-poses.png'):
                source = ROOT/'assets/characters'/name
                local = ROOT/'.local/pan-avatar.png'
                if name == 'pan-avatar.png' and local.is_file() and not local.is_symlink():
                    source = local
                self.assertEqual(digest(root/'public'/name), digest(source))
            self.assertIn('prerender',read(root/'package.json')['scripts'])
            with self.assertRaisesRegex(ValueError,'时序'):
                direct.init(root)

    def test_cast_snapshot_detects_wrong_avatar_and_missing_pose_sheet(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = create(Path(tmp)/'cast', topic='定妆核对')
            cast = read(root/'brand.json')['characters']
            self.assertEqual(cast['male_embroidery']['text'], 'Pan')
            self.assertIn('黑色', cast['male_hair'])
            def mismatches():
                return [x for x in audit(root)['errors'] if '定妆' in x]
            self.assertFalse(mismatches())
            (root/'public/pan-avatar.png').write_bytes((root/'public/pan-master.png').read_bytes())
            (root/'public/host-poses.png').unlink()
            errors = mismatches()
            self.assertEqual(len(errors), 2)
            for name in ('pan-avatar.png','host-poses.png'):
                self.assertTrue(any(name in error for error in errors))

    def test_amplitude_uses_audio_frames_and_returns_to_silence(self):
        import wave
        from struct import pack
        from prepare_voice import activity
        with tempfile.TemporaryDirectory() as tmp:
            take=Path(tmp)/'volume.wav'
            with wave.open(str(take),'wb') as f:
                f.setparams((1,2,48000,0,'NONE','NONE'))
                f.writeframes(b''.join(pack('<h',v)*1600 for v in (0,300,2000,2000,0)))
            _,_,guide=activity(take,30)
        self.assertEqual((guide[0],guide[-1]),(0,0))
        self.assertTrue(0<guide[1]<guide[2]<=1)

    def test_timed_word_requires_unambiguous_source(self):
        scene = dict(frames=60,wordTimings=[
            dict(text='买入',startMs=100),dict(text='再',startMs=800),dict(text='买入',startMs=1200)])
        with self.assertRaisesRegex(ValueError,'occurrence'):
            direct.cue_frame({'cue':'买入'},scene,30)
        self.assertEqual(direct.cue_frame({'cue':'买入','occurrence':2},scene,30),36)
        self.assertEqual(direct.cue_frame({'cue':'再买入'},scene,30),24)
        with self.assertRaisesRegex(ValueError,'实录词'):
            direct.cue_frame({'cue':'卖出'},scene,30)
        with self.assertRaisesRegex(ValueError,'heardNote'):
            direct.cue_frame({'cue':'买入','heardMs':100},scene,30)
        self.assertEqual(direct.cue_frame({'cue':'买入','heardMs':1200,'heardNote':'试听第二次'},scene,30),36)

    def test_opening_reserve_exception_does_not_hide_flash(self):
        frames=[bytes([16,100]),bytes([220,120]),bytes([16,0]),bytes([16,50])]
        _,_,bad,flashes=scan_luma(frames,1,1,reserve_from=2)
        self.assertEqual(bad,[3])
        self.assertEqual(flashes,[1])


class Episode(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root=rehearse(Path(tmp.name)/'film', orientation='portrait')
        self.path=self.root/'direction.json'
        self.plan=read(self.path)
        self.first=self.plan['turns']['buy'][0]
        self.timeline=read(self.root/'src/episode.json')

    def test_editorial_prompt_stays_out_of_screen_text(self):
        direct.write_plan(self.root)
        plan=(self.root/'visual-direction.md').read_text(encoding='utf-8')
        for term in ('获得感','惊喜感','表达力','感染力','payoff'):
            self.assertIn(term,plan)
        self.assertNotIn('精选创作自检',(self.root/'src/beats.json').read_text())
        self.assertIn('首个发现 sell/1 计划落点 3.87 秒', plan)
        self.assertNotIn('换人接话中位', plan)
        self.assertNotIn('首个发现', (self.root/'src/beats.json').read_text())

    def test_reward_and_first_discovery_have_to_be_real(self):
        for field, bad in [('reward', '求流量'), ('first_beat', 'unknown/1')]:
            self.plan['audience'][field] = bad
            with self.assertRaisesRegex(ValueError, field):
                self.compile()
            self.plan['audience'][field] = {'reward':'解决问题', 'first_beat':'sell/1'}[field]
        self.plan['audience']['first_beat'] = 'buy/1'
        self.assertTrue(self.compile())

    def compile(self):
        save(self.path,self.plan)
        return direct.compile_plan(self.root)[2]

    def test_no_compulsory_rejected_pitch_but_existing_notes_survive(self):
        self.assertNotIn('alternative',direct.BRIEF)
        self.plan['brief'].pop('alternative',None)
        self.assertTrue(self.compile())
        self.plan['brief']['alternative']='试过从结算纸的背面开始'
        save(self.path,self.plan)
        direct.write_plan(self.root)
        self.assertIn('试过从结算纸的背面开始',(self.root/'visual-direction.md').read_text())
        del self.plan['brief']['evidence']
        with self.assertRaisesRegex(ValueError,'原件'):
            self.compile()

    def test_continuous_take_survives_speaker_change_without_reusing_actions(self):
        for sid in ('sell','gap'):
            row = self.plan['turns'][sid][0]
            row['continueShot'] = True
            for field in direct.TAKE_FIELDS:
                row.pop(field)
        sale = self.plan['turns']['sell'][0]
        sale.update(light='',camera='顺着传送带跟到出钞口')
        first,second,last = self.compile()
        self.assertNotIn('takeStart',first)
        self.assertEqual([second['takeStart'], last['takeStart']],[0,0])
        self.assertEqual(last['stage'],first['stage'])
        self.assertEqual(last['light'],first['light'])
        self.assertEqual(last['camera'],sale['camera'])
        self.assertEqual([second['speaker'],second['hit'],second['cover']],['M',116,False])
        self.assertNotIn('stage',sale)
        sale.pop('action')
        with self.assertRaisesRegex(ValueError,'缺少 action'):
            self.compile()

    def test_continuation_needs_previous_shot_and_explicit_boolean(self):
        for value,error in [(True,'紧接上一段'),('yes','布尔值')]:
            self.first['continueShot']=value
            with self.assertRaisesRegex(ValueError,error):
                self.compile()

    def test_storyboard_precedes_actual_art(self):
        save(self.root/'src/scene-kinds.json',[])
        self.assertEqual([b['hit'] for b in self.compile()],[28,116,217])
        self.assertFalse(audit(self.root)['ok'])
        self.assertIn('无声排练',(self.root/'visual-direction.md').read_text())
        with self.assertRaisesRegex(ValueError,'不覆盖'):
            direct.init(self.root)

    def test_stale_script(self):
        save(self.root/'script.json',[])
        with self.assertRaisesRegex(ValueError,'已变化'):
            self.compile()

    def test_silent_must_match_text_and_display_frame(self):
        self.first['cue']='不存在'
        with self.assertRaisesRegex(ValueError,'字幕里可见'):
            self.compile()
        self.first['cue']='100.20'
        self.first['hit']=27
        with self.assertRaisesRegex(ValueError,'字幕里可见'):
            self.compile()
        self.first['hit']=28
        self.timeline['scenes'][1]['caps'][0]['text']='买入'
        save(self.root/'src/episode.json',self.timeline)
        self.plan['inputs']=direct.inputs(self.root,self.timeline)
        with self.assertRaisesRegex(ValueError,'显示稿'):
            self.compile()

    def test_multiple_beats_in_a_turn_with_sound_on_global_hit(self):
        sale=self.plan['turns']['sell']
        sale.insert(0,dict(sale[0],hit=0, cue='立刻',action='压票',result='票头进入滚轮'))
        sale[1].update(at=20,sound=dict(scene='highlight',label='成交'))
        beats=self.compile()
        self.assertEqual([(b['start'],b['end']) for b in beats[1:3]],[(90,110),(110,168)])
        event,=picture_events(self.timeline,beats)['events']
        self.assertEqual((event['frame'],event['shot_id'],event['time']),(116,'sell',116/30))
        sale[1]['at']=27
        with self.assertRaisesRegex(ValueError,'动作落点'):
            self.compile()

    def test_no_duplicate_action_with_new_title(self):
        second=self.plan['turns']['sell'][0]
        for k in ('result','action','camera'):
            second[k]=self.first[k]+'！'
        with self.assertRaisesRegex(ValueError,'完全复用'):
            self.compile()

    def test_overlap_protected_areas_and_timed_reuse(self):
        boxes=self.first['boxes']
        for region,message in [([100,720,420,790],'重叠'),([500,1330,700,1400],'字幕'),
                              ([155,325,960,390],'平台 UI'),([450,336,560,399],'头像账号')]:
            with self.subTest(region=region), self.assertRaisesRegex(ValueError,message):
                boxes['price']=region
                self.compile()
        boxes['price']=[100,740,410,800,0,20]
        boxes['subject'].extend([20,90])
        self.compile()
        boxes.pop('title')
        self.first['header']=False
        with self.assertRaisesRegex(ValueError,'title'):
            self.compile()

    def test_spoken_takes_override_demo_hit_and_bind_audio(self):
        self.timeline['audio']='test.wav'
        take=self.root/'public/test.wav'
        take.write_bytes(b'test input')
        self.timeline['narrationSha256']=digest(take)
        for s in self.timeline['scenes']:
            s['voiceProvider']='edge-tts'
            s['voiceId']={'M':'zh-CN-YunjianNeural','F':'zh-CN-XiaoxiaoNeural'}[s['speaker']]
            s['wordTimings']=[dict(text=self.plan['turns'][s['sceneId']][0]['cue'],startMs=500)]
        save(self.root/'src/episode.json',self.timeline)
        self.plan['inputs']=direct.inputs(self.root,self.timeline)
        self.assertEqual([b['hit'] for b in self.compile()],[15,105,183])
        reminders = direct.write_plan(self.root)['reminders']
        self.assertTrue(any('videoPlan' in note for note in reminders))
        decision = dict(mode='no_action', reason='先后两笔成交价要在同一张回执上对照')
        save(self.root/'real-media.json',dict(videoPlan=decision,clips=[]))
        direct.write_plan(self.root)
        self.assertIn(decision['reason'],(self.root/'visual-direction.md').read_text())
        self.assertNotIn(decision['reason'],(self.root/'src/beats.json').read_text())
        self.assertIn('00:00:03,867',expected_srt(self.timeline))
        turn = self.timeline['scenes'][0]
        original = turn.pop('voiceId')
        for changed in [None, 'zm_yunjian', 'zh-CN-XiaoxiaoNeural' if turn['speaker']=='M' else 'zh-CN-YunjianNeural']:
            if changed:
                turn['voiceId'] = changed
            save(self.root/'src/episode.json',self.timeline)
            self.assertTrue(any('声线记录' in x for x in audit(self.root)['errors']))
        turn['voiceId'] = original
        save(self.root/'src/episode.json',self.timeline)
        take.write_bytes(b'new take')
        with self.assertRaisesRegex(ValueError,'已变化'):
            self.compile()
        self.plan['inputs']=direct.inputs(self.root,self.timeline)
        with self.assertRaisesRegex(ValueError, '配音干声'):
            self.compile()

    def test_release_requires_review_and_rejects_stale_video(self):
        output=self.root/'outputs'
        output.mkdir(exist_ok=True)
        video=output/'test.mp4'
        video.write_bytes(b'fixture for hash comparison')
        report=dict(errors=[],duration=8.8,video_sha256=digest(video),direction_sha256=digest(self.path),
                    review_queue=[dict(id='motion-1',time=2)])
        save(output/'scan.json',report)
        self.assertEqual(release(self.root,video)['status'],'revise')
        logpath=self.root/'visual-review.json'
        log=read(logpath)
        log['video_sha256']=digest(video)
        for review in log['review'].values():
            review.update(status='partial',method='test',seconds=[0,8.8],note='fixture')
        self.assertIsNone(log['presentation']['ai_production_badges'])
        for value in (None, True, 'false', 0):
            log['presentation']['ai_production_badges']=value
            save(logpath,log)
            self.assertTrue(any('ai_production_badges' in e for e in release(self.root,video)['errors']))
        log['presentation']['ai_production_badges']=False
        log['editorial'].update(ai_use=['配音'], native_labels=['内容由AI生成'])
        save(logpath,log)
        self.assertIn('motion-1',release(self.root,video)['errors'][0])
        log['candidates']['motion-1']=dict(decision='keep',reason='test')
        save(logpath,log)
        self.assertEqual(release(self.root,video)['status'],'limited')
        video.write_bytes(b'new export')
        self.assertEqual(release(self.root,video)['status'],'revise')
