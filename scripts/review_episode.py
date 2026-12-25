#!/usr/bin/env python3
"""Compare an actual MP4 with its plan. Never infer a human viewing from pixels."""
import argparse
import json
import math
from pathlib import Path
import subprocess

from check_portrait_stability import scan_video as stability
from check_static_picture import scan_video as holds
from check_repeated_picture import scan_video as repeats
from audit_episode import audit
from direct import compile_plan, read, save, digest, filled
from verify_export import verify
from footage import check_media, snapshot
from series_review import references, comparison_sheet, check_handoff, key as normalized


def stamp(ms):
    h, rem = divmod(round(ms), 3600000)
    m, rem = divmod(rem, 60000)
    s, ms = divmod(rem, 1000)
    return f'{h:02}:{m:02}:{s:02},{ms:03}'


def expected_srt(data):
    rows = []
    for scene in data['scenes']:
        start = scene['start']*1000/data['fps']
        for cap in scene.get('caps', []):
            rows.append(f"{len(rows)+1}\n{stamp(start+cap['startMs'])} --> {stamp(start+cap['endMs'])}\n{cap['text']}")
    return '\n\n'.join(rows)


def scan(root, video, compare):
    data,plan,beats,notes = compile_plan(root)
    if read(root/'src/beats.json') != beats:
        raise ValueError('成片时点和方案不一致，先运行 plan 再重渲')
    brand=read(root/'brand.json')
    L,P,fmt=brand['layout'],brand['production'],brand['format']
    if brand.get('editorial_media',{}).get('ai_production_badges') is False:
        notes.append('复核首帧、正文角标、字幕、片尾和横竖封面，确认未自行叠加「AI 动画」「合成配音」等制作标签。投稿声明另填。')
    fps=data['fps']
    video_hash=digest(video)
    technical=verify(video, not data.get('audio') and bool(plan.get('silentReason')),
                     fmt['width'],fmt['height'],fps)
    errors=list(technical['errors'])+audit(root)['errors']
    wide=technical['width']>technical['height'] if technical['width'] else fmt['width']>fmt['height']
    orientation='landscape' if wide else 'portrait'
    correct_size=(technical['width'],technical['height'])==(fmt['width'],fmt['height'])
    first_black=0 if wide else math.ceil(fps*L['opening_full_seconds'])+math.ceil(fps*L['footer_fade_seconds'])
    bounds=stability(video,L['picture_height'] if correct_size else None,
                     diagnose_flashes=True,diagnose_short_shots=True,reserve_from=first_black)
    if not bounds['ok']:
        errors.append('正文黑区异常，见 portrait.nonblack_reserve_examples')
    if bounds['decoded_frames']!=beats[-1]['end']:
        errors.append('实际导出帧数与最后一镜不符')
    if abs(technical['duration']-beats[-1]['end']/fps)>max(.10,2/fps):
        errors.append('容器时长与时序不符，查音轨和尾字')
    if data.get('audio'):
        srt=root/'outputs/captions.srt'
        if not srt.is_file() or srt.read_text(encoding='utf-8-sig').strip()!=expected_srt(data):
            errors.append('成片 SRT 时间码或内容与底稿不一致')
    top,bottom=L['douyin_top_safe_y']/fmt['height'],L['subject_bottom']/fmt['height']
    if not correct_size:
        top,bottom=None,None
    static=holds(video,top,bottom,min(30,fps),P['hold_seconds'],.008)
    # A portrait has action below the caption band. Landscape puts all action above it.
    active=dict(picture_top=top,picture_bottom=bottom) if wide else {}
    series=None
    if data.get('audio') and P.get('series_lookback'):
        compare,series=references(root,data,P,compare,digest,video_hash)
        series['synthetic_voice']=data.get('syntheticVoice',
            data.get('sound')=='narration-generated' and any(not s.get('audioFile') for s in data['scenes']))
        for ref in series['references']:
            notes.extend(f"对照 {ref['reference_index']} 《{ref['title']}》　{msg}" for msg in ref['signals'])
        if not compare:
            notes.append('本次未比对独立近作，无法核对跨期画面。可用 --compare 补充。')
        notes.extend(series['gaps'])
        if series['synthetic_voice']:
            notes.append('包含合成配音。交付时提示抖音投稿须按实际添加「内容由AI生成」声明。')
    matched=repeats(video,compare,sample_rate=P['scan_fps'],beats=beats,fps=fps,**active)
    queue=[]
    for kind,items in [('flash',bounds['picture_flash_candidate_examples']),
                       ('short',bounds['short_shot_candidate_examples']),
                       ('hold',static['static_picture_candidates']),
                       ('layout',matched['layout_candidates']),
                       ('shared',matched['shared_layout_candidates']),
                       ('motion',matched['repeated_picture_candidates'])]:
        for item in items:
            t=item['approx_seconds'] if kind=='flash' else item['start_seconds']
            queue.append(dict(id=f'{kind}-{len(queue)+1}',time=t,**item))
    if video_hash!=digest(video):
        raise ValueError('检查过程中导出已变化，重跑 scan')
    report=dict(video_sha256=video_hash, direction_sha256=digest(root/'direction.json'),
                duration=beats[-1]['end']/fps,video=video.name,errors=errors,
                technical=technical,orientation=orientation,static=static,comparison=matched,reminders=notes,
                review_queue=sorted(queue,key=lambda x:x['time']),automatic_verdict=False)
    if data.get('audio') and 'editorial_media' in brand:
        errors.extend(check_media(root, data, brand))
        if not errors:
            report['media_sha256'] = snapshot(root)
    report[orientation]=bounds
    out=root/'outputs'
    out.mkdir(exist_ok=True)
    if series is not None:
        report['series']=series
        if compare:
            try:
                times=comparison_sheet([video,*compare],out/'series.png',P['review_opening_seconds'])
            except (ImportError, OSError, ValueError, IndexError, KeyError, subprocess.CalledProcessError):
                series['gaps'].append('近作抽帧页未生成，检查 Pillow 和参考视频，按编号打开原片复看')
                notes.append(series['gaps'][-1])
            else:
                series.update(sheet='series.png',sample_seconds=times)
                notes.append('并排复看 outputs/series.png，0 为本片，其他行按 series.references 顺序。')
        if video_hash!=digest(video) or any(digest(p)!=ref['video_sha256']
                for p,ref in zip(compare,series['references'])):
            raise ValueError('生成对照时文件已变化，重跑 scan')
    rect=brand.get('cover_header',{}).get('first_frame_crop')
    if wide and correct_size and rect:
        x,y,right,bottom=rect
        w,h=right-x,bottom-y
        if not (0 <= x < right <= fmt['width'] and 0 <= y < bottom <= fmt['height']
                and 3*w == 4*h and x+right == fmt['width'] and y+bottom == fmt['height']):
            raise ValueError('横屏首帧须使用画幅内居中的 4:3 裁切')
        shot=out/'first-frame-4x3.png'
        subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',str(video),
                        '-vf',f'crop={w}:{h}:{x}:{y}','-frames:v','1',str(shot)],check=True)
        report['first_frame_crop']=dict(file=shot.name,rect=rect)
        notes.append('查看 first-frame-4x3.png 的缩略图，复核账号、标题、人物与证物完整可读。')
    save(out/'scan.json',report)
    return dict(errors=errors,review_points=len(queue),video_sha256=video_hash,reminders=notes,
                next='对照 outputs/scan.json 填 visual-review.json。重导后必须重新扫描和核对版本')


