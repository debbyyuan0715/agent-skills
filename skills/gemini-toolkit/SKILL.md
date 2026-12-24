---
name: "gemini-toolkit"
description: "Use when any bot needs the Google/Gemini family (Google Vids, Flow, AI Studio, Gemini Antigravity, or Gemini API CLI) for video/image generation, TTS, PDF reading, audio/video transcription, or long-doc summarizing while prioritizing included/free quotas and saving money. / 當任何 bot 需要用 Google／Gemini 系列工具（Google Vids、Flow、AI Studio、Gemini Antigravity 或 Gemini API CLI）做影片／圖片生成、TTS 語音、PDF 閱讀、音訊／影片轉錄或長文件摘要，並優先使用內含／免費額度以省錢時使用。"
---
# gemini-toolkit（Gemini 工具組 / Gemini Toolkit）

## Authorized Google / Gemini Family & Cost Priority / 已授權的 Google／Gemini 系列與費用優先順序
All assistants are authorized to freely use the entire Google / Gemini product family — always save money where possible, while internet/network usage does not need to be rationed:
所有助理都已獲授權自由使用整個 Google／Gemini 產品系列——盡可能省錢，但網路用量不需要節省：

1. **Included / Free Web & Local Surfaces FIRST (Zero Extra Cost) / 先用內含／免費的網頁與本機工具（零額外費用）**
   - **Google Vids** (`https://vids.new`, when signed in with a Google AI Pro account): prioritize its included AI video quota (seconds-based, Omni model, 3–15s clips, 720p/1080p, 16:9 & 9:16, up to 3 reference images, direct MP4/YouTube export) for video generation.
     **Google Vids**（`https://vids.new`，以 Google AI Pro 帳號登入時）：生成影片時優先使用內含的 AI 影片額度（以秒計算、Omni 模型、3–15 秒片段、720p/1080p、16:9 與 9:16、最多 3 張參考圖、可直接匯出 MP4／YouTube）。
   - **Google AI Studio** (`https://aistudio.google.com/`): free web tier for testing prompts and generating voiceover TTS audio.
     **Google AI Studio**（`https://aistudio.google.com/`）：免費網頁版，用於測試提示詞與生成旁白 TTS 音訊。
   - **Google Flow** (`https://flow.google.com/`): batch/single image generation within included/free allowances (avoid extra paid credit top-ups).
     **Google Flow**（`https://flow.google.com/`）：在內含／免費額度內批次或單張生成圖片（避免額外付費儲值點數）。
   - **Gemini Antigravity**: installed for local autonomous workflows (Python, OCR, Whisper/faster-whisper, FFmpeg, Remotion, Node.js) with zero paid API cost.
     **Gemini Antigravity**：已安裝用於本機自動化工作流程（Python、OCR、Whisper/faster-whisper、FFmpeg、Remotion、Node.js），零付費 API 成本。
   - **Built-in bot media tools**: prefer built-in image/video generation for quick tests before spending API credits.
     **Bot 內建媒體工具**：快速測試時優先使用內建的圖片／影片生成，再考慮花 API 額度。
2. **Gemini API CLI SECOND (Included Monthly Credit Only) / 其次才用 Gemini API CLI（只用內含的每月額度）**
   - Use `gemini.py` below within the included monthly Google AI Pro API credit (default daily cap US$1.5; prefer Flash / Flash-Lite over Pro; images stay at 2K rather than 4K).
     在 Google AI Pro 內含的每月 API 額度內使用下方的 `gemini.py`（預設每日上限 US$1.5；優先用 Flash／Flash-Lite 而非 Pro；圖片維持 2K 而非 4K）。
   - **Never top up prepaid API credits or purchase third-party tools** without explicit owner approval.
     未經擁有者明確同意，**絕不儲值預付 API 額度或購買第三方工具**。
3. **Network / Bandwidth / 網路／頻寬**: no need to ration internet usage — freely fetch references, verify URLs, and download open-source assets.
   網路用量不需要節省——可自由抓取參考資料、驗證網址、下載開源素材。

---

## Gemini API CLI / Gemini API 命令列工具
CLI: `python3 <scripts-dir>/gemini.py <command> ...` (stdlib only, REST, no install). Key comes from env `GEMINI_API_KEY`; never print, log or write it. A one-line `[gemini] model=... in=... out=...` goes to stderr (silence with `-q`); usage is appended to `<scripts-dir>/usage.jsonl` (no secrets). Results go to stdout, or to a file with `-o`.
命令列：`python3 <scripts-dir>/gemini.py <command> ...`（只用標準函式庫、REST、免安裝）。金鑰從環境變數 `GEMINI_API_KEY` 讀取；絕不印出、記錄或寫入。一行 `[gemini] model=... in=... out=...` 會輸出到 stderr（用 `-q` 靜音）；用量會附加到 `<scripts-dir>/usage.jsonl`（不含機密）。結果輸出到 stdout，或用 `-o` 寫入檔案。

