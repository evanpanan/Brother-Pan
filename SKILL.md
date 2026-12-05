---
name: brother-pan-video
description: 制作或修改华尔街潘哥与小辣的中文财经科技动画视频，混合双人表演、机制拆解和真实素材；适用于同风格选题、文案、分镜、配音、字幕、成片及动画库维护。
metadata:
  short-description: 潘哥小辣双人动画视频与可复用素材库
---

# 华尔街潘哥视频制作

先找一个观众会猜错、又有证据讲得清的细节。沿着它写出第一件发生的事、中途哪份证据改变判断、最后回到开头能看懂什么。碰到本来就清楚的实用题，直接让观众看见做法与结果。故事定下来再选组件。

## 开始时只读这些

1. [config/brand.json](config/brand.json)：人物、声音、配色、画幅和字幕参数。
2. [config/rules.json](config/rules.json)：整理后的有效规则。用户当次明确要求优先；不要从历史案例恢复已否定的偏好。
3. 用 `python3 scripts/find_asset.py 关键词` 找素材或组件，只打开命中的文件。

## 按工作阶段加载

- **选题和文案**：先用[选题与内容标准](references/topic-standards.md)检查候选题，再读 [references/editorial.md](references/editorial.md)。从原件取材。参考其中的股东信实例写开头、中段和收尾；小辣也可以先发现证据。
- **人物、布局、动画**：读 [references/visuals.md](references/visuals.md)。人物朝向按交流对象切换；双人自我介绍同框。现有位图姿势＋网格形变不是完整三维骨骼，不声称能做任意动作。
- **工程、配音、字幕**：读 [references/production.md](references/production.md)。用 `scripts/new_episode.py` 建工程。文稿保留标点；屏显字幕/SRT去句读标点，保留问号和数值语义。
- **声音设计与混音**：读 [references/sound-effects.md](references/sound-effects.md)。选能听出动作或反应的声音，抖音版查剪映音效库。先找到素材里真正响起的动作，再按帧对齐。反应声优先用对白空隙，必须同拍时让音效和短乐向人声退让。用 `npm run render:sound` 自动出混音成片和 `sound_cues.json`。
- **审查、交付**：读 [references/quality.md](references/quality.md)。做运动前中末和平台 UI 检查。按[双人片段审查](references/quality.md#双人片段审查)复看情绪转折，用 `scripts/review_turn.py` 从成片剪出带上下句的正常速度片段，记录实际听看范围。
- **观众反馈与连看**：先找维护检出的 `.local/series.md` 或用户片单选关联旧作。收到数据时读 [references/quality.md](references/quality.md) 的复盘段。经账号授权可按[抖音作品复盘](references/douyin-review.md)获取近期作品快照，后台导出用于补充留存等指标。制作下一期前看 `.local/performance.md`，再用成片字幕把掉点、关键事实和结尾定位到秒。
- **更新规则或动画库**：读 [references/maintenance.md](references/maintenance.md)。维护者有授权时同步原仓库；普通使用者不因此获得原仓库推送权限。

## 默认成片约定

前三秒提出具体的事，紧接一个能复述的发现。双人自介同框，动作可以继续。双人剧情先定两人各自想做的事和改变判断的证据，让动作、接话和表情跟上。小辣也可以亲手找到答案。结尾讲完本期。当观众会自然问到一个已经做过的故事时，用片名和具体问题接过去。连看几期应能认出两人，也能记起每一期独有的场面。

默认1080×1920、30fps。视频首帧在[抖音顶部安全区](references/visuals.md#抖音顶部安全区)下居中放潘哥头像与账号名，醒目标题和相关人物或事件紧接动作。抖音发布另出 3:4 竖封、4:3 横封，按[封面规则](references/visuals.md#抖音发布封面)分别排版。

正文上方 1580 像素用满幅背景与居中的主讲近景，下方 340 像素留黑，「华尔街潘哥」品牌牌居中压在交界。主持段可参考获认可的一分钟样片，用居中上半身近景或双人镜头。剧情段也可让潘哥和小辣进入场景边演边说，或以小头像伴随主画面短时出镜。小头像[按镜头排位置](references/visuals.md#小头像逐镜摆位)，根据主要内容和留白选位。白色描边字幕放在主画面下部约 71%，为抖音界面留出空间。对观众说话看镜头，聊天看对方，介绍物件看物件。只有当前发声者张嘴，倾听者闭嘴。人物近景按成片原尺寸验收清晰度。手势、重心和视线要接续，换姿势时有过渡，镜头切换时核对动作走向。

分镜先写观众在揭晓前看见什么、动作怎样发生，以及结果怎样接到下一句。人物、道具、数据与构图随叙述推进，关键细节用有理由的景别和色调变化带出来。先看[已获认可的动态重剪样片做法](references/visuals.md#已获认可的动态重剪样片)，再做主画面停滞检查。

每张照片在本片仅一个连续出场区间，同一完整构图不换字回放。跨片复用原创角色、矢量组件和动作代码是允许且推荐的，复用不等于重放旧分镜。

做一期默认直接交付完成配音、字幕和审片的可发布成片，样片只在用户明确要求时交付。附实际首帧封面、抖音横竖发布封面、文稿、SRT 和来源。混音成片同时附 `sound_cues.json`。紧接视频在同一条聊天回复贴出完整的发布标题、描述和话题标签。正文取消固定顶部账号人物署名与常驻底部核对小字；封面品牌和片尾关注保留。动态事实核对日期记在发布说明和来源文件；授权≠执行、邀请≠交付、个人购买≠营运许可、营收≠利润。

## 可运行入口

```bash
python3 scripts/new_episode.py --out /path/to/episode
cd /path/to/episode
npm ci
npm run check
npm run still
npm run render
```

第一次验证动作和说话能否配合，可直接跑[一拆二的双人排练](examples/stock-split/README.md)。[默认双人配音的准备方法](references/voice-setup.md)列出模型、依赖、联网条件与导入录音的方式。基础工程可先无声渲染，首次安装依赖与渲染浏览器可能需要联网。
