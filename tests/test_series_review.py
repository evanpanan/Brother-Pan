"""Local history, review evidence and posting reminders. No account operations."""
from pathlib import Path
import os
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
from direct import digest, filled, read, save
from new_episode import create
from review_episode import candidate_errors
from series_review import check_handoff, compare_scripts, comparison_sheet, history, planning, references


class Review(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root=Path(tmp.name).resolve()/'current'
        self.root.mkdir()
        self.rows=[dict(text='潘哥，股价去哪了？',speaker='F'),dict(text='关注华尔街潘哥，收好小票。',speaker='M')]
        self.data=dict(account='节目', scenes=self.rows, title='新作', audio='take.wav')
        self.profile=dict(series_lookback=5)

    def film(self,name,order,**values):
        folder=self.root.parent/name
        (folder/'src').mkdir(parents=True)
        (folder/'outputs').mkdir()
        path=folder/'outputs/video.mp4'
        path.write_bytes(name.encode())
        os.utime(path, (order,order))
        save(folder/'src/episode.json',dict(self.data,**values))
        save(folder/'outputs/scan.json',dict(video=path.name,video_sha256=digest(path)))
        return path

    def test_find_distinct_recent_siblings_and_skip_previews(self):
        self.film('old', 90, title='同一期')
        self.film('silent', 123, audio=None)
        self.film('unrelated', 154, account='其他节目')
        self.film('broken', 111, scenes=[None])
        chosen=self.film('take',120,title='同一期')
        another=self.film('other',100,title='别的主题')
        result=history(self.root,'节目',5)
        self.assertEqual([r[0] for r in result], [chosen,another])
        self.assertEqual(history(self.root,'节目',1)[0][0],chosen)
        self.assertFalse(history(self.root.parent/'take','其他账号',5))
        self.assertIn('潘哥', ''.join(planning(self.root,[],'节目',self.profile)))

    def test_reference_hashes_indices_and_explicit_file_deduplication(self):
        left=self.film('first',111,title='旧作')
        other=self.film('second',90,title='再一作')
        changed=self.film('stale',115,title='旧版')
        changed.write_bytes(b'changed')
        extra=self.root/'external.mp4'
        extra.write_bytes(b'outside')
        paths,info=references(self.root,self.data,self.profile,[left,extra],digest,digest(other))
        self.assertEqual(paths,[left,extra])
        self.assertEqual(len(info['gaps']),2)
        self.assertEqual([r['reference_index'] for r in info['references']],[1,2])
        self.assertFalse(info['publication_verified'])
        self.assertNotIn(str(self.root.parent),str(info))

    def test_no_reuse_warning_for_signoff_alone(self):
        past=[(None,self.data,None)]
        row=compare_scripts([dict(speaker='M', text='从订单开始'),self.rows[1]],past)[0]
        self.assertEqual(row['signals'],[])
        row=compare_scripts([dict(speaker='F',text='潘哥！我卖早了。')],past)[0]
        self.assertTrue(row['signals'])
        self.assertFalse(row['same_script'])
        self.assertTrue(compare_scripts(self.rows,past)[0]['same_script'])

    def test_deliberate_pause_needs_a_focus_and_a_way_out(self):
        queue=[dict(id='hold-1',time=5,start_seconds=5,end_seconds=7)]
        row=dict(decision='keep',reason='让人读完限制条件再看误读的后果',
                 observed_seconds=[5.1,6.85],focus='公告脚注的起息日')
        self.assertTrue(candidate_errors(queue,{'hold-1':row}))
        row.update(resume='切回日历核对到账日')
        self.assertFalse(candidate_errors(queue,{'hold-1':row}))
        row.update(resume=row['focus'])
        self.assertTrue(candidate_errors(queue,{'hold-1':row}))

    def test_bulk_keep_is_not_evidence(self):
        queue=[dict(id='hold-'+str(i),time=i,start_seconds=i,end_seconds=i+1.2) for i in (1,3)]
        rows={item['id']:dict(decision='keep',reason='等读数') for item in queue}
        issues=candidate_errors(queue,rows)
        self.assertTrue(any('复用保留理由' in e for e in issues))
        self.assertTrue(any('观察时间' in e for e in issues))
        rows['hold-1'].update(observed_seconds=[1.1,2],before='开阀前指针朝下',after='指针转向右边',reason='出水时压力改变')
        rows['hold-3'].update(observed_seconds=[3.1,4],before='左盘八枚',after='左盘两枚',reason='六枚过桥改变分配')
        self.assertEqual(candidate_errors(queue,rows),[])
        rows['hold-3']['observed_seconds']=[3.1,4.2]
        self.assertTrue(candidate_errors(queue,rows))
        rows['hold-3'].update(observed_seconds=[3.1,4],after='左盘八枚！')
        self.assertTrue(candidate_errors(queue,rows))

    def test_no_history_limited_not_invented_ai_disclosure(self):
        info=dict(references=[],gaps=[],synthetic_voice=False)
        record=dict(proof_beat='a',contribution='对账',title_scope='仅单笔',ai_use=[],native_labels=[])
        review=dict(editorial=record)
        def check():
            return check_handoff(dict(series=info),review,[dict(id='a')],filled)
        errors,limits=check()
        self.assertFalse(errors)
        self.assertTrue(limits)
        info.update(references=[dict(video_sha256='expected')], synthetic_voice=True)
        self.assertTrue(any('配音' in e for e in check()[0]))
        record.update(ai_use=['配音'])
        self.assertTrue(any('自主声明' in e for e in check()[0]))
        record.update(native_labels=['内容由AI生成'],nearest_ref=1,reference_sha256='expected',
                      opening_difference='由原件提问',body_difference='重新计算',
                      ending_difference='回到出纳核对余额',repeat_staging=False)
        review.update(review={'comparison':{'status':'partial'}})
        self.assertEqual(check(),([],[]))
        record.update(repeat_staging=True,reference_sha256='wrong')
        self.assertEqual(len(check()[0]),2)
        record.update(repeat_staging=False)
        record.update(proof_beat='gone',nearest_ref=True,body_difference='由原件提问！')
        self.assertEqual(len(check()[0]),3)

    def test_shared_layout_needs_both_actions(self):
        queue=[dict(id='shared-1',time=0,reference_index=1)]
        row=dict(decision='keep',reason='同场核账',current_action='划掉金额')
        self.assertEqual(len(candidate_errors(queue,{'shared-1':row})),2)
        row.update(reference_index=1,previous_action='划掉金额！')
        self.assertTrue(candidate_errors(queue,{'shared-1':row}))
        row.update(previous_action='两人把硬币分到不同账户')
        self.assertFalse(candidate_errors(queue,{'shared-1':row}))

    def test_copied_series_tool_in_new_workspaces(self):
        for mode in ('portrait','landscape'):
            dest=create(self.root/mode,topic='示例',orientation=mode)
            self.assertIn('series',read(dest/'package.json')['scripts'])
            result=subprocess.check_output([sys.executable,'tools/series_review.py'],cwd=dest)
            self.assertIn('未找到',result.decode())

    @unittest.skipUnless(shutil.which('ffmpeg') and shutil.which('ffprobe'),'needs FFmpeg')
    def test_sheet_joins_tall_and_wide_without_writing_sources(self):
        try:
            from PIL import Image
        except ImportError:
            self.skipTest('needs Pillow')
        files=[]
        for dim in ['160x90','90x160']:
            video=self.root/(dim+'.mp4')
            subprocess.run(['ffmpeg','-v','error','-f','lavfi','-i','color=red:s='+dim+':d=1',
                            '-c:v','mpeg4',str(video)],check=True)
            files.append(video)
        output=self.root/'sheet.png'
        before=list(map(digest,files))
        times=comparison_sheet(files,output,12)
        self.assertEqual(before,list(map(digest,files)))
        self.assertEqual(len(times),2)
        self.assertTrue(all(0<=i<1 for t in times for i in t))
        with Image.open(output) as image:
            self.assertEqual(image.size,(304*6,201*2))

