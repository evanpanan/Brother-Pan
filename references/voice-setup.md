# 第一次让潘哥和小辣开口

示例用 Python 3.12、uv、FFmpeg。从仓库根目录运行。正式片、预览和返修只用微软 Edge 在线合成，潘哥用云健（+10%、-2Hz），小辣用晓晓（+11%、+2Hz）。开工时核对声线和配音方式是否可用。在线服务会接收需要生成的台词，按已有授权的服务、材料和用途范围处理。同一文本、声线和参数的已有合成可复用。

## 生成与复核

```bash
python3 scripts/new_episode.py --out ./my-episode
uv run --python 3.12 --with edge-tts==7.3.1 python scripts/prepare_voice.py --project ./my-episode
python3 scripts/audit_episode.py ./my-episode
```

产物是工程里的 `public/narration.wav`、`outputs/captions.srt` 和 `src/episode.json`。Edge 词时间码用来对齐字幕，人物开口区间 `voicedMs` 从波形计算，单位是本镜开头起的毫秒。

### 声线不可替换

潘哥固定为 `zh-CN-YunjianNeural`，小辣固定为 `zh-CN-XiaoxiaoNeural`。同名的本地模型、系统朗读、克隆声音和其他供应商均不能替代。制作入口不接受任意 `audioFile` 覆盖。保护旧工程的原始文件，旧录音缺可核对的来源时按已授权的微软原声重建。

开工先检查两位角色和授权。缺授权就说明需要向哪个服务提交什么内容。服务失败时保留已完成的轮次，仅重试同声线缺失部分。等待时可继续画面、文案和配乐。不得将临时替代音轨混入样片或正片。

每轮的 `voiceProvider`、`voiceId` 和整条 `narrationSha256` 由合成脚本写入，覆盖干声、换角色和缺记录均须先复核。重配音后要根据实录重新生成字幕、口型和镜头时点，重混音乐及音效，复查最终导出。

## 把停顿交给表演

`script.json` 的每行是一个轮次。原句中的逗号、问号给合成器决定语气。剪辑时先连听提问、反应和回答，再改具体接点。`gapAfterMs` 表示希望上一轮可闻尾音之后至少留多少毫秒。下一轮本身的起音也影响实际听感。新工程按 `voices.dialogue` 区分同人续讲、换人接话、问句交接。普通合成轮保留最后一个词、屏显字幕和可闻尾音三者中最晚的时刻，再留衰减余量。仅收短多余尾静音。手工时间码、最后一轮及旧版配置保持原长或按需补足。实听后用单轮 rate 或 gapAfterMs 保留必要的消化时间。

若小辣正在消化一个意外的数字，可以在潘哥说完的那一轮加 `"gapAfterMs": 900`。如果两人在抢答，同一处可适当收紧。数值是表演选择，试听时以这段对话为准。

两位主持均可用 `ttsText` 调整专名读法，显示仍用 `text`。例如在发音稿写“克劳德”，屏幕可保留“Claude”。自动时间码是初剪依据，专名、急问和长停顿应连同声音复查。需要精准指定屏显时，使用本轮相对时间的 `captionCues`。以下时间仅用于说明字段，实际取值以本期录音为准。

```json
{
  "sceneId": "chili-reaction",
  "kind": "duo",
  "speaker": "F",
  "text": "股数翻倍。那我的钱呢？",
  "gapAfterMs": 760,
  "captionCues": [
    {"text": "股数翻倍", "startMs": 80, "endMs": 900},
    {"text": "那我的钱呢？", "startMs": 1160, "endMs": 2300}
  ]
}
```
