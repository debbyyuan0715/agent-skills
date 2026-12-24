---
name: zh-id-factory-translate
description: >-
  Translate Chinese workplace messages into Bahasa Indonesia (or Indonesian into
  Traditional Chinese) for a garment-factory floor via the Gemini API, with
  audience/tone/format options, an enforced glossary and optional
  back-translation. Use for 「翻譯印尼文」「翻成印尼話」「中文印尼文對照」「翻成公告／一頁式」 or an Indonesian
  message to read in Chinese.
---

# 中文 ↔ 印尼文 工廠訊息翻譯

## When to use
- A Chinese work message needs to be sent to Indonesian staff (LINE / chat app, notice, one-page sheet).
- An Indonesian message needs to be read in Traditional Chinese.
- A bilingual Chinese + Indonesian notice or one-page announcement is needed.

## Files
- `translate.py` — CLI (Python 3 standard library only, no pip installs).
- `glossary.tsv` — garment-factory glossary, columns `zh`, `id`, `note` (tab-separated). Edit it to add the factory's own terms; the prompt requires the model to follow it.
- `tests/` — sample messages and saved results.

## Requirements
- Environment variable `GEMINI_API_KEY` must be set. Never print, log or echo it.
- Internet access to `generativelanguage.googleapis.com`.
- Model: chosen automatically from the models the key can use, preferring current flash models (cost). Override with `--model <id>` or `ZH2ID_MODEL`. `--list-models` shows what the key can use.

## Steps
1. Take the message text exactly as given. Remove only the instruction itself (e.g. 「翻譯印尼文」).
2. Decide the options from the request, or ask only if it matters:
   - audience `--audience`: 組長 (default), 作業員, 辦公室, 機修, 宿舍, 客戶
   - tone `--tone`: 客氣, 明確, 嚴肅, 輕鬆 (omit to match the source)
   - format `--format`: message (default, chat), notice (公告), onepage (中文一行、印尼文一行對照)
   - `--backcheck` when the sender wants to verify the meaning, or asks for 中文對照.
3. Run the CLI.
4. Return the translation first, ready to copy and forward. Then the back-translation if requested, then any notes.
5. Compare the back-translation with the original. If a point is missing, changed or added, rerun with a clearer tone/audience or tell the sender which part to check.
6. Never send the translation anywhere yourself; the sender decides.

## CLI usage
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
Options: `--to id|zh` (default auto: Chinese input -> id, Indonesian input -> zh), `--audience`, `--tone`, `--format`, `--backcheck`, `--model`, `--glossary <path>`, `--json`.

## Rules
- Standard, natural Bahasa Indonesia for a factory floor: polite but clear. No slang or casual particles (ya, dong, sih) unless tone is 輕鬆.
- Follow `glossary.tsv` (e.g. 組長 = leader, 客人 = buyer, 返工 = rework, 車縫 = sewing, 宿舍 = asrama).
- Keep names, titles (Mr./Ms.), line, PO and style numbers, dates and times unchanged.
- Do not add or drop content: no extra greetings, thanks or closings that are not in the source. Keep the emotional strength (a complaint stays a complaint).
- Chinese output is always Traditional Chinese as used in Taiwan, never Simplified.
- Notes are written in Traditional Chinese and flag ambiguous terms only.
- Do not put private personal content into the glossary or saved examples; factory terms and generic patterns only.