def check_score(log, duration, valid, config):
    """No music is a valid choice. An added score needs specific evidence, not a rating."""
    if not config.get('music',{}).get('keep_score_after_comparison'):
        return []
    score=log.get('score') or {}
    if not isinstance(score,dict) or score.get('choice') not in ('none','keep'):
        return ['在 score.choice 记录 none（无配乐）或 keep（保留配乐）']
    if score['choice']=='none':
        return []
    errors=[]
    if not filled(score.get('source')) or not filled(score.get('license')):
        errors.append('配乐未注明来源与许可')
    if config['music'].get('review_track_choices'):
        recent=score.get('recent_titles')
        if not filled(score.get('history_note')) or not isinstance(recent,list) or not all(map(filled,recent)):
            errors.append('注明查过的近作或缺口，recent_titles 使用曲名列表')
            recent=[]
        def key(name):
            return ''.join(c for c in name.casefold() if c.isalnum())
        seen={key(name) for name in recent}
        tracks=score.get('tracks')
        if not isinstance(tracks,list) or not tracks:
            errors.append('保留配乐需登记本期实际曲目')
        else:
            for track in tracks:
                if (not isinstance(track,dict) or track.get('role') not in ('body','signature')
                        or not all(filled(track.get(k)) for k in ('title','purpose','work','recording'))):
                    errors.append('逐曲填写曲名、用途、角色、作品及录音使用依据')
                elif (track['role']=='body' and key(track['title']) in seen
                        and not filled(track.get('reuse_reason'))):
                    errors.append('正文与近期曲目重复，换曲或说明必要原因 '+track['title'])
    windows=score.get('comparisons')
    if not isinstance(windows,list) or not windows:
        return errors+['保留配乐须比较同段有乐与无乐两版，缺试听时优先交付无配乐版']
    for row in windows:
        if (not isinstance(row,dict) or not valid(row.get('seconds')) or
            row.get('heard_both') is not True or not filled(row.get('difference'))):
            errors.append('配乐对听区间或实际听感记录不完整')
    if score.get('under_ending') is True and not any(
        isinstance(row,dict) and valid(row.get('seconds')) and row['seconds'][1]>=duration-.1
        for row in windows):
        errors.append('片尾有配乐，须对听最后一句到余音结束')
    if not isinstance(score.get('under_ending'),bool):
        errors.append('注明片尾是否有配乐 under_ending')
    return errors


