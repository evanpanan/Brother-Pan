# 来源与改编范围

本目录的时间函数、文字动效与相机/遮罩几何，选择性参考和改编自花叔的 [huashu-art-motion](https://github.com/alchaincyf/huashu-art-motion)，本次核对上游提交 `ca7faa69ef7fd4e811a097ed4363d04810767157`（v1.3.2）。版权声明和完整许可随附 [LICENSE.huashu](LICENSE.huashu)。

主要参考源：

- [lib/motion.js](https://github.com/alchaincyf/huashu-art-motion/blob/ca7faa69ef7fd4e811a097ed4363d04810767157/scripts/engine/lib/motion.js)：缓动、单次弹性落定、按揭开点反推开始时间。
- [lib/typo.js](https://github.com/alchaincyf/huashu-art-motion/blob/ca7faa69ef7fd4e811a097ed4363d04810767157/scripts/engine/lib/typo.js)：遮罩升字、落字、高亮、固定字格。
- [lib/camera.js](https://github.com/alchaincyf/huashu-art-motion/blob/ca7faa69ef7fd4e811a097ed4363d04810767157/scripts/engine/lib/camera.js)：对数缩放、单次镜头移动、覆盖画幅的几何。

潘哥适配：移植为无网络、无文件访问、无时钟依赖的 TypeScript/React SVG 小组件；以帧为单位；结束后精确停稳；数字以原文字符串呈现，不自动补造行情或截断单位。没有复制整个引擎、作者人物、示例视频、声音、字体或原图；这些内容不因源码 MIT 许可而获得再分发授权。借鉴方法不构成对原片流畅度的量化验收。

本目录只执行受选小组件；不安装或执行上游的联网、账号配置、人物生成和发布流程。参数、颜色与场景由潘哥每期方案决定，已有身份、声线、权限与交付规则优先。
