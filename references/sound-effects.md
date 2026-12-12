# 音效库与混音

每期写分镜时，给值得强调的讲述节点一起写下「口播词组 → 画面动作 → 音效」。传送带停下用电机减速和短机械余音，收据盖章让纸面和桌面的触感听得出来。人物在场景里对话或以小头像出镜时，也让音效落在主画面上的动作。普通切镜和字幕出现留白，有明确反应的镜头再选合适的声音。

- 用最终配音词组确定动作出现的时机，再按实际画面触发帧放声音。碰撞看接触帧，数字提示看首次清楚读到的画面，角色发声的起落跟当时的表情和口型核对。只把声音挂在词组开始、却比画面接触更早响时，重新对齐。
- 用干净对白做人声主轨。铺垫、短反应和尾音优先放在语句之间，避免踩住关键词、换气和句尾。碰撞、落章等必要接触声遵守画面帧，同拍时只压音效和音乐。声音和人声竞争时先减背景，优先省去可有可无的一声。原速对照干声和混音检查尾字、关键词及转场，还要检查混音无削波。
- 抖音和 YouTube 双发优先用原创或逐条确认 CC0 的文件。来源保留作者、原始页面、许可、裁剪说明。能在抖音站内选择的热门音效，要看单条授权范围后决定使用平台与是否进库。

## 段落节奏与声音交接

先按对白与动作排出铺垫、接触、揭晓、反应和收束，再决定声音。借鉴花叔方法时保留有意的轻重和停顿，不照搬示范片的固定 BPM、每个字配一个音或合成提示音。现有拟音选材、人声声线、授权和混音流程继续沿用。

- 画面启动、第一次看清、落定或接触可能是不同帧。文字强调声对真正的强调落点；实物拟音继续以接触帧扣除源素材主声偏移，不对遮罩或转场开始机械加“嗖”。
- 环境声、动作余音可按真实空间跨镜延续；下一空间的环境也可在切镜前自然进入。跨镜声音应帮助预期和因果，不能把另一个事件提前播成已经发生。实现时在全片时间轴安排事件，不在每镜起点重置。
- 密集解释后留给人物反应或证据消化的一拍，不用连续提示音填满。文字、镜头、音乐和拟音不同时抢不同焦点；普通文字与切镜可以无声。
- 做明确的音乐卡点段时可选 BPM 网格辅助排镜，但最终口播、可读时间和动作接点优先，不硬切尾音或拉伸人声凑拍。无音乐版本仍靠动作和接话形成节奏。

继续用已有 `picture_events.json`、`sound_cues.json` 和混音器，不增加未经授权的配音或音乐服务。原速听感未验证时如实记录；波形和卡点表不证明“流畅”已经听验通过。

## 用声音带过一段故事

先写这段要让观众有什么感觉，再选出值得强调的一两处转折。以夜盘抢价为例，可以用轻微街声或室内底声交代空间，翻手机时用衣料和手指滑动，买入和卖出让现金的方向与声像呼应。结尾先收窄环境声，让小辣一句话留在前面，再让印章的接触、桌面的短回响和收据的纸声各落在对应画面。相邻场景有同一个动作时，可以让环境声或动作余音延续过切镜。一段连续动作通常由同一材质或同一空间声场串起来。

揭晓前的声音可先进入来铺垫，实体接触声对齐接触帧，余音留到动作收势。按需要加入轻微环境或配乐，密集人声和笑点留出空间。完整混好后按正常听感比较前后段。听出场景、材质和重点，再核对落点、峰值与人声清晰度。

拆参考作品时先把声音按叙述用途分开听：提示观众看哪里、让一个动作听起来成立、给转折留空。搭配前后截取相同口播窗口，在相近播放响度下与自家成片比较。参考片只有混合音轨时，用波形量整体响度与起伏即可；音效来源、独立响度和使用工具必须另有证据。

## 角色轻笑与画外笑声

先判断这个人为什么笑。松一口气或有点不好意思时，可以让台词轻下来，留一拍给表情和对方回应。需要让角色真的笑出声时，找与角色声线、情绪和录音距离一致的单人素材，连着前一句和下一次反应正常速度试听。笑声起落跟表情、口型和呼吸对齐，给上一句留出尾音。听成另外一个人、用力过头或破坏停顿时，保留原对白和人物反应。

情景剧观众笑只用于明确需要画外喜剧效果的镜头。后配的角色短笑在音效清单与卡点表标明来源和归属，合成对白按配音来源记录。

## 裁切与混音复查

先试听完整素材并看波形，找到起势、主要摩擦或触点、余音。`source_start` 记录截取起点，`duration` 要保住能让观众辨认动作的那一段。素材的响声如果从入点之后才开始，把这段偏移计入同步。用实际接触声对画面接触帧，用滑动声对移动过程。合成后再听一次截取片段的音量和动作是否完整。需要连续表现起势、触点和收尾时，可把有用的层次预先做成一条短拟音。普通动作留白，主要转折才能听出分量。