def candidate_errors(queue, candidates):
    """Review subtle action or a deliberate reading/reaction pause, interval by interval."""
    errors=[]
    if not isinstance(candidates, dict):
        return ['candidates 应按本次扫描的候选编号逐项填写']
    seen={}
    for item in queue:
        code=item['id']
        row=candidates.get(code,{})
        if (not isinstance(row,dict) or row.get('decision')!='keep' or not filled(row.get('reason'))
                or not normalized(row['reason'])):
            errors.append(f"{code} {item['time']}s 待复查或返修")
            continue
        if code.startswith('shared-') or item.get('kind')=='previous':
            if row.get('reference_index')!=item['reference_index'] or type(row.get('reference_index'))!=int:
                errors.append(f'{code} 缺实际对照的近作编号')
            old,new=row.get('previous_action'),row.get('current_action')
            if not all(filled(t) and normalized(t) for t in (old,new)) or normalized(old)==normalized(new):
                errors.append(f'{code} 逐项对照两片的可见动作和结果，仍在重演请改镜')
            continue
        if not code.startswith('hold-'):
            continue
        times=row.get('observed_seconds')
        if not (isinstance(times,list) and len(times)==2 and all(type(t) in (int,float) for t in times)
                and item['start_seconds'] <= times[0] < times[1] < item['end_seconds']):
            errors.append(f'{code} 需本区间内两处实际观察时间')
        pause = 'focus' in row or 'resume' in row
        states = (row.get('focus'),row.get('resume')) if pause else (row.get('before'),row.get('after'))
        if not all(filled(s) and normalized(s) for s in states) or normalized(states[0])==normalized(states[1]):
            errors.append(f'{code} 需写清停留时具体看什么及接下来如何推进' if pause
                          else f'{code} 需可见的主体变化，实际停滞请返修')
        else:
            pair=tuple(map(normalized,states))
            if pair in seen:
                errors.append(f'{code} 与 {seen[pair]} 复用相同观察记录，须检查原片')
            seen[pair]=code
        reason=normalized(row['reason'])
        if reason in seen:
            errors.append(f'{code} 与 {seen[reason]} 复用保留理由，须逐段复核')
        seen[reason]=code
    return errors


