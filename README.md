# 华尔街潘哥 · Brother Pan

面向 Codex 等支持 `SKILL.md` 的智能体，复用潘哥、小辣的角色、动画组件和制作经验，制作中文财经、美股、科技与商业解说视频。

这个仓库同时包含 **skill、可运行工程、动画库和检查工具**。不用每期重新画人物、重写车辆或芯片，也不把每期视频做成同一套画面换字。

## 人物与默认制作流程

![认可人物与历史画面参考](assets/references/channel-style.png)

- 账号 **华尔街潘哥**；男主持 **潘哥**，女主持 **小辣**，白色高领毛衣带红辣椒。
- 默认竖版 1080×1920、30fps；不强制时长。
- 完整人物母版与声线保持一致；三渲二、人物剧情、微缩沙盘、绘画感三维、真实素材、文献拼贴和写实拆解按内容组合，不强制全栏目同一种风格。
- 对观众讲话看镜头，两人聊天看对方，介绍物件看主体；说话者才动嘴。
- 首屏顶部居中放潘哥头像，下方只写“华尔街潘哥”，不再加顶部话题署名或副标题。主视觉人物/事件主体＋大标题保留，迅速转入动作；场景配色按地点、时间、材质、情绪和信息重点选择，品牌色主要用于标识和必要点缀。
- **字幕不显示逗号、句号、顿号等句读标点，问号保留**；小数点、百分号、负号等数值含义保留。口播稿继续用标点控制自然停顿。

只给主题即可。时长和特殊要求按需补充。开场可从动作、原件或人物进入，默认前3秒满屏，随后0.5秒渐显底牌与平台留黑。

