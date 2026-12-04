# 音效库与混音

每期在分镜里安排几处值得听见的动作。可从纸张翻到手边、线索落地、盖章、敲门、金币停住和自然笑点中挑。本期没有合适的笑点就选其他动作。持续的嘴型、普通的镜头切换和字幕出现不用加提示音。片尾品牌和抖音黑区的样式保持按品牌配置。

- 道具音依据动作的接触帧安排，笑声留在包袱说完后的一小段空拍。可以短、轻、慢慢收掉。用成片原速检查两句话是否还能清楚听见。
- 先调人声，再推音效。可以从音效比附近口播的峰值轻 6–12 dB 试听，小物件音再轻一点。不同录音需按耳听和波形调整，交叠处适度压低；避免削波和掩盖尾字。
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
