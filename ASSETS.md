# 资产来源与许可信息

本仓库按维护者要求归档已经制作的原创角色、插画与动画源码，供本工作流复用。没有把原始真人照片、私人聊天/账户截图、凭证、新闻照片或完整原视频打包上传。

- `assets/characters/`：本账号绘制的人物母版、正面/侧向姿势图；由维护者提供并要求进入库。它们是位图，不谎称为SVG或完整骨骼模型。
- `library/hosts/Studio.tsx` 依赖两位主持人的主母版、桌前姿势表与黄柴卧姿原画，保持手、袖口和道具完整，提供眨眼与口型等反应。新工程会拷贝并核对相应素材。
- `assets/backgrounds/`：本账号制作的车内、实验室插画，不是真实现场照片。
- `library/vector/` 和 `library/scenes/`：已有成片提取的代码生成SVG/动画，后续可参数化扩展。
- `assets/references/`：维护者认可的品牌/封面参考，仅用于理解画风与构图，不要求每片重用该完整画面。
- `assets/fonts/head.woff`：与既有工作流一致的字库；随附上游 SIL Open Font License 文本 `assets/fonts/OFL-NotoSansSC.txt`。未修改字体或变更其许可。
- React、Remotion、Edge语音等外部项目/服务遵循各自条款，仓库不会代为重新授权。

仓库不替维护者选择或变更自有品牌和新源码的统一开源许可；对外授权范围以维护者和已有上游许可为准。能够访问代码不表示第三方商标、人物身份和网络素材均已获任意用途授权。

资产登记和SHA-256见 `assets/registry.json`。复用库资产不意味着可把它冒充真实新闻现场。

资金转移、账单到期、工厂传送带等原创对象见 [动作对象说明](docs/motion-objects.md)。真实照片由各期自行取得并署名，不随库分发。

- `assets/fonts/MaShanZheng-Regular.ttf`：Ma Shan Zheng原版完整毛笔字体，随附SIL OFL；来源与新对象说明见 [恢复路径对象](docs/recovery-objects.md)。

[双面回执](library/scenes/SubscriptionTicket.tsx)是可以翻转、盖章的原创 SVG 组件。将它放在 SVG 舞台内，传入 `title`、`amount` 和 `detail` 三行短文字，用 `reverseTitle`、`reverseAmount` 和 `reverseDetail` 设置背面。`flip` 从 0 走到 1 时翻面，`stamp` 从 0 走到 1 时盖下 `stampText`。印章落下前给金额留出读完的时间。票面以中心为原点，放大或旋转前给阴影和章边预留空间。

[商店道具](library/vector/ShopProps.tsx)是本栏目原创的两个独立 SVG 组件，依赖项目的 JSX 运行时。用外层分组分别控制衣物和物业的去向。`HangingCoat` 的 `fabric` 可改布料色，未旋转时留出 x 从 −184 到 184、y 从 −122 到 290 的空间。`PropertyKey` 的 `metal` 可改金属色，留出 x 从 −126 到 216、y 从 −90 到 80 的空间。转动时按实际外沿给金额、人名和字幕留位。钥匙仅表示场景中的物业关系。

[办公椅](library/vector/OfficeChair.tsx) 是本栏目原创的侧视 SVG 道具，适合办公、送货和资产清点。仅需 JSX 运行时。外层移动椅子时，把有符号路程同步传入 `roll` 驱动脚轮。路程用本地坐标计算，`recline` 控制 0 至 12 度的后仰。可用 `fabric`、`trim` 和 `ink` 调整颜色。地面中心为原点，预留 x 从 −212 到 212、y 从 −396 到 0 的运动空间。

## 常用音效

[音效库与混音](references/sound-effects.md)列出短笑、滑纸、卡扣、开关和揭晓音效的逐条来源与使用方法。选中后按资产 ID 复制到当期工程。


`library/motion/` 为选择性改编的文字/镜头/遮罩组件，含花叔 huashu-art-motion 的 MIT 代码适配；来源与保留的完整许可见 [NOTICE](library/motion/NOTICE.md)。未引入上游示范角色、视频、声音、字体或原图。该部分不得标成无上游来源的原创。

[分时走势折叠成日线](library/scenes/IntradayFold.tsx)是原创 React SVG 组件，依赖项目已有的 JSX 运行时。给 `points` 传入按时间严格递增的时间与价格数对，`min` 与 `max` 须覆盖整段行情。将 `until` 从 0 推进到 1，再用 `fold` 从 0 到 1 把走过的路径压成一根普通蜡烛。比较两条路径时固定纵轴和时窗。图形从左上角起算，`width` 与 `height` 外另留至少两倍 `weight` 的游标空间，价格标签、标题和字幕单独留位。原始分时须有来源，假设路径须明示模拟。已有日线数据可用 CandleReplay，不能把它当作分时来源。

[英镑筹码](assets/illustrations/sterling-token.png)由本栏目用 Blender 建模与渲染，透明画布 756 × 756。用于区分币种和展示换汇去向，数量无面额含义。用到真实历史价格时另标出处。