**制作新片**　从仓库根运行 `python3 scripts/new_episode.py --topic "本期主题" --out ../episode`，按[生产流程](references/directing.md)执行。新工程不含演示台词与默认舞台，需实现当期画面。逐镜决定写进 direction.json，按配音生成时点和视觉指令，内部排练后再渲染。最终文件做[版本绑定与整屏检查](references/quality.md#整屏观感验收)。发布权限不随工程转移。

全部有效规则见 [config/rules.json](config/rules.json)。它是最新规则清单，不是历史聊天记录。

## 看这个工作流怎样讲故事

[用一笔价差试跑新工程](examples/price-gap/create.py) · [从一封写着“Ouch”的股东信写出一集](references/editorial.md) · [跑一段两人亲手拆开股票的动画](examples/stock-split/README.md) · [把观众离开的那一秒对回具体台词](references/quality.md) · [借鉴过哪些公开作品和制作方法](references/craft-sources.md)

## 安装与调用

常见安装器：

```bash
npx skills add evanpanan/Brother-Pan
```

也可以把仓库克隆到智能体的 skills 目录，目录名使用 `brother-pan-video`：

```bash
git clone git@github.com:evanpanan/Brother-Pan.git ~/.codex/skills/brother-pan-video
```

在智能体中说：

> 使用 $brother-pan-video 做一期……。先核实资料，沿用潘哥和小辣，给我成片、封面和发布文案。

不使用 skill 安装器也能直接阅读根目录 [SKILL.md](SKILL.md)。安装器、配音供应商和浏览器能力随环境变化，不是仓库自动提供的云服务。

## 先跑通一个演示

需要 Python 3.10+、Pillow（审片图）、Node.js 22.13+ 或 24+、npm、ffmpeg/ffprobe。视频引擎依赖锁定在随工程提供的 `package-lock.json`；Remotion 的使用条款独立适用。

```bash
python3 scripts/new_episode.py --out ./my-episode
npm ci --prefix ./my-episode
npm run check --prefix ./my-episode
npm run still --prefix ./my-episode
npm run render --prefix ./my-episode
```

首次 Remotion 渲染可能下载其浏览器，需要网络。上面的命令生成无声组件演示。下面的命令仅用于试听演示对白。正式选题请回到[新片工作流](references/directing.md)从空工程开工。

```bash
# 在仓库根目录运行，双人默认语音需要联网
uv run --python 3.12 --with edge-tts python scripts/prepare_voice.py --project ./my-episode
python3 scripts/audit_episode.py ./my-episode
npm run render --prefix ./my-episode
python3 scripts/verify_export.py ./my-episode/outputs/video.mp4
```

第一次使用请看[双人声音安装与试听指南](references/voice-setup.md)。潘哥使用 **云健（+5%、-2Hz）**，按完整对话轮次合成。小辣沿用 Xiaoxiao（+7%、+2Hz）。字幕分页与配音合成切点独立。

[查看早期工程的历史首帧](docs/starter-preview.png) · [验证记录](docs/validation.md)

文字、镜头和声音的衔接见[制作方法与组件](references/motion-design.md)：包含遮罩升字、关键词落定、高亮、固定数字字格、单次运镜与物件揭开转场。它们随新工程复制，按内容使用，不把每镜做成文字动效。

## 已有动画库

| 分类 | 可复用内容 |
| --- | --- |
| 人物 | 正面/侧向各八姿势图；两位主持各四种；口型坐标、当前说话人控制、整姿势单次反应与独立口型 |
| 车辆 | 金色无人车、手机、方向盘、道路、住宅/办公楼、服务图标 |
| 芯片 | 板卡、功能层展开、任务图标、计算阵列 |
| 航天 | 已有星舰片提取的火箭/助推器，位置、角度、火焰动作 |
| 机制 | 月费/首年账单、地理围栏、营运授权闸门、收入与成本流向 |
| 基础 | 可选品牌点缀、文字/面板、居中字幕、安全区、按语义切换朝向的主持人包装 |
| 画面资产 | 原创车内和实验室背景，认可的封面/品牌参考 |

```bash
python3 scripts/find_asset.py 芯片
python3 scripts/find_asset.py 正面
python3 scripts/find_asset.py 地图
```

索引见 [assets/registry.json](assets/registry.json)。先搜索并读命中组件的参数，不需要把所有源码塞进上下文。

## 每期增加一点库

1. 先搜索现有资产，选择真正适合本期的部件。
2. 新画面、新表演或新物件在本期检查通过后，把不含时效事实的部分提取到 `library/`。
3. 原创图片加入 `assets/`，登记标签、来源、用途、参数与 SHA-256；已有同哈希资源不重复存放。
4. 第三方照片/视频只在每期记录来源和使用范围；不因为网上能下载就作为自有素材重新授权。
5. 维护者按 [维护流程](references/maintenance.md) 验证、提交、同步。新鲜事实仍要重新查，不从旧片直接继承。

这是“减少重复生成、少读重复代码”的原理：脚本可以直接运行，组件通过索引按需读取，角色不必每次再生成。它能节省时间和部分 token，但研究、文案、分镜和审片依然需要投入；不承诺固定节省比例。

## 更新规则

规则更新同时修改 `config/rules.json`、必要配置/实现和对应说明，运行测试，记录改动，再提交。**原维护者已在自己的工作环境授权规则更新后同步此仓库**；其他使用者需要自己的仓库写权限与授权，不自动向此仓库推送。

```bash
python3 -m unittest discover -s tests -v
python3 scripts/check_repository.py
# 在获得维护权限和本次/持续授权的检出中使用
python3 scripts/sync_repo.py --message "Update caption rules" --push
```

同步脚本不强推、不自动解决冲突、不上传成片、缓存、环境文件或个人照片。推送失败时如实报告“本地已更新，远端未同步”，不能声称完成。

## 怎样让别人也能接近同样的质量

提供同一角色、字体、组件、依赖版本、字幕规则、示例与审查流程，是保持一致的基础。最终表现还取决于资料准确性、文案、镜头安排、配音表现和真实观看检查，**不能保证任何题目、任何模型一键产出完全相同的质量，更不承诺爆款**。

最低交付检查包括：文字不压主体、动作峰值不遮挡、倾听者闭嘴、视线正确、照片不重复、字幕同步/无句读标点、音量不过载、全片可解码、片头可抓封面、片尾有具体关注理由。审片记录必须区分抽帧、代表性播放和全片播放。

## 文件地图

```text
SKILL.md                 给智能体的短入口
config/                  最新规则和品牌参数
references/              文案/画面/制作/审查/维护，按需阅读
library/                 可复用 React/SVG/人物动画组件
assets/                  原创人物、背景、字体、索引、基础工程
scripts/                 建工程、配音、字幕、索引、检查、同步
examples/                演示及历史分镜/机制参考
tests/                   字幕数值语义、时序、资产去重和工程检查
ASSETS.md                资产来源与授权边界
CHANGELOG.md             对规则和库有影响的更新
```

## 最新补充

- [电商经营与预期动画部件](docs/commerce-objects.md)：纸箱、商店、传送带、费用闸门和预期压缩，按口播驱动。
- 行情读háng qíng；口播替换配置只影响合成音，显示稿保留原字。美股绿涨红跌，文案与图形共同核对。

- [故事场景部件](docs/story-environment.md)：室内窗景、仓库补货与配送车辆，按剧情设计动作。

- [叙事道具与事件动作](docs/narrative-props.md)：电脑选书、打包、凭证和家庭等待。

- [数据中心机房剖面](docs/data-hall.md)可抬起屋面查看机柜，也可单独调用冷却机和配电变压器。

## 办公与人才流动故事道具

新增工牌 门轴 电话接听 文件锁定 翻页 编程及问答界面 见[组件参数与实渲预览](docs/office-story-props.md) 可用于公司历史故事 按每期动作重新编排 不复用整段事实分镜
