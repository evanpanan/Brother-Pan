# 从主题到可核验的镜头

**适用范围**　新一期默认走这条路。局部改片沿用原工程，按改动补检查。只有文稿或选题时不用装渲染环境。项目外部渲染也可使用同一份时序和验收，工具以实际使用为准。

## 起步与交接

从 skill 根目录执行，输出用新目录。首次环境见[生产指南](production.md)。无网络先做能独立完成的部分。

```bash
SKILL="$PWD"
python3 scripts/new_episode.py --topic "零佣金还亏钱？" --out ../episode
cd ../episode
npm ci
```

默认横屏。仅用户明确要求竖屏时，在创建命令加 `--orientation portrait`。仓库 `config/brand.json` 顶层是横屏参数，`portrait` 保存竖屏差异。工程 `brand.json` 仅写入选中的一套，以 `format.orientation` 和尺寸为准。勿把独立发布封面的 portrait / landscape 名称当作正片方向。先按[构图指南](visuals.md#布局)决定空间关系。

1. `script.json` 写完整对白轮次数组，例如 `[{"sceneId":"take","kind":"hook","speaker":"F","text":"零佣金，怎么还少了钱？"}]`。M 潘哥，F 小辣。每轮唯一 ID。实际题材的 kind 自行命名，分镜阶段可以先不实现。首屏默认用 hook。不得把演示的台词、舞台或配色填回来。
2. 执行 `npm run series`，先查 outputs/previous.json，若有 sheet 就打开 outputs/previous.png。拿掉片名看第一件事怎么发生、第一镜怎么切到证据、最后留下了什么画面。另查起句和相同长句。检查近作里已回答了什么，写下本期新增证据与不同走法，合入原有 brief.comparison 和 brief.signature。相同称呼只需核对，必要的栏目署名不计正文。用“原题换几个名词就能套用吗”检查整段。
3. 在 `src/episode.json` 设标题、可选一两行短版 `coverLines`、原件 `sources`（每项有 id、标题、链接或原件位置、核对日、可证明的范围）。具体事实轮在 script 标 `factual:true` 和 `sourceIds`，示例注明假设。逐段看哪句话需要观众看见真实过程，先[找现场视频并记录取舍](footage.md)，从关键动作倒排对白和切点。填 `real-media.json` 的 `videoPlan`，把素材用途写进对应镜头的 `tool` 与 `action`。终稿后按[配音指引](voice-setup.md)生成微软云健和晓晓的声轨。原声已核实且台词没改时沿用。
4. 执行以下命令。脚本为每轮留一个事件位置。每轮可拆分，多轮也能连续拍。查时间用 `src/episode.json` 的 `wordTimings`。保留 `inputs`，若改配音或原稿，先另存旧方案，重新 init，迁移未受影响的决定并重对时点。不要直接改指纹。

```bash
uv run --python 3.12 --with-requirements "$SKILL/requirements-voice.txt" python "$SKILL/scripts/prepare_voice.py" --project .
python3 tools/direct.py init
# 填完 direction.json 后
npm run plan
```

**仅做无声排练时**　跳过在线配音。写好 script 轮次后，将同一组轮次复制进 src/episode.json 的 scenes，每轮增加从0连续累计的 start、正整数 frames 以及 caps。例 `{"sceneId":"take","kind":"hook","speaker":"F","text":"怎么还少了钱？","start":0,"frames":60,"caps":[{"text":"怎么还少了钱？","startMs":100,"endMs":1900}]}`。不设 audio。执行 init 后补 silentReason，每镜用本轮局部 hit 指定实际动作帧，cue 必须出现在这一帧的字幕中。只做分镜可停在 plan。需特殊无品牌开场时首镜设 cover 为 false 并填写 openingOverride，按本期要求同步改实际渲染组件。

## 只记录能影响制作的决定

新工程的 `direction.json` 用 `audience.reward` 选一项主要收获（学到新知识、解决问题、提供情绪价值）。`brief.promise` 要写出具体内容。把首个有用的发现标在 `audience.first_beat`，填现有镜头 ID，如 `sell/1`。可以是第一次看到反常报价，最终解释留给下一张成交单。

`npm run plan` 在制作记录标出对应动作落点，供[开头试读](editorial.md#配音前剪一次)核对。按 `production.audience` 的默认值，首次发现晚于 5 秒、换人可闻间隔达到 550 毫秒、单轮达到 3 个金额或比例等数量时，提示编辑复核。间隔依据人声活动区间估算，缺时序就跳过。数量只做常见单位的文字匹配。用原声与画面判断该不该剪，保留必要的停顿和关键条件。阈值仅供定位，旧工程无需补填。

`brief` 留下实际决定。promise 写问题和证据边界，evidence 写原件位置或假设，signature 写独有的一幕与回报，look 写媒介与美术理由，comparison 写近作差别或不可得原因。只有真的比较过开头才按需记 alternative。示例可直接查[一份能跑的方案](../examples/price-gap/create.py)。

每轮下的镜头示例，假设该轮不是首屏，第一句说“机器已经收款”。下列坐标只适合这个构图。

```json
{
  "at": 0, "cue": "收款",
  "goal": "订单还没来 服务费先扣走了",
  "stage": "深夜打印店 交付架空着 机器还在工作",
  "action": "小辣伸向空架又停下 出票轮咬住纸 带走最后一格预付款",
  "result": "出纸口多出扣款单 取件格依然空着",
  "camera": "从取件格里向外看 焦点从架口移到亮起的扣款窗",
  "light": "室外冷光 压低店内亮度 只把扣款窗照暖",
  "bridge": "机器停声后听见门铃 切门口 谁来取件",
  "tool": "Blender布置前后景与滚轮 母版反应切镜 SVG独立标价",
  "boxes": {"subject":[175,155,1015,829],"label":[1095,275,1720,430]}
}
```

- 一个事件可以跨过多轮接话。紧接上段且画面连续时加 `"continueShot":true`，可省略不变的 `stage`、`camera`、`light`、`tool`，变化部分单独写。每段保留自己的意图、动作、结果、衔接、对词与避让范围。切换说话人时口型和字幕照常更新。开场标识按本段 `cover` 或 hook 判断。
- `at` 是本轮局部帧，首镜从0开始，下一镜 at 即本镜结束。cue 取实录词，跨词可拼。词重复加 `occurrence` 从1计。缺词时据实听辨，填相对本轮的 `heardMs` 和 `heardNote`，保留 cue。只有明确的无声排练可填顶层 `silentReason` 并在各镜用局部 `hit`。禁止猜百分比代替实录。
- `boxes` 标注变换后**重要可见区域的运动范围**，含放大、描边和过渡。值为整数 [左,上,右,下]，可再加本轮可见起止帧（不含尾帧）给错时复用的区域。subject 必填，其他如 face、hand、label、price 按场面拆开，不重叠标注整幅人物和其中的眼睛。背景、承托文字的纸、确实需要接触的机械零件可合成一组。与字相冲时先移开，再错时或拆镜。
- 所有重要框至少相隔12像素，具体区域见[构图指南](visuals.md#布局)。hook 自动放头像账号和标题，需另标 `title` 并为最长行留足字高。例如横屏标识中心 `cover_header.center_x` 设为 530，旁排 `{"title":[660,80,1560,250],"subject":[320,340,1340,680]}`。同列排时按 `title_gap` 留白，横屏首帧标题与标识保留在居中 4:3 内。切入正文时可设 `cover:false`。盒子只能校验申报范围，遗漏、真实字形、手部出框靠合成核对。
- 确有接触声时在该镜加 [sound](sound-effects.md)，交给混音脚本自动对准 hit，勿重复手抄时间。
- `npm run plan` 将对白、场面、画法、动作、交接合成 `visual-direction.md`，同时输出 `src/beats.json`，**start、hit、end 均为全片帧**。从 hit 倒推蓄力，让碰到、真正可读或揭开对准它，随后有结果和收势。长镜提醒只用来复看。若镜头的 action、result、camera 全部重样，先合并同一动作或重设计。

## 试拍、正式渲染和复查

工程内 `src/Opening.tsx` 是本期美术入口，须实际实现 Art、CoverArt 和 colors。按实际完成的场景在 `src/scene-kinds.json` 列出 kind 字符串数组，正式渲染前检查。新片没有默认图卡或主持台可回退。Art 接收 `frame, takeFrame, beat, voicing, acting`。`frame` 是全片时间，`takeFrame` 是本镜经过的帧数，续镜时沿用最初的起点。连续动作由 `takeFrame` 驱动，碰到第几帧仍看全片 `beat.hit`。用 beat.id 路由，给 Host 传入 {...acting} 驱动口型，按工程 format 的原生宽高绘制 SVG，背景满幅。片头标题、品牌、字幕、声轨由 Film 合成。CoverArt 分别按横封 1440×1080、竖封 1080×1440 画满幅场景。`src/episode.json` 中可选 `"coverLayouts":{"landscape":{"brandX":267,"nameY":254,"title":[434,82,1252,356]}}`，分别指定标识中心、账号基线和标题框。竖封单独用 `portrait` 设置。未指定时按居中排布。要用 Blender，按 [场景选择](visuals.md)出画面序列或无字底片，按同一帧号合成，勿用墙钟。自行换渲染器时保留可交换的时序和检查记录。

```bash
npm run check
npm run media
npm run still
npm run covers
# 按实际镜头替换帧段，内部试拍首个答案、难镜和结尾
npx remotion render src/index.ts BrotherPan outputs/test.mp4 --frames=0-89
npm run render
# 需要混音可用 npm run mix:sound，下面命令均指向最终实际文件
npm run scan -- --video outputs/video.mp4
python3 tools/proof_sheet.py outputs/video.mp4
# 按实际观察填 visual-review.json
npm run release -- --video outputs/video.mp4
```

扫描可追加一个或多个 `--compare 旧片路径`。review 记录的写法见[整屏验收](quality.md#整屏观感验收)。proof_sheet 需 Pillow。release 只在本地核对，不发布。中途换模型时，读当期要求、direction.json、生成的分镜、outputs/scan.json 与 visual-review.json。从最后已验证的文件接手。缺文件从对应步骤恢复，不重置已确认的上游工作。

**离线练习**　在 skill 根执行 `python3 examples/price-gap/create.py --out ../rehearsal`，切到新目录，使用已备好的依赖和渲染浏览器，从 npm run check 开始。该例默认横屏，加 `--orientation portrait` 可验证旧版构图。两版用整数美分演算，仅作无声校准，不是节目交付。