反馈音效太轻或没感觉时，依次量整片响度和真峰值，查实际截取的素材，再对照干声和混音检查同一窗口的人声遮蔽。对白停顿里仍听不见的动作，先确认裁切有没有留到主声。动作声与口播撞在一起时，先调整可移动的铺垫和尾巴，固定接触声继续卡动作，降低同拍效果轨。素材本身缺了需要的质感或反应，再从音效库找替代。

需要区分整体音量与选材、裁切时，输出同一短段做三版对照。A 是原混音，B 只调整整体增益，C 与 B 匹配整体响度并优先用同一素材修正裁切。画面和干对白在三版里使用同一来源和时间轴。若仍需换素材，另取同响度短段单独比，避免一次动多个因素。手机正常速度回听动作和对白，记录实际测量和听验范围。

《美股夜盘》的手机特写在成片 00:41.50。旧版只截素材前 0.30 秒，错过约 0.35–0.50 秒的落桌声。用同一素材修正取段后，手机声在同响度对照中峰值提高约 28 dB。这个数值记录本次故障，其他镜头按素材和附近对白试听决定。

## 自动卡点与混音

本机的 `audio_manifest.json` 每项含素材 `id`、相对清单的 `path`、`type`（`sfx` 或 `short_music`）、完整素材秒数 `duration` 和适用场景 `scenes`。先按动作选材，再在同类素材中把当前偏好的放前面。要明确用某个素材，用事件的 `asset` 指定。保留授权、来源以及可选的 `source_start`（从素材的哪一秒开始）和 `gain_db`。从[仓内素材清单](../config/audio_manifest.json)选择资源时，`new_episode.py --assets` 会将所选文件及相对路径写进本期清单。本期短音乐和其他有使用依据的素材可以追加到本期清单。

新片在 direction.json 的具体镜头内可直接加 `"sound":{"scene":"highlight","label":"印章碰纸"}`，执行 `npm run plan` 后，混音按该镜的全片 hit 帧触发。重新对词会同时重排音效。避免重复标记同一声响。没有值得突出的动作就省略 sound。

每条事件写适用情形 `scene` 和便于核对的 `label`。在最终 `src/episode.json` 可用三种标记。

| 标记 | 落点 | 例子 |
| --- | --- | --- |
| `visual.actions[].sound` | 此镜头内相对帧 `frame`。动画也读同一帧，参考基础工程的 `chip-open` | `{"id":"stamp-contact","frame":27,"sound":{"scene":"highlight","label":"印章碰纸"}}` |
| `cutSound` | 当前镜头的首帧 | `{"scene":"transition","label":"从城市切到手机特写"}` |
| `captionSounds[]` | 标记词组所在字幕在此镜首次显示的帧，词组须唯一命中 | `{"match":"价差","scene":"highlight","label":"价差数字与这张字幕一起出现"}` |

优先给实体动作、关键数字或情绪转折标记。只有字幕显示本身就是揭晓时才用字幕落点。短音乐可在 `cutSound` 或动作的 `sound` 中设 `type: "short_music"`、`scene: "hook_music"` 和 `endFrame`，在此镜的结束帧前裁掉。其他段落也可明确选择不同的短音乐场景。遇到冲突默认先保留动作，再看切镜和带标记的字幕。可用 `priority` 指定必须突出的拍点。短音效不叠放且每条最长 1.5 秒，短音乐按片段范围裁切并淡入淡出，各自同类不重叠。混音器通过干声自动压低同拍音效和音乐，峰值保护优先降低效果轨。关键动作可用素材或事件增益微调。

以下用组件演示验证混音。正式制作在建工程时同时给 --topic 和 --assets，等本期画面与配音完成再混音。

```bash
python3 scripts/new_episode.py --out /path/to/episode --assets mechanical-button
cd /path/to/episode
npm ci
npm run render:sound
```

成片去 `outputs/video-with-sound.mp4` 试听，在 `outputs/sound_cues.json` 核对秒数、帧、镜头 ID、事件来源与素材。查看 `skipped` 里的冲突或缺素材项。已有纯人声导出时，`npm run mix:sound` 只重混音轨，画面流直接复制。片段删改或配音重录而引起的分镜顺序变更后，重跑并复核。

旧片或使用其他动画引擎时，可以从成片对应的动作帧、切镜与明确的字幕触发生成 `picture_events.json`，形如 `{"duration":60,"events":[{"time":41.5,"source":"cut","scene":"transition","label":"切到手机特写"}]}`。这里的 `time`、`duration` 和可选的音乐 `end` 均以秒为单位。用同一套排程和混音：

```bash
python3 scripts/sound_cues.py --manifest audio_manifest.json --events picture_events.json --out sound_cues.json
python3 scripts/mix_sound_cues.py --video picture.mp4 --manifest audio_manifest.json --cues sound_cues.json --out final.mp4
```

如果旧片音轨已经混过，把独立人声通过 `--voice narration.wav` 交给混音器，以免旧音效被叠加。音频清单和卡点都在本地处理。

