# 音效库与混音

每期写分镜时，给值得强调的讲述节点一起写下「口播词组 → 画面动作 → 音效」。例如说到「工厂停了」时，传送带停转并落下一声短机械声。说到「差四十美元」时，金额在账单上落定，配一声轻点。人物在场景里对话或以小头像出镜时，也让音效落在主画面上的动作。本期没有合适的笑点就选其他动作。持续的嘴型、普通的镜头切换和字幕出现不用加提示音。片尾品牌和抖音黑区的样式保持按品牌配置。

- 用最终配音词组确定动作出现的时机，再按实际画面触发帧放声音。碰撞看接触帧，数字提示看首次清楚读到的画面，笑声留在包袱说完后的空拍。只把声音挂在词组开始、却比画面接触更早响时，重新对齐。
- 先调人声，再推音效。可以从音效比附近口播的峰值轻 6–12 dB 试听，小物件音再轻一点。先量素材原始峰值，再看加减增益后的实际峰值。原件已轻时按需要提响。最后用成片原速试听，检查关键音效能听见、尾字清楚、混音无削波。
- 抖音和 YouTube 双发优先用原创或逐条确认 CC0 的文件。来源保留作者、原始页面、许可、裁剪说明。能在抖音站内选择的热门音效，要看单条授权范围后决定使用平台与是否进库。

## 用声音带过一段故事

先写这段要让观众有什么感觉，再选出值得强调的一两处转折。以夜盘抢价为例，可以用轻微街声或室内底声交代空间，翻手机时用衣料和手指滑动，买入和卖出让现金的方向与声像呼应。结尾先收窄环境声，让小辣一句话留在前面，再让印章的接触、桌面的短回响和收据的纸声各落在对应画面。相邻场景有同一个动作时，可以让环境声或动作余音延续过切镜。一段连续动作通常由同一材质或同一空间声场串起来。

揭晓前的声音可先进入来铺垫，实体接触声对齐接触帧，余音留到动作收势。按需要加入轻微环境或配乐，密集人声和笑点留出空间。完整混好后按正常听感比较前后段。听出场景、材质和重点，再核对落点、峰值与人声清晰度。

## 自动卡点与混音

本机的 `audio_manifest.json` 每项含素材 `id`、相对清单的 `path`、`type`（`sfx` 或 `short_music`）、完整素材秒数 `duration` 和适用场景 `scenes`。先按动作选材，再在同类素材中把当前偏好的放前面。要明确用某个素材，用事件的 `asset` 指定。保留授权、来源以及可选的 `source_start`（从素材的哪一秒开始）和 `gain_db`。从[仓内素材清单](../config/audio_manifest.json)选择资源时，`new_episode.py --assets` 会将所选文件及相对路径写进本期清单。本期短音乐和其他有使用依据的素材可以追加到本期清单。

每条事件写适用情形 `scene` 和便于核对的 `label`。在最终 `src/episode.json` 可用三种标记。

| 标记 | 落点 | 例子 |
| --- | --- | --- |
| `visual.actions[].sound` | 此镜头内相对帧 `frame`。动画也读同一帧，参考基础工程的 `chip-open` | `{"id":"stamp-contact","frame":27,"sound":{"scene":"highlight","label":"印章碰纸"}}` |
| `cutSound` | 当前镜头的首帧 | `{"scene":"transition","label":"从城市切到手机特写"}` |
| `captionSounds[]` | 标记词组所在字幕在此镜首次显示的帧，词组须唯一命中 | `{"match":"价差","scene":"highlight","label":"价差数字与这张字幕一起出现"}` |

优先给实体动作、关键数字或情绪转折标记。铺垫、接触与余音可分别编排，也可在一个短素材里完成。只有字幕显示本身就是揭晓时才用字幕落点。短音乐可在 `cutSound` 或动作的 `sound` 中设 `type: "short_music"`、`scene: "hook_music"` 和 `endFrame`，在此镜的结束帧前裁掉。其他段落也可明确选择不同的短音乐场景。遇到冲突默认先保留动作，再看切镜和带标记的字幕。可用 `priority` 指定必须突出的拍点。短音效不叠放且每条最长 1.5 秒，短音乐按片段范围裁切并淡入淡出，各自同类不重叠。音乐在人声下自动压低，关键动作可用素材或事件增益微调。

新工程先选音效、定画面与人声，然后运行：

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

## 可从这里选

- **Freesound** 可按 CC0 查找短笑、反应、纸张、日常拟音。按单条详情核对许可。本仓首个短笑由 mglennsound 的小群笑声截短、稍加速并淡入淡出。 [小群体短笑原件](https://freesound.org/people/mglennsound/sounds/678669/)
- **Kenney Impact Sounds** 是 130 个 CC0 碰撞与拟音，适合钱币、桌面、按钮以及小物件落点。 [Kenney 音效包](https://kenney.nl/assets/impact-sounds)
- **YouTube Audio Library** 可为只在 YouTube 使用的作品补充音效，按单条许可核对。 [YouTube 官方说明](https://support.google.com/youtube/answer/3376882)

## 仓库内的音效

| 素材 | 用法 | 授权与处理 |
| --- | --- | --- |
| [laugh-short.wav](../assets/sounds/laugh-short.wav) | 一小声观众笑，留给包袱后的停顿 | mglennsound，CC0，来自上方 Freesound 作品，裁剪、加速、淡入淡出及调整峰值 |
| [paper-slide.wav](../assets/sounds/paper-slide.wav) | 文件掠过或落到桌面 | 原创程序拟音，CC0 |
| [coin-tap.wav](../assets/sounds/coin-tap.wav) | 钱币落点或资金到账 | 原创程序拟音，CC0 |
| [paper-glide.wav](../assets/sounds/paper-glide.wav) | 纸卡滑入与轻摩擦 | brokenmachinery，CC0，从高质量预览取 0.00–0.34 秒，转单声道并淡出。 [原件](https://freesound.org/people/brokenmachinery/sounds/730078/) |
| [wood-latch.wav](../assets/sounds/wood-latch.wav) | 实体卡扣、道具停稳的落点 | xkeril，CC0，取 0.13–0.37 秒并做短淡化。 [原件](https://freesound.org/people/xkeril/sounds/815492/) |
| [mechanical-button.wav](../assets/sounds/mechanical-button.wav) | 状态切换时的短开关声 | Moulaythami，CC0，取开头 0.16 秒并做短淡化。 [原件](https://freesound.org/people/Moulaythami/sounds/842437/) |
| [impact-sweep.wav](../assets/sounds/impact-sweep.wav) | 重点信息揭晓时的短扫声与冲击 | doudar41，CC0，取 0.42–0.69 秒，带通修整并淡化。 [原件](https://freesound.org/people/doudar41/sounds/728520/) |

在建片时用 `scripts/new_episode.py --out 目标目录 --assets laugh-short paper-slide coin-tap`，按所选音效复制到工程 `public` 目录。按需要选择素材，同一个节目无需每期复用同一声笑。
