# 抖音作品数据复盘

使用抖音开放平台的 `douyin-open-cli`。首轮复盘用官方 `video list` 读取账号最近作品，再对照创作者中心的同龄数据。[官方公告](https://developer.open-douyin.com/forum/synthesize/post/6b11b48ad8bbe09fad62690b)

用[官方安装指南](https://lf-aihub.douyinpic.com/obj/developer/douyin-open-cli/douyin-open-cli-installation-guide.md)部署，记录实际安装的可执行文件路径和 `--version`。先用同一个 CLI 查询 `auth status`。需要登录时使用官方扫码流程，由账号本人在抖音手机端确认。平台扫码会请求当前版本的默认权限。脚本限制的是工作流实际执行的命令，账号授予的权限范围以手机授权页为准。[平台授权说明](https://lf3-cdn-tos.draftstatic.com/obj/ies-hotsoon-draft/microapp/86028a46-aa98-44d8-96eb-7b6add11cbe9.html)

```bash
python3 scripts/douyin_review.py --count 10
python3 scripts/douyin_review.py --cli /path/to/douyin-open-cli --count 10
```

CLI 若用 `DOUYIN_OPEN_CLI_CONFIG_DIR` 登录，生成快照时沿用同一个配置目录。每次复盘记录实际使用的口径，单次读到的是作品现时快照。

脚本保存规范后的 JSON 和可阅读的复盘表到维护检出的 `.local/douyin-review/`。接口如果返回 `Cursor`，可用 `--before` 接着往前查一页。已有本地 `video list` JSON 时，用 `--input` 离线生成快照，明确标记为导入时间。授权票据由官方 CLI 管理，作品报告、账号原始返回和认证文件均留在本地。

先看接口实际返回的点赞、评论、分享和收藏。缺字段留空，0 只在接口明确给零时写入。2026-12-06 实测官方 CLI 1.0.12，近期作品返回了互动数据，播放量、完播率、留存曲线和作品涨粉需从创作者中心截图或导出补齐。按[复盘口径](quality.md#收到后台数据时)对齐统计窗口。[作品列表公开实测](https://jishuzhan.net/article/2128798319027261442)
