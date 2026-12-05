# 音效库与混音

每期写分镜时，给值得强调的讲述节点一起写下「口播词组 → 画面动作 → 音效」。例如说到「工厂停了」时，传送带停转并落下一声短机械声。说到「差四十美元」时，金额在账单上落定，配一声轻点。人物在场景里对话或以小头像出镜时，也让音效落在主画面上的动作。本期没有合适的笑点就选其他动作。持续的嘴型、普通的镜头切换和字幕出现不用加提示音。片尾品牌和抖音黑区的样式保持按品牌配置。

- 用最终配音词组确定动作出现的时机，再按实际画面触发帧放声音。碰撞看接触帧，数字提示看首次清楚读到的画面，笑声留在包袱说完后的空拍。只把声音挂在词组开始、却比画面接触更早响时，重新对齐。
- 先调人声，再推音效。可以从音效比附近口播的峰值轻 6–12 dB 试听，小物件音再轻一点。先量素材原始峰值，再看加减增益后的实际峰值。原件已轻时按需要提响。最后用成片原速试听，检查关键音效能听见、尾字清楚、混音无削波。
- 抖音和 YouTube 双发优先用原创或逐条确认 CC0 的文件。来源保留作者、原始页面、许可、裁剪说明。能在抖音站内选择的热门音效，要看单条授权范围后决定使用平台与是否进库。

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

在建片时用 `scripts/new_episode.py --out 目标目录 --assets laugh-short paper-slide coin-tap`，按所选音效复制到工程 `public` 目录。按需要选择素材，同一个节目无需每期复用同一声笑。
