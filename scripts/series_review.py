"""Local episode comparisons. These are editing prompts, never platform scores."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import unicodedata


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def digest(path):
    h = hashlib.sha256()
    with path.open('rb') as stream:
        for block in iter(lambda: stream.read(1048576), b''):
            h.update(block)
    return h.hexdigest()


def key(text):
    return ''.join(c for c in unicodedata.normalize('NFKC', text).casefold() if c.isalnum())


def history(root, account, limit):
    """Only sibling productions with a local scan. File order does not imply posting order."""
    root = root.resolve()
    if not account or not limit:
        return []
    items = []
    for p in root.parent.glob('*/outputs/scan.json'):
        folder = p.parents[1]
        if folder == root or folder.is_symlink() or folder.name.startswith('.'):
            continue
        try:
            episode = folder/'src/episode.json'
            if not all(f.resolve().is_relative_to(folder) for f in (episode, p)):
                continue
            past = read(episode)
            if (past.get('account') != account or not past.get('audio')
                    or not isinstance(past.get('title'), str) or not past.get('scenes')
                    or not isinstance(past['scenes'],list)
                    or any(not isinstance(s,dict) or not isinstance(s.get('text'), str)
                           for s in past['scenes'])):
                continue
            scan = read(p)
            name = scan['video']
            if not isinstance(name, str) or Path(name).name != name or not name.endswith('.mp4'):
                continue
            video = p.parent/name
            if not video.resolve().is_relative_to(folder) or not video.is_file():
                continue
            items.append((video.stat().st_mtime_ns, video, past, scan.get('video_sha256')))
        except (ValueError, OSError, KeyError, TypeError, AttributeError):
            continue
    chosen, titles = [], set()
    for _, video, past, fingerprint in sorted(items, reverse=True):
        title = key(past.get('title', ''))
        if title and title not in titles:
            titles.add(title)
            chosen.append((video, past, fingerprint))
        if len(chosen) >= limit:
            break
    return chosen


def compare_scripts(rows, previous):
    """Return inspectable examples. Standard account sign-off alone is never a match."""
    def body(turns):
        return [text for r in turns if (text:=key(r['text']).replace('关注华尔街潘哥',''))]
    result = []
    opening = rows[0] if rows else {}
    current = body(rows)
    for _, past, _ in previous:
        old = past['scenes']
        lead = old[0]
        prior = body(old)
        signals = []
        if opening.get('speaker') == lead.get('speaker'):
            for word in ('潘哥', '小辣'):
                if all(key(line.get('text','')).startswith(word) for line in (opening, lead)):
                    signals.append('同一人用同一称呼起句')
        if current and current == prior:
            signals.append('正文逐轮相同，核实是否同一作品的修订')
        else:
            shared = set(prior)
            for row in rows:
                text=key(row['text']).replace('关注华尔街潘哥','')
                if len(text) >= 10 and text in shared:
                    signals.append('相同台词　'+row['text'][:64])
                    break
        result.append(dict(title=past['title'], opening=lead['text'][:96], signals=signals,
                           same_script=bool(current and current==prior)))
    return result


def planning(root, rows, account, production):
    past = history(root, account, production.get('series_lookback'))
    hints = ['本地工程按导出时间对照，未核实发布状态。先比开场动作、机位、正文证据与结尾，再比台词。']
    for n,item in enumerate(compare_scripts(rows, past),1):
        hints.append(f"#{n} 《{item['title']}》　"+item['opening']+'　'+' / '.join(item['signals']))
    if not past:
        hints.append('未找到同目录的同栏目成片。查可取得的片单或在 scan 时手动加 --compare。')
    return hints


def references(root, data, production, extra, digest, current_hash):
    """Keep reference_index consistent with the actual MP4s passed to the motion scan."""
    past = history(root, data['account'], production['series_lookback'])
    info = compare_scripts(data['scenes'], past)
    paths, index, notes, seen = [], [], [], set()
    for movie, row, expected in [(path, item, sha) for (path, _, sha), item in zip(past, info)] + [
            (Path(path), dict(title=Path(path).name, signals=[]), None) for path in extra]:
        sha = digest(movie)
        if sha == current_hash:
            notes.append('与当前导出完全相同，未作独立参照　'+row['title'])
            continue
        if sha in seen:
            continue
        if expected and expected != sha:
            notes.append('旧片与原扫描指纹不符，未自动采纳　'+row['title'])
            continue
        paths.append(movie)
        seen.add(sha)
        index.append(dict(row, reference_index=len(index)+1, video_sha256=sha))
    return paths, dict(references=index, gaps=notes, publication_verified=False)


def comparison_sheet(videos, target, window, first_index=0):
    """Use 1-based local reference IDs. Row 0 is reserved for an actual new export."""
    from PIL import Image, ImageDraw
    w,h = 304,171
    stride = h+30
    board = Image.new('RGB',(6*w,stride*len(videos)),'#121b25')
    pen = ImageDraw.Draw(board)
    times = []
    for row, video in enumerate(videos):
        info = json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0',
            '-show_entries','stream=duration:format=duration','-of','json',str(video.resolve())]))
        duration = info['streams'][0].get('duration')
        duration = float(info['format']['duration'] if duration in (None,'N/A') else duration)
        end = max(0, duration-.1)
        span = min(window, duration)
        stamps = [0, span/4, span*7/12, span*11/12, duration/2, max(.85*duration,duration-4)]
        times.append([round(min(end,t),3) for t in stamps])
        for col,t in enumerate(times[-1]):
            vf = f'scale={w}:{h}:force_original_aspect_ratio=decrease,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2'
            raw = subprocess.check_output(['ffmpeg','-nostdin','-v','error','-ss',str(t),
                '-i',str(video.resolve()),'-map','0:v:0','-vf',vf,'-frames:v','1',
                '-f','rawvideo','-pix_fmt','rgb24','pipe:1'])
            x, y = col*w, row*stride
            board.paste(Image.frombytes('RGB',(w,h),raw),(x,y+26))
            index = row + first_index
            pen.text((x+8,y+6), f'#{index}    {t:.2f}s', fill='#ffc770' if not index else '#f1fcff')
    board.save(target)
    return times


def before_design(root):
    """Show earlier frames before the storyboard exists. Read only from older projects."""
    brand = read(root/'brand.json')
    production = brand['production']
    data = dict(account=brand['account'], scenes=read(root/'script.json'))
    movies,info = references(root, data, production, [], digest, None)
    out = root/'outputs'
    out.mkdir(exist_ok=True)
    if movies:
        try:
            times = comparison_sheet(movies,out/'previous.png',production['review_opening_seconds'],1)
            info.update(sheet='previous.png', sample_seconds=times)
        except (ImportError, OSError, ValueError, IndexError, KeyError, subprocess.CalledProcessError):
            info['gaps'].append('近作抽帧页未生成，检查参考片与 Pillow，直接打开原片对照')
    else:
        info['gaps'].append('未找到同目录可对照的成片，可在 scan 时补充 --compare')
    (out/'previous.json').write_text(json.dumps(info,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
    return info


def check_handoff(report, log, beats, filled):
    """Verify checkable evidence, not the truth or quality of a reviewer's opinion."""
    errors, limitations = [], []
    review = log.get('editorial') or {}
    series = report.get('series')
    if not isinstance(series,dict) or not isinstance(review,dict):
        return ['缺跨期对照或发布复核，重跑 scan 并补 editorial'], []
    if review.get('proof_beat') not in [b['id'] for b in beats]:
        errors.append('用本版镜头 ID 定位新增证据或独立演示')
    for field,label in [('contribution','具体新增内容'),('title_scope','标题、发布文案与证据边界')]:
        if not filled(review.get(field)):
            errors.append('缺'+label)
    limitations.extend(series['gaps'])
    if series['references']:
        ref = review.get('nearest_ref')
        if type(ref)!=int or not 1<=ref<=len(series['references']):
            errors.append('选择实际对照的近作编号 nearest_ref')
        elif review.get('reference_sha256') != series['references'][ref-1]['video_sha256']:
            errors.append('对照片版本与记录不符，按本次扫描复看并更新 reference_sha256')
        observations = [review.get(k+'_difference') for k in ('opening','body','ending')]
        if not all(filled(t) and key(t) for t in observations) or len(set(map(key,observations)))!=3:
            errors.append('分别说明开头动作、正文证据与结尾结果的可见区别')
        if review.get('repeat_staging') is not False:
            errors.append('尚未排除换字换景重放相同动作，请复看或改拍')
        if log.get('review',{}).get('comparison',{}).get('status') not in ('partial','checked'):
            errors.append('有本地近作，须实际对照画面和内容')
        if any(r.get('same_script') for r in series['references']):
            limitations.append('有相同正文的本地版本，核对是否已发；保留修订记录，勿当作另一条新作重复推荐')
    else:
        limitations.append('缺少可对照的近期成片，无法核对跨期画面')
    kinds, labels = review.get('ai_use'), review.get('native_labels')
    if not all(isinstance(v,list) and all(map(filled,v)) for v in (kinds,labels)):
        errors.append('核实 AI 参与范围与投稿时应选的声明，填写 ai_use 和 native_labels 列表')
    else:
        if series.get('synthetic_voice') and '配音' not in kinds:
            errors.append('本期含合成语音，ai_use 需记录配音')
        if (kinds or series.get('synthetic_voice')) and '内容由AI生成' not in labels:
            errors.append('含 AI 生成合成内容，交付时提示在抖音添加自主声明')
    return errors,limitations


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--project', type=Path,default=Path.cwd())
    root=cli.parse_args().project
    info=before_design(root)
    if info.get('sheet'):
        print('分镜前看 outputs/previous.png，对照开场动作、机位、正文证据与收尾。按本地导出排序，未核实发布。')
    for ref in info['references']:
        print(f"#{ref['reference_index']} 《{ref['title']}》　"+ref['opening']+'　'+' / '.join(ref['signals']))
    for note in info['gaps']:
        print(note)