def release(root,video):
    """Fail on unexamined work. A limited review is never reported as complete."""
    report=read(root/'outputs/scan.json')
    log=read(root/'visual-review.json')
    errors=list(report['errors'])
    data,_,beats,_=compile_plan(root)
    if digest(video)!=report['video_sha256'] or digest(root/'direction.json')!=report['direction_sha256']:
        errors.append('导出或分镜在扫描后已变化')
    if beats!=read(root/'src/beats.json'):
        errors.append('时点文件已变化')
    if data.get('audio') and (root/'outputs/captions.srt').read_text(encoding='utf-8-sig').strip()!=expected_srt(data):
        errors.append('交付版字幕已改变')
    if log.get('video_sha256')!=report['video_sha256']:
        errors.append('审查记录未绑定本次导出')
    duration=report['duration']
    def valid(pair):
        return (isinstance(pair,list) and len(pair)==2
                and all(type(t) in (float,int) for t in pair)
                and 0<=pair[0]<pair[1]<=duration+.001)
    limitations=list(log.get('unverified',[]))
    publication=None
    brand=read(root/'brand.json')
    if brand.get('editorial_media',{}).get('ai_production_badges') is False:
        presentation=log.get('presentation')
        if not isinstance(presentation,dict) or presentation.get('ai_production_badges') is not False:
            errors.append('复核画面和封面，清除自行叠加的 AI 制作标签后将 presentation.ai_production_badges 记为 false。投稿声明照实保留。')
    if data.get('audio'):
        if 'editorial_media' in brand:
            issues = check_media(root, data, brand, log)
            errors.extend(issues)
            if not issues and report.get('media_sha256') != snapshot(root):
                errors.append('实拍原件或清单与扫描版本不符，核实取景并重扫')
        errors.extend(check_score(log,duration,valid,brand))
        if brand['production'].get('series_lookback'):
            gaps,limits=check_handoff(report,log,beats,filled)
            errors.extend(gaps)
            limitations.extend(limits)
            if not gaps:
                publication=dict(native_labels=log['editorial']['native_labels'],
                                 note='交付时提示用户按实际勾选，未在平台操作或核实')
    for key in ('opening','hardest','payoff','caption_hidden','identity','text_ui','voice_sync','comparison'):
        entry=log.get('review',{}).get(key,{})
        status=entry.get('status')
        if not filled(entry.get('note')) or status not in ('checked','partial','unavailable','not_applicable'):
            errors.append(key+' 未记录或仍有问题')
            continue
        if status in ('checked','partial'):
            if not valid(entry.get('seconds')) or not filled(entry.get('method')):
                errors.append(key+' 缺实际方法或有效检查区间')
            elif key=='opening' and entry['seconds'][0]!=0:
                errors.append('开头检查须从首帧开始')
            elif (key=='opening' and data.get('audio') and brand['production'].get('series_lookback')
                  and entry['seconds'][1] < min(duration,brand['production']['review_opening_seconds'])-.001):
                errors.append('开头复核范围未覆盖设定窗口或短片全长')
            elif key=='payoff' and entry['seconds'][1]<duration-.1:
                errors.append('结尾检查须包含最后一帧')
        if status!='checked':
            limitations.append(key+' '+entry['note'])
        if key in ('opening','hardest','payoff','text_ui','caption_hidden') and status in ('unavailable','not_applicable'):
            errors.append(key+' 缺少基本画面复核')
    if not data.get('audio'):
        limitations.append('无声排练')
    elif not any(valid(s.get('seconds')) and s.get('audio_heard') is True and filled(s.get('method'))
                 for s in log.get('viewing_sessions',[])):
        limitations.append('没有实际听音记录')
    errors.extend(candidate_errors(report['review_queue'],log.get('candidates',{})))
    if log.get('open_issues'):
        errors.append('仍有待修问题')
    return dict(errors=errors, status='revise' if errors else 'limited' if limitations else 'recorded',
                limitations=limitations, viewing_sessions=log.get('viewing_sessions',[]), publication=publication,
                note='只核对记录与当前版本，不能据此声称全片原速听看、平台过审或审美达标')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('step',choices=['scan','release'])
    parser.add_argument('--project',type=Path,default=Path.cwd())
    parser.add_argument('--video',type=Path,default=Path('outputs/video.mp4'))
    parser.add_argument('--compare',type=Path,action='append',default=[])
    args=parser.parse_args()
    try:
        video=args.project/args.video
        result=scan(args.project,video,args.compare) if args.step=='scan' else release(args.project,video)
        print(json.dumps(result,ensure_ascii=False,indent=2))
        raise SystemExit(1 if result['errors'] else 0)
    except (ValueError,TypeError,AttributeError,KeyError,OSError,subprocess.CalledProcessError) as e:
        parser.exit(1,f'{args.step} 未完成　{e}\n')