## 按动作选材

参考 [Vibe Motion 的公开 sound 工作流](https://github.com/vibe-motion/sound/tree/5cedc7e0fd0f2021221198184c778c50d5228fdd)。先写声音的来源、动作、材质和大致时长，再用英文词组搜索，例如 `gentle paper slide`、`short wooden latch`。候选先按材质、动作和长度筛，下载量和评分人数用来判断值得先试听哪条。标题、描述或统计读数只用于筛选，实际声音及落点用试听和波形复核。

从 Freesound 的单条详情页选中素材后，可下载该页的高质量 MP3 预览，并同时保存音效来源与许可证记录。

```bash
python3 scripts/fetch_freesound.py https://freesound.org/people/brokenmachinery/sounds/730078/ --out /path/to/episode/sfx
```

下载器核对页面明示的 CC0，只获取与该音效 ID 对应的 Freesound 公共预览。保留文件旁的 JSON 并记录裁切、增益或声像调整。正式混音可按画面把滑动、接触、余音分开，移动中用擦声，停稳用短触点，重点揭晓才用更有分量的声音。抽象数值如果没有可听见的动作，可以留白。

## 抖音版在剪映选音效

在剪映专业版打开音频栏的「音效库」。优先从转场、网感口播、震惊、笑声等分类按剧情找，再查热门和具体拟音名。用[抖音与剪映音效索引](../config/douyin_sound_catalog.json)找分类、关键词和已核对的候选，避免按热门顺序把整片铺满。角色短笑先对照上面的表演要求，风切跟随镜头推移，实物接触声留给画面真正接触的一帧。作品声效优先选可解释的材质和反应，纸、木、钱和手机各有自己的声音。

```bash
python3 scripts/find_asset.py --douyin-sound 转场
python3 scripts/find_asset.py --douyin-sound 盖章
```

只限剪映或抖音的声音在剪映内用于对应作品，随作品导出或在抖音使用。记录素材显示名、作者、平台标注以及成片在第几帧使用。双发时给同一画面触点选许可明确的本地替代素材。平台索引记录入口和条目，无须把厂商的声音原文件搬进仓库。[剪映素材使用许可](https://sf1-cdn-tos.douyinstatic.com/obj/ies-hotsoon-draft/vco/f72e9cd9-cc19-4db7-ba74-0794833ce854.html)

## 可从这里选

- **Freesound** 可按 CC0 查找短笑、反应、纸张、日常拟音。按单条详情核对许可。本仓首个短笑由 mglennsound 的小群笑声截短、稍加速并淡入淡出。 [小群体短笑原件](https://freesound.org/people/mglennsound/sounds/678669/)
- **Kenney Impact Sounds** 是 130 个 CC0 碰撞与拟音，适合钱币、桌面、按钮以及小物件落点。 [Kenney 音效包](https://kenney.nl/assets/impact-sounds)
- **YouTube Audio Library** 可为只在 YouTube 使用的作品补充音效，按单条许可核对。 [YouTube 官方说明](https://support.google.com/youtube/answer/3376882)

## 仓库内的音效

| 素材 | 用法 | 授权与处理 |
| --- | --- | --- |
| [laugh-short.wav](../assets/sounds/laugh-short.wav) | 给明确需要画外观众笑的段落 | mglennsound，CC0，来自上方 Freesound 作品，裁剪、加速、淡入淡出及调整峰值 |
| [paper-slide.wav](../assets/sounds/paper-slide.wav) | 文件掠过或落到桌面 | 原创程序拟音，CC0 |
| [coin-tap.wav](../assets/sounds/coin-tap.wav) | 钱币落点或资金到账 | 原创程序拟音，CC0 |
| [paper-glide.wav](../assets/sounds/paper-glide.wav) | 纸卡滑入与轻摩擦 | brokenmachinery，CC0，从高质量预览取 0.00–0.34 秒，转单声道并淡出。 [原件](https://freesound.org/people/brokenmachinery/sounds/730078/) |
| [wood-latch.wav](../assets/sounds/wood-latch.wav) | 实体卡扣、道具停稳的落点 | xkeril，CC0，取 0.13–0.37 秒并做短淡化。 [原件](https://freesound.org/people/xkeril/sounds/815492/) |
| [mechanical-button.wav](../assets/sounds/mechanical-button.wav) | 状态切换时的短开关声 | Moulaythami，CC0，取开头 0.16 秒并做短淡化。 [原件](https://freesound.org/people/Moulaythami/sounds/842437/) |
| [impact-sweep.wav](../assets/sounds/impact-sweep.wav) | 重点信息揭晓时的短扫声与冲击 | doudar41，CC0，取 0.42–0.69 秒，带通修整并淡化。 [原件](https://freesound.org/people/doudar41/sounds/728520/) |

在建片时用 `scripts/new_episode.py --out 目标目录 --assets paper-slide coin-tap`，按所选音效复制到工程 `public` 目录。需要画外观众笑时另选 `laugh-short`。