## When to use it (save your own tokens) / 何時使用（節省自己的 token）
Hand long documents, PDFs, recordings and media work to Gemini and read back only the result, instead of loading the raw material into your own context.
把長文件、PDF、錄音與媒體工作交給 Gemini，只讀回結果，不要把原始素材載入自己的上下文。

## Commands / 指令
```bash
G=<scripts-dir>/gemini.py

# text: prompt + any attachments (txt md csv json pdf images audio video); stdin works too
python3 $G text "Summarize in 10 bullets, keep names and numbers" -f report.pdf notes.md -o summary.md
cat long.txt | python3 $G text "Extract action items" --json
python3 $G text "Hard reasoning question" --pro        # gemini-pro-latest

# pdf: read/summarize one or more PDFs (default prompt = structured summary)
python3 $G pdf contract.pdf -p "List every deadline and penalty, 繁體中文" -o deadlines.md

# transcribe: audio or video -> [MM:SS] transcript; mixed Chinese / Indonesian / English kept as spoken
python3 $G transcribe meeting.m4a -o meeting.md
python3 $G transcribe meeting.mp4 --hint "Factory A, PPIC, Supervisor B" -o t.md
python3 $G transcribe call.mp3 --summary --lang "Bahasa Indonesia" -o call_summary.md   # summary instead (default language 繁體中文)

# image: generate, or edit/keep a character with repeatable --ref
python3 $G image "Cartoon bear in a yellow safety vest, sticker style, white background" --aspect 1:1 -o bear.png
python3 $G image "Same bear, sitting at a sewing machine" --ref bear.png --ref pose.png -o bear_sewing.png
python3 $G image "Remove the background text" --ref photo.jpg -o edited.png      # edit
# -n 3 makes 3 images (bear_1.png, bear_2.png, bear_3.png)

# tts: .wav or .mp3 by extension; handles Chinese/Indonesian/English in one text
python3 $G tts "大家早安，Tolong cek mesin ya." --voice Kore -o notice.mp3
python3 $G tts --file script.txt --voice Charon --style "Say calmly and clearly" -o read.wav

python3 $G models --filter image     # list models this key can really use
```

Code-block comments explained / 程式碼註解說明:
- `text`: prompt + any attachments (txt md csv json pdf images audio video); stdin works too. / 提示詞＋任何附件（txt md csv json pdf 圖片 音訊 影片）；也支援 stdin。
- `pdf`: read/summarize one or more PDFs (default prompt = structured summary). / 閱讀／摘要一份或多份 PDF（預設提示詞＝結構化摘要）。
- `transcribe`: audio or video -> [MM:SS] transcript; mixed Chinese / Indonesian / English kept as spoken; `--summary` gives a summary instead (default language 繁體中文). / 音訊或影片 -> [MM:SS] 逐字稿；中文／印尼文／英文混雜時保留原來說法；`--summary` 改為輸出摘要（預設語言繁體中文）。
- `image`: generate, or edit/keep a character with repeatable `--ref`; `-n 3` makes 3 images (bear_1.png, bear_2.png, bear_3.png). / 生成圖片，或用可重複的 `--ref` 編輯／保持角色一致；`-n 3` 產生 3 張圖（bear_1.png、bear_2.png、bear_3.png）。
- `tts`: .wav or .mp3 by extension; handles Chinese/Indonesian/English in one text. / 依副檔名輸出 .wav 或 .mp3；同一段文字可處理中文／印尼文／英文。
- `models`: list models this key can really use. / 列出這把金鑰實際可用的模型。

Voices (30 prebuilt): Kore (default), Puck, Charon, Zephyr, Fenrir, Leda, Aoede, Orus, Callirrhoe, Autonoe, Enceladus, Iapetus, Umbriel, Algieba, Despina, Erinome, Algenib, Rasalgethi, Laomedeia, Achernar, Alnilam, Schedar, Gacrux, Pulcherrima, Achird, Zubenelgenubi, Vindemiatrix, Sadachbia, Sadaltager, Sulafat.
語音（30 種內建）：Kore（預設）、Puck、Charon、Zephyr、Fenrir、Leda、Aoede、Orus、Callirrhoe、Autonoe、Enceladus、Iapetus、Umbriel、Algieba、Despina、Erinome、Algenib、Rasalgethi、Laomedeia、Achernar、Alnilam、Schedar、Gacrux、Pulcherrima、Achird、Zubenelgenubi、Vindemiatrix、Sadachbia、Sadaltager、Sulafat。

