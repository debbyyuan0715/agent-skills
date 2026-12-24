---
name: zh-id-factory-translate
description: >-
  Translate Chinese workplace messages into Bahasa Indonesia (or Indonesian into
  Traditional Chinese) for a garment-factory floor via the Gemini API, with
  audience/tone/format options, an enforced glossary and optional
  back-translation. Use for 「翻譯印尼文」「翻成印尼話」「中文印尼文對照」「翻成公告／一頁式」 or an Indonesian
  message to read in Chinese. / 透過 Gemini API 將成衣工廠現場的中文職場訊息翻成
  印尼文（或將印尼文翻成繁體中文），可選擇對象、語氣與格式，強制套用術語表，並可選擇
  回譯檢查。用於「翻譯印尼文」「翻成印尼話」「中文印尼文對照」「翻成公告／一頁式」，
  或需要用中文閱讀印尼文訊息時。
---

# 中文 ↔ 印尼文 工廠訊息翻譯 / Chinese ↔ Bahasa Indonesia Factory Message Translation

## When to use / 何時使用
- A Chinese work message needs to be sent to Indonesian staff (LINE / chat app, notice, one-page sheet).
  中文工作訊息需要傳給印尼籍員工（LINE／聊天軟體、公告、一頁式表單）。
- An Indonesian message needs to be read in Traditional Chinese.
  需要用繁體中文閱讀印尼文訊息。
- A bilingual Chinese + Indonesian notice or one-page announcement is needed.
  需要中文＋印尼文雙語公告或一頁式公告。

## Files / 檔案
- `translate.py` — CLI (Python 3 standard library only, no pip installs).
  命令列工具（只用 Python 3 標準函式庫，不需 pip 安裝）。
- `glossary.tsv` — garment-factory glossary, columns `zh`, `id`, `note` (tab-separated). Edit it to add the factory's own terms; the prompt requires the model to follow it.
  成衣工廠術語表，欄位為 `zh`、`id`、`note`（Tab 分隔）。可編輯加入工廠自己的用語；提示詞要求模型遵守術語表。
- `tests/` — sample messages and saved results.
  範例訊息與保存的結果。

## Requirements / 需求
- Environment variable `GEMINI_API_KEY` must be set. Never print, log or echo it.
  必須設定環境變數 `GEMINI_API_KEY`。絕不印出、記錄或 echo 它。
- Internet access to `generativelanguage.googleapis.com`.
  能連線到 `generativelanguage.googleapis.com`。
- Model: chosen automatically from the models the key can use, preferring current flash models (cost). Override with `--model <id>` or `ZH2ID_MODEL`. `--list-models` shows what the key can use.
  模型：從金鑰可用的模型中自動選擇，優先使用現行 flash 模型（考量費用）。可用 `--model <id>` 或 `ZH2ID_MODEL` 覆寫。`--list-models` 會列出金鑰可用的模型。

## Steps / 步驟
1. Take the message text exactly as given. Remove only the instruction itself (e.g. 「翻譯印尼文」).
   完全照原文取得訊息內容，只去掉指令本身（例如「翻譯印尼文」）。
2. Decide the options from the request, or ask only if it matters:
   依請求決定選項，只有在影響結果時才詢問：
   - audience `--audience`: 組長 (default), 作業員, 辦公室, 機修, 宿舍, 客戶
     對象 `--audience`：組長（預設）、作業員、辦公室、機修、宿舍、客戶
   - tone `--tone`: 客氣, 明確, 嚴肅, 輕鬆 (omit to match the source)
     語氣 `--tone`：客氣、明確、嚴肅、輕鬆（省略時配合原文）
   - format `--format`: message (default, chat), notice (公告), onepage (中文一行、印尼文一行對照)
     格式 `--format`：message（預設，聊天訊息）、notice（公告）、onepage（中文一行、印尼文一行對照）
   - `--backcheck` when the sender wants to verify the meaning, or asks for 中文對照.
     寄件人想確認意思、或要求中文對照時，加上 `--backcheck`。
3. Run the CLI.
   執行命令列工具。
4. Return the translation first, ready to copy and forward. Then the back-translation if requested, then any notes.
   先給翻譯結果，方便直接複製轉發。接著是要求時才附的回譯，最後是備註。
5. Compare the back-translation with the original. If a point is missing, changed or added, rerun with a clearer tone/audience or tell the sender which part to check.
   比對回譯與原文。若有內容遺漏、改變或新增，改用更清楚的語氣／對象重跑，或告訴寄件人要檢查哪一部分。
6. Never send the translation anywhere yourself; the sender decides.
   絕不自行把翻譯傳送到任何地方；由寄件人決定。

## CLI usage / 命令列用法
```bash
python3 translate.py "明天早上八點開會，請各組長準時到"
echo "Tolong cek asrama" | python3 translate.py            # auto-detects -> Chinese
python3 translate.py --to zh "..."                          # force Indonesian -> Chinese
python3 translate.py --audience 宿舍 --tone 客氣 --backcheck "..."
python3 translate.py --audience 作業員 --format notice "..."
python3 translate.py --format onepage --backcheck "..."
python3 translate.py --json "..."                           # raw JSON: translation, back_translation, notes, model
python3 translate.py --list-models
```
- `# auto-detects -> Chinese`: automatically detects the language and translates into Chinese. / 自動偵測語言並翻成中文。
- `# force Indonesian -> Chinese`: forces Indonesian -> Chinese. / 強制印尼文翻成中文。
- `# raw JSON`: raw JSON with translation, back_translation, notes, model. / 原始 JSON，含 translation、back_translation、notes、model。

Options / 選項: `--to id|zh` (default auto: Chinese input -> id, Indonesian input -> zh), `--audience`, `--tone`, `--format`, `--backcheck`, `--model`, `--glossary <path>`, `--json`.
`--to id|zh`（預設自動：中文輸入 -> id，印尼文輸入 -> zh）、`--audience`、`--tone`、`--format`、`--backcheck`、`--model`、`--glossary <path>`、`--json`。

## Rules / 規則
- Standard, natural Bahasa Indonesia for a factory floor: polite but clear. No slang or casual particles (ya, dong, sih) unless tone is 輕鬆.
  使用標準、自然、適合工廠現場的印尼文：客氣但清楚。除非語氣為「輕鬆」，否則不用俚語或口語助詞（ya、dong、sih）。
- Follow `glossary.tsv` (e.g. 組長 = leader, 客人 = buyer, 返工 = rework, 車縫 = sewing, 宿舍 = asrama).
  遵守 `glossary.tsv`（例如 組長 = leader、客人 = buyer、返工 = rework、車縫 = sewing、宿舍 = asrama）。
- Keep names, titles (Mr./Ms.), line, PO and style numbers, dates and times unchanged.
  人名、稱謂（Mr./Ms.）、產線、PO 與款號、日期與時間保持不變。
- Do not add or drop content: no extra greetings, thanks or closings that are not in the source. Keep the emotional strength (a complaint stays a complaint).
  不增刪內容：不加上原文沒有的問候、感謝或結尾語。保留情緒強度（抱怨仍是抱怨）。
- Chinese output is always Traditional Chinese as used in Taiwan, never Simplified.
  中文輸出一律使用台灣慣用的繁體中文，絕不用簡體。
- Notes are written in Traditional Chinese and flag ambiguous terms only.
  備註以繁體中文撰寫，只標出有歧義的用語。
- Do not put private personal content into the glossary or saved examples; factory terms and generic patterns only.
  不要把私人個人內容放進術語表或保存的範例；只放工廠用語與通用句型。
