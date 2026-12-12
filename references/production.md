# 工程、声音、字幕

## 项目隔离

`scripts/new_episode.py` 把基础工程、库和选定资产复制到独立项目。不要直接在安装的 skill 中制作成片；不要依赖维护者机器的绝对路径、缓存、node_modules 或凭证。工程锁文件随包提供。

新工程同时生成 `visual-direction.md` 和 `visual-review.json`。文稿定稿后、渲染前按[自动美术与分镜设计](visuals.md#自动美术与分镜设计2026-12-12)完成逐镜方案和内部提示词，不把工程演示镜头逐项换字当新片。审查记录初始均为 `not_performed`，按实际执行填写，不自动标通过。模板不限制使用 Blender、Remotion 或其他适合当前动作的工具。

项目使用 `script.json`（口播/内容源）和 `src/episode.json`（逐镜时序/字幕/镜头参数）。语音脚本更新后重新对齐，而不是把旧字幕拉伸到不匹配的声音。每镜配 `sceneId`、`kind`、`speaker`、镜头逻辑，必要素材出场清单和来源另列。

```bash
python3 scripts/new_episode.py --out /path/to/new-episode
uv run --python 3.12 --with-requirements requirements-voice.txt python scripts/prepare_voice.py --project /path/to/new-episode
python3 scripts/audit_episode.py /path/to/new-episode
```

第一次使用先按[双人声音指南](voice-setup.md)准备双人配音。默认声音在 `config/brand.json`。缓存键包含文本、声线、语速和音高，不能只按文稿缓存，避免改声音仍用旧音频。语音在线服务失败时报告，不悄悄改用别的付费/克隆服务；也可导入已授权录音和对齐时序。

## 字幕显示清理

先用文稿标点分短语，再清理显示；文稿本身保留标点给配音自然停顿。`scripts/caption_rules.py` 和 `library/captions.ts` 处理相同约定：去句读，保留问号、数值小数点、负号、比例/时间和数学/货币符号。千位逗号删除不改数值。

清理SRT：

```bash
python3 scripts/caption_rules.py --input captions.srt --output captions-clean.srt
```

不要通过重新分句改变原时间码。长字幕按语义和实际字体字宽分行，不能只按字数保证不出界。空字幕跳过，不能把旧一句挂到新说话人。

## 声音与渲染

片头、正文和片尾可以不同音乐，密集解说压低。动作和揭晓的音效随分镜预排，按[音效库与混音](sound-effects.md)选材并标注接点。混音从完成人声与字幕对齐的 `src/episode.json` 读取实际动作帧，输出成片与 `sound_cues.json`。保留配乐来源和授权，选择没有原旁白的素材。

工程自带无声演示，不假装它已经有正式配音。正式交付需要人声清楚、尾字完整、无削波；参考 -16 LUFS、真峰不超过 -1.5 dB，按素材实际调整。

基础工程的 Remotion 渲染由帧时间驱动，不使用依赖真实墙钟的CSS动画/随机数；随机动作固定种子。播放器、编码器和字体版本可能造成细微差异，所以保留锁文件和检查图。

```bash
cd /path/to/new-episode
npm ci
npm run check
npm run still
npm run render
python3 /path/to/skill/scripts/verify_export.py outputs/video.mp4
```

需要混音时用 `npm run render:sound`，已有同时间轴的纯人声成片时用 `npm run mix:sound`。两条命令都保留 `outputs/video.mp4`，另出 `outputs/video-with-sound.mp4` 和 `outputs/sound_cues.json`。混音需要本机 `python3`、`ffmpeg` 和 `ffprobe`。

画质有反馈时，选同一个画面的解码帧和渲染 PNG，在相同尺寸下比对人物边缘与文字。如果 PNG 也发虚，先查每个姿势的实际原图尺寸、前后景明暗和字重。如果渲染帧更清楚，从无损帧导出，减少有损编码次数。细线或小字较多时可先以 1.5–2 倍渲染 PNG，再一次缩回交付尺寸，对比后选用。1080×1920 的预览片可用 H.264、CRF 15–16 起试，结合原尺寸和手机预览调整。渲染倍率能为矢量字和线条提供更密的采样，高分人物细节依靠更清晰的原始姿势。 [Remotion 渲染选项](https://www.remotion.dev/docs/cli/render)

输出目录和缓存不进动画库。收集新的通用组件时删除本期事实、机器路径和外部照片依赖。

## 新选题不是只改JSON

基础工程支持的kind见src/scene-kinds.json：hook/intro/duo/outro、chip、array、geofence、cost、gates、income、rocket。遇到新机制（如收入增长但预期落空、估值下调），需要在Film.tsx增加有真实动作逻辑的场景分支，并把kind加入清单。不能拿无关图表或默认双人画面替代。未知kind会拒绝渲染；审计也会报错。新增组件需要本期验证后才入库。

素材已内置不等于全流程首次离线可跑：npm包和Remotion浏览器需要预装或首次联网下载。在线配音也需要网络；可使用事先准备的授权录音。

## 多音字与显示稿
行情读 háng qíng。brand.json 的 pronunciation.same_length_substitutions 用等长同音字生成语音（行情→航情），对齐时恢复原字，缓存按实际生成文本区分。该替换不是听音验收；人名、多音字与读数仍需实际检查。同行业语境的「同行」读 tóng háng（如「同行降价」），同行走的「同行」读 tóng xíng。前者读错时，仅在对应轮次设 `ttsText`，用等长的「同航」纠音，展示稿保留「同行」。对同音替换后的局部补录按实际音频对齐，并复听前后衔接。显式 ttsText 若改变字符数，应另行对齐原文，不能把同音替换字交付成字幕。

## 按实录词组同步动作

先定最终配音。选择能改变观众判断的少数词组，给每个词组写上镜头 ID、同词出现的第几次、实录起止时间和要发生的动作。可提前摆好手、票或道具，让动作自然蓄力。关键文字首次可读、盖章接触、数字落位和音效应跟对应词组及动作接点对齐。核对揭晓帧，以实录词组为依据，便于发现提前泄露或讲完才出现的问题。

`prepare_voice.py` 把服务返回或本地对齐的词时间码写入每镜的 `wordTimings`，单位是相对本镜起点的毫秒，文字是实际送去生成或参与对齐的用词。时间码供剪辑初定位，成片用实际语音复核。引用到的词被拆开时跨相邻词取范围，遇到同词多次时按出现顺序区分。导入录音或手填字幕时，若词时间码缺失，则用波形和听辨补关键事件。字幕整页时间常横跨几个词，另记画面触发点。词组映射失败应明确报出，方便修正发音稿或在当期标注时间。重配音后重新核对受影响的事件。

## 双人配音

潘哥用云健（+5%、-2 Hz），小辣用晓晓（+7%、+2 Hz）。按完整对话轮次合成，保留标点、句内语调和自然尾音。字幕根据实录单独分页。

项目默认的 Edge 接口提供语速、音高和音量，`edge-tts` 仅能发送基础语音参数，自定义表演样式和单独的笑声均没有可控参数。Azure Speech 为这两种声线都列出了 `cheerful`（开朗）说话风格，公开列表里没有独立的轻笑样式。 [Edge 接口说明](https://github.com/rany2/edge-tts#custom-ssml) · [微软音色与风格表](https://learn.microsoft.com/zh-cn/azure/ai-services/speech-service/language-support?tabs=tts)

### 配出接话和情绪变化

先写清说话人这一轮想让对方做什么，以及对方听到哪句话或看到什么证据才改变反应。每轮选一个需要听清的词。着急制止时让短句赶在动作完成前，消化信息时把停顿留给看单据、犹豫或对视。遇到像朗读的配音，先改句内语序、标点或重音落点，再重配完整轮次。检查批次边界和静音裁切，保留尾音衰减与下一人的反应。

比较读法时截一段完整的小问答或发现，保留前一句尾音、反应和下一句开头。在同台词、同声线下，一次只改一项，正常速度听两份干声。选定后再据实录校准字幕、表情和道具触点，复查混音能否听清轻声尾字。具体验收见[双人片段审查](quality.md#双人片段审查)。
