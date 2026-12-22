# 华尔街潘哥 · Brother Pan

让潘哥和小辣把一件财经、商业或科技新闻讲成观众能亲手核对的故事。这个仓库提供给 Codex 等智能体使用的 [Skill](SKILL.md)、人物母版、动画组件、独立制作工程和审片工具。

> 用 `$brother-pan-video` 做《美元存款赚了利息，换回人民币怎么还亏了？》的 30 秒预览。

**先找本期最值得看的发现，再选讲法。** 《Introducing GPT-6.3 Astra》可供参考空间感、声音和转场。档案、角色表演、机制演示或其他讲法都可独立成篇。已有镜头和组件不限制新设计，详见[场面设计](references/visuals.md#从本期材料出发)。

**新片和预览默认只做 16:9 横屏。** 说“这期做竖屏”即可单次切换到 9:16。只给题目也可以。写稿前先按[抖音精选内容特征](references/topic-standards.md)评题。题目薄弱时会主动说明原因并建议更好的切口。制作智能体负责查资料、写对白、设计场面、实现动画和复查导出。指定预览时长就只做预览，已认可的文案或配音可以保留。

[开始制作](references/directing.md) · [看能跑的例子](examples/price-gap/create.py) · [看验证记录](docs/validation.md) · [查素材授权](ASSETS.md) · [查看更新](CHANGELOG.md)

每期正式节目保留至少一张与讲解直接相关的高清真实照片。观众需要看清事情怎样发生时，主动找并优先剪入对应的高清现场视频，给关键动作留到结果，再用动画拆解原理。财经节目首尾显示风险提示。见[实拍选片、剪辑与复核](references/footage.md)。

## 先回答观众为什么愿意看

优先追查一件真实的反常事、某笔钱最后进了谁的账，或一个你我遇到过的两难。至少让观众学到新知识、解决一个问题或获得情绪上的共鸣。让第一句和第一幕把人带进这件事。能用一眼看懂的结果解释的事，省去让人心算的步骤。依据见[选题](references/topic-standards.md)和[对白](references/editorial.md)。

新工程的 `npm run plan` 把第一条发现、可闻接话间隔和数字密集段标在制作记录中。提醒用于定位试听，不代表平台评分。录音、画面和语速按本期需要调整。

## 先认识两位主持人

| [潘哥](assets/characters/pan-master.png) | [小辣](assets/characters/chili-master.png) |
| :---: | :---: |
| <img src="assets/characters/pan-master.png" width="225" alt="潘哥的黑色短发和左胸绣有深蓝 Pan 的浅蓝翻领衬衫"> | <img src="assets/characters/chili-master.png" width="225" alt="小辣的长棕发和红辣椒高领毛衣"> |
| 云健 · 语速 +10% · 音高 −2 Hz | 晓晓 · 语速 +11% · 音高 +2 Hz |

**人物保持连续，每期重新设计关键的一幕。** 讲汇率时，可以跟着同一笔钱走过两次兑换。讲一张传闻截图时，可以从被裁掉的表头开始，让小辣先找到统计期间，再让潘哥核对这笔钱究竟算在谁名下。

- **人物**　潘哥黑色短发，浅蓝翻领衬衫左胸绣深蓝手写体 Pan。新工程自带[头像](assets/characters/pan-avatar.png)和[桌前动作](assets/characters/pan-desk-poses.png)。从[正面](assets/characters/front-poses.png)和[侧向](assets/characters/host-poses.png)完整姿势选起。看向对方、核对物件、转向观众各有时机。发声者按录音音量开合嘴部，听者闭嘴。复杂手势需另做接触和过渡，避免拼身体或拉伸手臂。
- **场面**　按内容选择现场、原件、图解、微缩沙盘或绘画感三维。要解释遮挡、拆装或不同视角下的结构时，优先试 Blender。清晰描边、阶梯明暗和前景细节可用于三渲二，颜色随地点、光线和情绪选择。
- **节奏**　第一帧就有事发生。开场可用人物、物件或证据。让动作留下可见结果，检查前 12 秒和第一份答案。近静止达到 1 秒提醒复看。读证据和消化情绪可以停留，重复动作、换字和慢推不能代替事件进展。

- **声音和结尾**　对白与必要拟音可以独立成片。国际名曲和原创配乐均可选，核对近作、作品和录音使用依据，再[对听同一段](references/sound-effects.md)，只有零散琴音就留白。正式片先回答标题，再提示关注，最后用一句话回应本期的证物或选择。看[成片复查](references/quality.md)，中段换了字却仍用同一批图卡也要返修。

[历史画面参考](assets/references/channel-style.png) · [早期工程首帧](docs/starter-preview.png) · [如何写出两个人的分歧](references/editorial.md) · [如何选择场景和媒介](references/visuals.md)

## 选择入口

| 目标 | 从这里开始 |
| --- | --- |
| 只做选题、文案或改稿 | 看[选题标准](references/topic-standards.md)和[对白示例](references/editorial.md)，无需安装渲染环境 |
| 先验证本机能否制作 | 跑下方 8.8 秒买卖价差排练，已有完整的镜头实现 |
| 制作新片或指定时长预览 | 用 `new_episode.py --topic` 创建干净工程，按本期证据和分镜实现画面 |
| 查看已有组件 | 用不带 `--topic` 的 `new_episode.py` 生成演示，或查看[双人拆股排练](examples/stock-split/README.md) |
| 接手已有工程 | 先看本次要求、现有声轨、分镜和审片记录，保留已核准部分，按修改范围复验 |

### 安装

支持 Skills 的环境可运行 `npx skills add evanpanan/Brother-Pan`。也可把仓库克隆到智能体的 skills 目录。以 Codex 为例，首次安装时执行以下命令。

```bash
git clone https://github.com/evanpanan/Brother-Pan.git ~/.codex/skills/brother-pan-video
cd ~/.codex/skills/brother-pan-video
```

模型也可以直接读取 [SKILL.md](SKILL.md)，再读[有效规则](config/rules.json)与[品牌和工程参数](config/brand.json)。用户本次明确要求优先。换模型时沿用同一份工程和已验证文件，无需重述历史对话。

渲染需要 Python 3.10+、Node.js 22.13 至 22.x 或 24+、npm、FFmpeg 和 ffprobe。审片图需要 Pillow。在线配音示例使用 uv 和 Python 3.12。首次获取依赖、浏览器和语音需要网络。Remotion 与各项外部服务适用各自的许可和条款。

### 先跑 8.8 秒无声排练

从仓库根目录运行。示例将工程放在个人主目录下，选择新的输出目录。以下命令只在括号内切换目录。

```bash
LAB="$HOME/BrotherPan/price-gap"
(
  python3 examples/price-gap/create.py --out "$LAB" &&
  cd "$LAB" &&
  npm ci &&
  npm run render &&
  npm run scan &&
  python3 tools/proof_sheet.py outputs/video.mp4
)
```

打开 `$LAB/outputs/video.mp4`，跟着一张 100 股凭条走完买入、卖出、结算。假设每股 100.20 美元买入、99.80 美元卖出，忽略税费，差额为 40 美元。试着遮住字幕，看三个动作能否解释这个差额。

这段 [264 帧排练](examples/price-gap/Opening.tsx) 用于校准动作、揭晓和读数。查看 `$LAB/proof/` 里的逐镜图和 `$LAB/outputs/scan.json` 里的复看位置。另有 [19.3 秒拆股排练](examples/stock-split/README.md)可检查双人交接。

## 做一期新节目

以下各步由制作智能体在同一终端依次完成。用户无需逐镜编写提示词。时间码、镜头字段和真实示例见[逐镜制作指南](references/directing.md)。

### 1. 从题目建立独立工程

从仓库根目录开始。输出目录须为新目录或空目录。创建时会复制角色、字体、动画库、依赖锁文件和检查工具，留空本期台词和场景。

```bash
SKILL="$PWD"
EPISODE="$HOME/BrotherPan/usd-deposit"
python3 scripts/new_episode.py --topic "美元存款赚了利息，换回人民币怎么还亏了？" --out "$EPISODE" &&
  cd "$EPISODE" &&
  npm ci
```

需要竖屏时在上面的建片命令加 `--orientation portrait`，下次新建不带参数即恢复横屏。发布平台、时长和静态封面不决定视频方向。只有明确要求双版时才分两个目录，共用已确认的对白、声轨和动作时点，分别做机位、排版、渲染与复查。局部修订沿用原工程。

在 `script.json` 写完整对白轮次，在 `src/episode.json` 填标题、原件与来源。明确哪些是可核实的事实、哪些是算例或推演。证据缺少主体、时间范围或金额时，把能确认的边界讲清楚。配音前运行 `npm run series` 并排看近作开头、正文、收尾的实际画面，兼查起句与重复台词。对照已讲过的判断，选出换个题目就拍不成的那一幕。

### 2. 让画面跟着实际对白走

先按[配音指南](references/voice-setup.md)核对声音和授权。仅将获准的口播台词交给微软语音服务。潘哥只用云健，小辣只用晓晓。原声缓存按台词和声线参数复用。缺少授权或服务不可用时保留进度并报告，禁止改用本地语音。

```bash
uv run --python 3.12 --with edge-tts==7.3.1 python "$SKILL/scripts/prepare_voice.py" --project .
python3 tools/direct.py init
```

配音生成 `public/narration.wav`、`outputs/captions.srt`，并在 `src/episode.json` 记录逐轮声线和干声文件校验值。口播稿保留自然标点，显示字幕和 SRT 去句读，保留问号、小数点、正负号和百分号等数值含义。

填好 `direction.json` 再执行 `npm run plan`。一轮对白可拆多镜，连续动作也可跨多人对白，用 `continueShot` 沿用场景与镜头时间。每段写明谁做了什么、发生了什么变化、观众要看到哪条证据、哪一个词对应哪个动作。还要标出构图、光色、衔接、工具和关键部位的运动范围。

- `visual-direction.md` 给编导和接手的模型阅读，含逐镜台词、动作与制作指令。
- `src/beats.json` 给程序使用，起点、动作落点和结束均为全片帧。将接触、数字首次可读或揭晓对准 `hit`。有必要时让[拟音](references/sound-effects.md)也跟随这一帧。
- 如果换稿或重配，保留旧方案，按[交接步骤](references/directing.md)重建时序并重新对词。不要直接修改输入文件的指纹。

### 3. 实现画面并试拍

`src/Opening.tsx` 是整期的画面入口。制作智能体在这里实现 `Art`、`CoverArt` 和 `colors`，把已实现的场景类型登记到 `src/scene-kinds.json`。正式片在 `real-media.json` 填现场视频取舍和片源清单，可用 [FieldVideo](library/FieldVideo.tsx) 跨对白连续播片。缺少画面实现时工程会报错。先试拍开场到首个答案、最难动作和结尾，再决定是否整段渲染。

横屏按 **1920 × 1080、30 fps** 原生设计。例如，让买卖凭条穿过整个交易台，先看报价，再追到成交口，最后推近回执核对差额。全程满幅。横竖开场及双封按当期内容另画满幅场景，前景动作引出主题，圆形头像、账号名和标题用场景的自然留白，避免套用主持人和票据的组合，前 3 秒无底牌，随后用 0.5 秒渐显左下小标。缩到手机内嵌尺寸再查数字和表情。竖屏保留 **1080 × 1920、30 fps** 以及原有黑区、品牌和平台避让规则。详见[画幅与构图](references/visuals.md#布局)。

```bash
npm run check
npm run media
npm run still
npm run covers
# 以下试拍前 90 帧，按本期实际镜头调整区间
npx remotion render src/index.ts BrotherPan outputs/test.mp4 --frames=0-89
# 复看试拍片段并修正问题后再导出
npm run render
```

`outputs/` 下的 `cover.png` 是视频首帧，`portrait.png` 和 `landscape.png` 分别为独立排版的 3:4 与 4:3 发布封面。人声版为 `video.mp4`。需要音效时，按[混音指南](references/sound-effects.md)配置素材与事件，运行 `npm run mix:sound`，另出 `video-with-sound.mp4` 和 `sound_cues.json`。

### 4. 复查实际交付版本

横屏扫描从最终 MP4 额外生成 `outputs/first-frame-4x3.png`。按抖音居中截图检查标题、标识、人物和证物，确保能直接选片头作封面。正片仍为 16:9。

使用最终交付的 MP4。若已经混音，把下方 `FINAL` 改为 `outputs/video-with-sound.mp4`。有合适的旧作时，在扫描命令末尾追加 `--compare 旧片路径`。

```bash
FINAL=outputs/video.mp4
npm run scan -- --video "$FINAL"
python3 tools/proof_sheet.py "$FINAL"
# 按实际复看范围填写 visual-review.json 后再执行
npm run release -- --video "$FINAL"
```

| 检查 | 能核对什么 | 仍要看什么 |
| --- | --- | --- |
| `plan` | 口播和时序版本、动作落点、重复分镜描述、申报区域交叉 | 真实字形、漏标的道具、运动和切镜中的遮挡 |
| `scan` | 解码、帧数、字幕、竖屏留黑，以及疑似闪帧、停滞、循环和相似动作的时间码 | 对照近作整屏抽帧页 `outputs/series.png` 和 `outputs/scan.json`，留意换场景仍在重复的叙事 |
| `proof_sheet.py` | `proof/opening.png` 逐秒整屏图与 `proof/beats-*.png` 遮字幕抽帧图 | 原速看动作衔接，听重音、专名、金额与尾音 |
| `release` | 复查记录对应当前导出，核对新增内容所在镜头、发布声明和近静止候选的逐段观察 | `revise` 需返修，`limited` 需说明未验项，`recorded` 仅表示记录齐备 |

**抽帧、解码和转写不能代替全片原速听看。** 复查记录绑定当前视频指纹。修改并重新导出后，重新扫描和复看。`release` 只做本地核对，不发布视频。本地工程未必已发布。缺对照片会记录限制，抽样窗口无关平台判定。出现审核通知，按[单片复核与投稿自查](references/douyin-review.md#作品审核通知)处理。详见[整屏验收](references/quality.md#整屏观感验收)。

正式节目直给可播放 MP4、可复制的标题简介和标签，并附首帧、横竖封面、文稿、字幕、来源及适用的混音记录。每期完成后按[精选内容特征](references/topic-standards.md#推荐给用户之前)筛出三个选题，从核实过的近期热点与财经日程出发，逐题说明为什么现在讲、怎么验证、观众能用上什么，并标出首选。预览和局部改动只交本次所需的版本。默认不打包 ZIP，不代发。

## 按需要找素材与方法

回到仓库根目录查[素材索引](assets/registry.json)。通过 `--assets` 可在创建工程时选入背景、插画、参考图或短音效，通用组件源码会随工程复制。

```bash
python3 scripts/find_asset.py 芯片
python3 scripts/find_asset.py 正面
python3 scripts/find_asset.py --douyin-sound 落桌
```

| 要解决的问题 | 相关资料 |
| --- | --- |
| 选题如何落到一件具体的事 | [股东信里的 Ouch](references/editorial.md) · [公开作品的讲述方法](references/craft-sources.md) |
| 钱和权利发生了什么变化 | [账户与持仓](docs/account-objects.md) · [现金流与日常场景](docs/motion-objects.md) · [电商经营](docs/commerce-objects.md) · [双面回执](library/scenes/SubscriptionTicket.tsx) |
| 人物和物件怎样交接 | [完整人物组件](library/hosts/Host.tsx) · [接触与签字](docs/action-objects.md) · [叙事道具](docs/narrative-props.md) · [办公与工牌](docs/office-story-props.md) |
| 现场怎样建立空间感 | [故事环境](docs/story-environment.md) · [历史节点和建筑](docs/recovery-objects.md) · [机房剖面](docs/data-hall.md) |
| 怎样让观众看见原文 | [缩微胶卷阅览机](library/scenes/MicrofilmReader.tsx) 可驱动卷盘和灯窗。把可核对的日期、署名放在窗口中，长引文切到整页，标明节选与重排 |
| 技术结构怎样拆给观众看 | [芯片](library/vector/chips.tsx) · [车辆](library/vector/vehicles.tsx) · [航天](library/vector/space.tsx) |
| 文字、镜头与声音怎样衔接 | [文字和镜头动效](references/motion-design.md) · [上游来源和 MIT 许可](library/motion/NOTICE.md) · [工程与配音](references/production.md) |
| 怎样定位观众离开的那一秒 | [字幕与留存对照](references/quality.md#收到后台数据时) · [抖音作品复盘](references/douyin-review.md) |

## 维护与授权

通用原创动作、物件和组件经渲染核对后再去重、登记来源和哈希。仅在有再分发依据时收录外部素材。原始私照、账户数据、凭证、缓存和成片留在各自工程。代码、角色、字体与第三方媒体的授权范围见 [ASSETS.md](ASSETS.md)。

修改规则时同步更新配置、实现、说明、测试和[更新记录](CHANGELOG.md)。在仓库根目录检查。

```bash
python3 -m unittest discover -s tests -v
python3 scripts/check_repository.py
```

完整检查见[持续集成配置](.github/workflows/validate.yml)。组件改动还需新工程类型检查与代表性渲染。仅获授权的维护检出可按[维护流程](references/maintenance.md)运行同步脚本，核对远端提交号，禁止强推。安装本 Skill 不授予原仓库写入、配音或作品发布权限。
