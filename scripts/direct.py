#!/usr/bin/env python3
"""Compile editorial decisions and word cues into renderable shot timings. No network."""
import argparse
import json
import math
import re
from statistics import median
from pathlib import Path

from audit_episode import audit
from caption_rules import clean_caption
from series_review import digest, key as plain, planning

BRIEF = {
    'promise': '观众的疑问、看完能做的判断与结论边界', 'evidence': '原件位置、日期或算例假设',
    'signature': '本期独有的一幕与收尾回报',
    'look': '媒介、材质、用光与切换依据', 'comparison': '对照的近期作品及改法或不可取得的原因',
}
FIELDS = {
    'goal': '观众要懂什么', 'stage': '现场与阻碍', 'action': '谁做了什么',
    'result': '动作留下的可见结果', 'camera': '景别、构图与机位', 'light': '光色理由',
    'bridge': '接下来的视听交接或收束', 'tool': '实现方式',
}
TAKE_FIELDS = ('stage', 'camera', 'light', 'tool')


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def save(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')


def inputs(root, data):
    files = ['script.json', 'brand.json', 'src/episode.json']
    if data.get('audio'):
        files.append('public/' + data['audio'])
    return {p: digest(root / p) for p in files}


def init(root):
    data = read(root/'src/episode.json')
    if not data['scenes']:
        raise ValueError('请先生成配音时序。无声排练需写入 scenes 和 frames，见 references/directing.md')
    source = root/'direction.json'
    if source.exists():
        raise ValueError('direction.json 已有方案，不覆盖。改稿后按指南重新对齐')
    result = dict(version=2, inputs=inputs(root, data), brief=dict.fromkeys(BRIEF, ''), turns={})
    if read(root/'brand.json')['production'].get('audience'):
        result['audience'] = {'reward': '', 'first_beat': ''}
    for scene in data['scenes']:
        result['turns'][scene['sceneId']] = [
            dict(at=0, cue='', **dict.fromkeys(FIELDS, ''), boxes={'subject': []})]
    save(source, result)
    return {'file': source.name, 'turns': len(result['turns']),
            'next': '逐镜判断哪些过程值得看现场，优先找可用高清实拍。填方案与运动范围后运行 plan'}


def cue_frame(beat, scene, fps):
    """Use actual word starts. Never silently replace a missing anchor by a percentage."""
    if not filled(beat.get('cue')):
        raise ValueError('缺少口播锚词 cue')
    phrase = plain(beat['cue'])
    if not phrase:
        raise ValueError('缺少口播锚词 cue')
    if 'heardMs' in beat:
        ms = beat['heardMs']
        if not isinstance(ms, (int, float)) or not 0 <= ms < scene['frames']*1000/fps:
            raise ValueError('听辨时间越界')
        if not filled(beat.get('heardNote')):
            raise ValueError('手工听辨需记 heardNote')
        return round(ms*fps/1000)
    words = scene.get('wordTimings', [])
    letters = ''.join(plain(w['text']) for w in words)
    hits = [m.start() for m in re.finditer('(?='+re.escape(phrase)+')', letters)]
    n = beat.get('occurrence', 1)
    if not hits or type(n) is not int or not 1 <= n <= len(hits):
        raise ValueError('找不到实录词 '+beat['cue']+'，核对 wordTimings 或听辨后记 heardMs')
    if len(hits)>1 and 'occurrence' not in beat:
        raise ValueError('锚词重复，须写 occurrence 从1计')
    offset = hits[n-1]
    for word in words:
        offset -= len(plain(word['text']))
        if offset < 0:
            return round(word['startMs']*fps/1000)
    raise ValueError('锚词时间无效')


def filled(value):
    return isinstance(value, str) and value.strip().lower() not in {'', '...', '…', 'todo', '待填', '待定', '同上', '-'}


def check_boxes(beat, start, end, scene, brand, fps, notice_ranges=()):
    """Boxes are post-camera swept extents of critical features, not asset canvases."""
    boxes = beat['boxes']
    if not isinstance(boxes, dict) or 'subject' not in boxes:
        raise ValueError('boxes 至少标出主体关键区 subject')
    layout = brand['layout']
    gap = layout['protected_gap']
    areas = []
    for key, coords in boxes.items():
        if not isinstance(coords, list) or len(coords) not in {4,6} or not all(type(x) is int for x in coords):
            raise ValueError(f'{key} 应为整数 [左,上,右,下] 可附本轮起止帧')
        x,y,r,b = coords[:4]
        begin,stop = coords[4:] or (start,end)
        if not start <= begin < stop <= end:
            raise ValueError(f'{key} 可见帧段超出本镜')
        if not (layout.get('important_left', 0) <= x < r <= layout['important_right'] and
                layout['douyin_top_safe_y'] <= y < b <= layout.get('important_bottom', layout['picture_height']-32)):
            raise ValueError(f'{key} 超出关键区或侵入平台 UI')
        areas.append((key, x,y,r,b,begin,stop))
    # Caption geometry follows the same cover selector as the default stage.
    cover = beat.get('cover', scene.get('kind') == 'hook')
    if type(cover) is not bool:
        raise ValueError('cover 应是布尔值')
    if scene['start'] + start == 0 and not cover and not filled(beat.get('openingOverride')):
        raise ValueError('首帧应有主题与品牌，特殊约定写入 openingOverride')
    top = layout['opening_caption_top' if cover else 'caption_top']
    bottom = layout['opening_caption_bottom' if cover else 'caption_bottom']
    for cap in scene.get('caps', []):
        a = max(start, math.floor(cap['startMs']*fps/1000))
        z = min(end, math.ceil(cap['endMs']*fps/1000))
        if z > a:
            left = layout['caption_x']
            areas.append(('字幕',left,top,left+layout['caption_width'],bottom,a,z))
    for first, last in notice_ranges:
        a = max(start, first - scene['start'])
        z = min(end, last - scene['start'])
        if a < z:
            areas.append(('风险提示', *layout['notice_box'], a, z))
    if cover:
        header = brand['cover_header']
        cx = header.get('center_x', layout['center_x'])
        if not (layout.get('important_left', 0) <= cx-100 and cx+100 <= layout['important_right']
                and layout['douyin_top_safe_y'] <= header['avatar_top']
                and header['name_baseline']+8 <= layout.get('important_bottom',layout['picture_height']-32)):
            raise ValueError('头像账号超出关键区或侵入平台 UI')
        areas.append(('头像账号',cx-100,header['avatar_top'],cx+100,header['name_baseline']+8,start,end))
        if 'title' not in boxes or len(boxes['title'])!=4:
            raise ValueError('首屏需标出全程可见的 title')
        left, top, right, _ = boxes['title']
        beside = right+gap <= cx-100 or cx+100+gap <= left
        if not beside and top < header['name_baseline']+header['title_gap']-8:
            raise ValueError('标题与头像账号须横向错开或在账号下方留出标题间距')
        if scene['start']+start == 0 and header.get('first_frame_crop'):
            x0, _, x1, _ = header['first_frame_crop']
            if min(cx-100,left) < x0 or max(cx+100,right) > x1:
                raise ValueError('首帧标题与头像账号须在横屏居中4:3裁切范围内')
    for i,(a,x,y,r,b,t,u) in enumerate(areas):
        for c,X,Y,R,B,T,U in areas[:i]:
            if a==c or min(u,U)<=max(t,T):
                continue
            if r+gap>X and R+gap>x and b+gap>Y and B+gap>y:
                raise ValueError(f'第{scene["start"]+max(t,T)}帧 {a} 与 {c} 重叠或间距小于{gap}px')


# Look for spoken amounts and rates rather than every digit in a date or a name.
QUANTITY = re.compile(
    r'百分之[零〇一二两三四五六七八九十百点\d]+|'
    r'(?:\d+(?:,\d{3})*(?:\.\d+)?|[零〇一二两三四五六七八九十百千万亿]+(?:点[零一二三四五六七八九]+)?)'
    r'\s*(?:[万亿]?(?:美元|港元|元|股|块)|[美欧]分|万亿|[万亿倍成%％])')


def audience_notes(data, plan, cues, production):
    """Validate the editor's choice and locate places to listen. No platform score."""
    cfg = production.get('audience')
    if not cfg:  # Existing projects with an earlier brand snapshot.
        return []
    choice = plan.get('audience')
    if not isinstance(choice, dict) or choice.get('reward') not in cfg['rewards']:
        raise ValueError('请为 audience.reward 选择主要收获之一 ' + '、'.join(cfg['rewards']))
    beat = next((c for c in cues if c['id'] == choice.get('first_beat')), None)
    if beat is None:
        raise ValueError('audience.first_beat 要指向第一条发现所在的镜头，例如 sell/1')
    fps = data['fps']
    when = beat['hit'] / fps
    notes = [f"主要收获「{choice['reward']}」。首个发现 {beat['id']} 计划落点 {when:.2f} 秒，核对「{beat['cue']}」与{beat['result']}"]
    if when > cfg['first_result_seconds']:
        notes.append('试把能独立成立的发现提前，听听前面的铺垫是否必要。')
    scenes = data['scenes']
    gaps = []
    for left, right in zip(scenes, scenes[1:]):
        if left['speaker'] == right['speaker'] or not left.get('voicedMs') or not right.get('voicedMs'):
            continue
        gap = ((right['start'] - left['start']) * 1000 / fps
               + right['voicedMs'][0][0] - left['voicedMs'][-1][1])
        gaps.append(gap)
        if gap >= cfg['gap_review_ms']:
            notes.append(f"{left['sceneId']} → {right['sceneId']} 换人约 {gap:.0f} 毫秒，试听是否需要留白。")
    if gaps:
        notes.append(f'据人声活动区间估算，{len(gaps)} 次换人接话中位间隔 {median(gaps):.0f} 毫秒。')
    for scene in scenes:
        amounts = QUANTITY.findall(scene['text'])
        if len(amounts) >= cfg['number_review_count']:
            notes.append(f"{scene['sceneId']} 数字密集（{'、'.join(amounts)}），试着先说结果，检查有无心算负担。")
    return notes


def compile_plan(root):
    data = read(root/'src/episode.json')
    plan = read(root/'direction.json')
    brand = read(root/'brand.json')
    errors, notes, cues = [], [], []
    fps = data['fps']
    if plan.get('version') != 2 or plan.get('inputs') != inputs(root,data):
        raise ValueError('底稿、配音、配置或时间轴已变化。保留旧方案，重新 init 并重新对词')
    for key, label in BRIEF.items():
        if not filled(plan['brief'].get(key)):
            errors.append('立项缺少 '+label)
    if fps != brand['format']['fps']:
        errors.append('品牌配置与成片时间轴帧率不一致')
    if data.get('sound')=='silent-demo' or not data.get('title') or data['title']=='素材复用演示':
        errors.append('仍是内置演示或缺少本期标题')
    script = read(root/'script.json')
    def turns(rows):
        return [(r.get('sceneId'),r.get('speaker'),r.get('text')) for r in rows]
    if turns(script)!=turns(data['scenes']):
        errors.append('口播稿与时间轴不一致')
    if set(plan['turns'])!={s['sceneId'] for s in data['scenes']}:
        errors.append('分镜没有一一覆盖全部对白轮次')
    if not data.get('audio') and not filled(plan.get('silentReason')):
        errors.append('正式节目缺配音，仅明确授权的无声样片可填 silentReason')
    errors.extend(audit(root,check_renderers=False)['errors'])
    notice_ranges = ()
    if data.get('finance', True) and brand.get('editorial_media') and data['scenes']:
        total = max(s['start'] + s['frames'] for s in data['scenes'])
        length = round(brand['editorial_media']['notice_seconds'] * fps)
        notice_ranges = ((0, length), (total-length, total))
    fingerprints = {}
    for s in data['scenes']:
        sid = s['sceneId']
        beats = plan['turns'].get(sid, [])
        if not beats or beats[0].get('at')!=0:
            errors.append(f'{sid} 缺少从本轮0帧开始的镜头')
            continue
        caption = ''.join(c['text'] for c in s.get('caps',[])).replace(' ','')
        if not caption or caption != clean_caption(s['text']).replace(' ',''):
            errors.append(f'{sid} 字幕与显示稿不符')
        for i,beat in enumerate(beats):
            code = f'{sid}/{i+1}'
            try:
                continuing = beat.get('continueShot', False)
                if type(continuing) is not bool:
                    raise ValueError('continueShot 应是布尔值')
                if continuing:
                    if not cues or cues[-1]['end'] != s['start']+beat['at']:
                        raise ValueError('续镜必须紧接上一段')
                    previous = cues[-1]
                    beat = beat.copy()
                    for field in TAKE_FIELDS:
                        if field not in beat or beat[field] == '':
                            beat[field] = previous[field]
                missing = [k for k in FIELDS if not filled(beat.get(k))]
                if missing:
                    raise ValueError('缺少 '+','.join(missing))
                a = beat['at']
                z = beats[i+1]['at'] if i+1<len(beats) else s['frames']
                if type(a) is not int or type(z) is not int or not 0<=a<z<=s['frames']:
                    raise ValueError('镜头帧段不连续或越界')
                key = tuple(plain(beat[k]) for k in ('action','result','camera'))
                if key in fingerprints:
                    raise ValueError('动作、结果和构图完全复用 '+fingerprints[key])
                fingerprints[key]=code
                if not data.get('audio') and plan.get('silentReason'):
                    hit=beat['hit']
                    if not filled(beat.get('cue')):
                        raise ValueError('无声排练也须写出对应动作或揭晓词 cue')
                else:
                    hit=cue_frame(beat,s,fps)
                if type(hit) is not int or not a<=hit<z:
                    raise ValueError(f'动作落点 {hit} 不在本镜 [{a},{z})')
                if not data.get('audio'):
                    showing = ''.join(c['text'] for c in s.get('caps', [])
                                      if c['startMs'] <= hit*1000/fps < c['endMs'])
                    cue = clean_caption(beat['cue']).replace(' ', '')
                    if not cue or cue not in showing.replace(' ', ''):
                        raise ValueError('无声排练的 cue 必须在 hit 帧的字幕里可见')
                if (z-a)/fps > brand['production']['remind_seconds']:
                    notes.append(code+' 长段检查是否有中间结果和反应，勿循环等词')
                if not continuing and cues and cues[-1]['camera']==beat['camera'] and cues[-1]['stage']==beat['stage']:
                    notes.append(code+' 同场同构图，核对动作接续和新信息')
                check_boxes(beat,a,z,s,brand,fps,notice_ranges)
                sound = beat.get('sound')
                if 'sound' in beat and (not isinstance(sound, dict) or not filled(sound.get('scene'))
                        or not filled(sound.get('label')) or 'endFrame' in sound):
                    raise ValueError('动作音效须写 scene 与 label，段落音乐另设')
                cues.append(dict(id=code,**({'sound': sound} if sound else {}),start=s['start']+a,hit=s['start']+hit,end=s['start']+z,
                                 speaker=s['speaker'],line=s['text'],cover=beat.get('cover',s['kind']=='hook'),**{k:beat[k] for k in (*FIELDS,'cue','boxes')}))
                if continuing:
                    cues[-1]['takeStart'] = previous.get('takeStart', previous['start'])
            except (KeyError,ValueError,TypeError) as exc:
                errors.append(f'{code} {exc}')
    if errors:
        raise ValueError('\n'.join(errors))
    notes.extend(audience_notes(data, plan, cues, brand['production']))
    return data,plan,cues,notes


def write_plan(root):
    data,plan,cues,notes=compile_plan(root)
    brand=read(root/'brand.json')
    fmt=brand['format']
    canvas='横屏' if fmt['width'] > fmt['height'] else '竖屏'
    lines = ['# '+data['title'], '', f"{canvas} {fmt['width']}×{fmt['height']} · {fmt['fps']} fps",
             '由 direction.json 与最终时序生成。改源后重新运行 plan。', '']
    if notes:
        lines += ['## 节奏复核', '', *['- '+hint for hint in notes], '']
    if not data.get('audio'):
        lines += ['**无声排练**　'+plan['silentReason'], '']
    elif brand['production'].get('series_lookback'):
        nearby=planning(root, data['scenes'], data['account'], brand['production'])
        notes.extend(nearby)
        lines += ['', '## 近作对照', '', *['- '+hint for hint in nearby], '']
    lines += ['下列镜头与落点用全片帧，关键区附加时段用本轮局部帧，结束帧不含在内。', '']
    lines += [f'- {label}　{plan["brief"][key]}' for key,label in BRIEF.items()]
    if data.get('audio') and brand.get('editorial_media', {}).get('prefer_live_action_for_process'):
        manifest = root / 'real-media.json'
        media = read(manifest) if manifest.is_file() else {}
        choice = media.get('videoPlan') if isinstance(media, dict) else None
        if isinstance(choice, dict) and filled(choice.get('reason')):
            lines.append('- 现场视频取舍　' + choice['reason'])
        else:
            hint = '逐镜检查动作、时序或现场反应能否提供新信息。优先找对应高清实拍，在 real-media.json 填 videoPlan。'
            notes.append(hint)
            lines.append('- ' + hint)
    if filled(plan['brief'].get('alternative')):
        lines.append('- 备选开场与取舍　'+plan['brief']['alternative'])
    lines += ['', '精选创作自检　获得感、惊喜感、表达力、感染力中，本集最突出哪一点？复看成片时在 payoff 记下兑现它的具体台词或动作及时间。']
    for c in cues:
        take = f"　接续第 {c['takeStart']} 帧开始的长镜头" if 'takeStart' in c else ''
        lines += ['', f'## {c["id"]}　[{c["start"]}, {c["end"]})　{c["tool"]}{take}', '',
                  f'{c["speaker"]}　{c["line"]}', '',
                  f'在第 {c["hit"]} 帧对准「{c["cue"]}」。{c["goal"]}', '',
                  f'制作指令　{c["stage"]}。{c["camera"]}。{c["light"]}。{c["action"]}。{c["result"]}。{c["bridge"]}。',
                  '', '关键区　'+json.dumps(c['boxes'], ensure_ascii=False)]
        if 'sound' in c:
            lines += ['', '落点音效　'+c['sound']['label']]
    (root/'visual-direction.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
    save(root/'src/beats.json',cues)
    return dict(shots=len(cues), reminders=notes, next='用 src/beats.json 的全片帧驱动动作，试拍并检查首个答案、难镜与结尾')


def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('step',choices=['init','plan'])
    cli.add_argument('--project',type=Path,default=Path.cwd())
    a=cli.parse_args()
    try:
        print(json.dumps((init if a.step=='init' else write_plan)(a.project),ensure_ascii=False,indent=2))
    except (KeyError,ValueError,TypeError,OSError,AttributeError) as e:
        cli.exit(1, f'{a.step} 未通过　{e}\n')


if __name__=='__main__':
    main()