## Models (picked from ListModels; override any with `--model`) / 模型（從 ListModels 挑選；可用 `--model` 覆寫）
| Command / 指令 | Model used / 使用模型 | Fallbacks / 備援 |
|---|---|---|
| text / pdf / transcribe | `gemini-3.8-flash` | gemini-flash-latest, gemini-3.5-flash, gemini-3.1-flash-lite |
| `--pro` | `gemini-pro-latest` (= gemini-3.1-pro-preview) | gemini-3.1-pro-preview |
| image | `gemini-3.1-flash-image` | gemini-3-pro-image (higher quality, pricier / 品質較高、較貴), gemini-2.5-flash-image |
| tts | `gemini-3.8-flash-tts` | gemini-3.1-flash-tts-preview, gemini-2.5-flash-preview-tts |

Model availability changes per key; the tool checks the live list and falls back automatically.
模型可用性因金鑰而異；工具會查詢即時清單並自動改用備援模型。

## Limits and gotchas / 限制與注意事項
- Files: text-like files are pasted in as text; PDFs/media up to 15 MB total go inline, bigger ones are uploaded through the Files API (kept 48 h by Google). Gemini allows PDFs up to ~1,000 pages and audio up to ~9.5 h per prompt, but long inputs cost more; summarize in stages if huge.
  檔案：文字類檔案會以文字貼入；PDF／媒體合計 15 MB 以內以 inline 傳送，更大的透過 Files API 上傳（Google 保留 48 小時）。Gemini 每個提示詞可處理最多約 1,000 頁 PDF 與約 9.5 小時音訊，但輸入越長越貴；資料很大時分段摘要。
- Video for `transcribe`: the audio track is extracted with ffmpeg first (cheap). Add `--keep-video` only if the picture matters.
  `transcribe` 處理影片：先用 ffmpeg 抽出音軌（較便宜）。只有畫面內容重要時才加 `--keep-video`。
- Transcript timestamps are model-generated and approximate (usually within a few seconds); short clips may get a single [00:00]. Names and jargon: pass `--hint`. Always spot-check numbers.
  逐字稿時間戳由模型產生，是近似值（通常誤差幾秒內）；短片段可能只有一個 [00:00]。人名與術語：傳入 `--hint`。數字一定要抽查。
- TTS: output 24 kHz mono; one voice per call; very long text should be split into chunks (~ a few thousand characters) and joined. Mixed languages work but the accent follows the voice.
  TTS：輸出 24 kHz 單聲道；每次呼叫一種語音；很長的文字應切成數段（約數千字）再合併。混合語言可用，但口音跟隨所選語音。
- Image: a `--aspect` (1:1, 16:9, 9:16, 3:4, 4:3) is a request, not a guarantee; many refs are fine for consistency but identical-looking results are not guaranteed. Output is always PNG. Images may carry an invisible SynthID watermark. Generated text inside images can be misspelled, especially Chinese/Indonesian: check it.
  圖片：`--aspect`（1:1、16:9、9:16、3:4、4:3）是請求而非保證；多張參考圖有助於一致性，但不保證結果完全相同。輸出一律為 PNG。圖片可能帶有隱形 SynthID 浮水印。圖片內生成的文字可能拼錯，尤其是中文／印尼文：請檢查。
- Retries on 429/5xx are built in; if a model returns 404/busy the next fallback is used.
  內建 429/5xx 重試；若模型回傳 404／忙碌，會改用下一個備援模型。
- Cost is small but not zero: images are the priciest call (roughly a few US cents each; pro image more), TTS and transcription are fractions of a cent per minute, text is almost free on flash. Don't loop it without a reason. Never send private media the owner hasn't approved for upload to Gemini.
  費用小但不為零：圖片是最貴的呼叫（每張約幾美分；pro 圖片更貴），TTS 與轉錄每分鐘不到一美分，flash 的文字幾乎免費。沒有理由不要迴圈呼叫。未經擁有者同意上傳到 Gemini 的私人媒體，絕不傳送。
- Never print GEMINI_API_KEY; if you need to debug, check `[ -n "$GEMINI_API_KEY" ]` only.
  絕不印出 GEMINI_API_KEY；需要除錯時只檢查 `[ -n "$GEMINI_API_KEY" ]`。

## Tested (2026-12-13), outputs in <scripts-dir>/tests/ / 已測試（2026-12-13），輸出在 <scripts-dir>/tests/
text with txt+pdf --json, pdf summary, TTS (wav+mp3, Kore/Puck), transcribe of that TTS (mixed zh/id/en, correct), --summary, video->audio, Files API path (19 MB wav), image and image with --ref (same bear kept).
text 搭配 txt+pdf 與 --json、pdf 摘要、TTS（wav+mp3，Kore/Puck）、轉錄該 TTS 音檔（中／印／英混合，正確）、--summary、影片轉音訊、Files API 路徑（19 MB wav）、圖片生成與帶 --ref 的圖片生成（保持同一隻熊）。
