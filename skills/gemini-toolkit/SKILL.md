---
name: "gemini-toolkit"
description: "Use when any bot needs the Google/Gemini family (Google Vids, Flow, AI Studio, Gemini Antigravity, or Gemini API CLI) for video/image generation, TTS, PDF reading, audio/video transcription, or long-doc summarizing while prioritizing included/free quotas and saving money."
---
# gemini-toolkit

## Authorized Google / Gemini Family & Cost Priority
All assistants are authorized to freely use the entire Google / Gemini product family — always save money where possible, while internet/network usage does not need to be rationed:

1. **Included / Free Web & Local Surfaces FIRST (Zero Extra Cost)**
   - **Google Vids** (`https://vids.new`, when signed in with a Google AI Pro account): prioritize its included AI video quota (seconds-based, Omni model, 3–15s clips, 720p/1080p, 16:9 & 9:16, up to 3 reference images, direct MP4/YouTube export) for video generation.
   - **Google AI Studio** (`https://aistudio.google.com/`): free web tier for testing prompts and generating voiceover TTS audio.
   - **Google Flow** (`https://flow.google.com/`): batch/single image generation within included/free allowances (avoid extra paid credit top-ups).
   - **Gemini Antigravity**: installed for local autonomous workflows (Python, OCR, Whisper/faster-whisper, FFmpeg, Remotion, Node.js) with zero paid API cost.
   - **Built-in bot media tools**: prefer built-in image/video generation for quick tests before spending API credits.
2. **Gemini API CLI SECOND (Included Monthly Credit Only)**
   - Use `gemini.py` below within the included monthly Google AI Pro API credit (default daily cap US$1.5; prefer Flash / Flash-Lite over Pro; images stay at 2K rather than 4K).
   - **Never top up prepaid API credits or purchase third-party tools** without explicit owner approval.
3. **Network / Bandwidth**: no need to ration internet usage — freely fetch references, verify URLs, and download open-source assets.

---

## Gemini API CLI
CLI: `python3 <scripts-dir>/gemini.py <command> ...` (stdlib only, REST, no install). Key comes from env `GEMINI_API_KEY`; never print, log or write it. A one-line `[gemini] model=... in=... out=...` goes to stderr (silence with `-q`); usage is appended to `<scripts-dir>/usage.jsonl` (no secrets). Results go to stdout, or to a file with `-o`.

## When to use it (save your own tokens)
Hand long documents, PDFs, recordings and media work to Gemini and read back only the result, instead of loading the raw material into your own context.

## Commands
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

Voices (30 prebuilt): Kore (default), Puck, Charon, Zephyr, Fenrir, Leda, Aoede, Orus, Callirrhoe, Autonoe, Enceladus, Iapetus, Umbriel, Algieba, Despina, Erinome, Algenib, Rasalgethi, Laomedeia, Achernar, Alnilam, Schedar, Gacrux, Pulcherrima, Achird, Zubenelgenubi, Vindemiatrix, Sadachbia, Sadaltager, Sulafat.

## Models (picked from ListModels; override any with `--model`)
| Command | Model used | Fallbacks |
|---|---|---|
| text / pdf / transcribe | `gemini-3.8-flash` | gemini-flash-latest, gemini-3.5-flash, gemini-3.1-flash-lite |
| `--pro` | `gemini-pro-latest` (= gemini-3.1-pro-preview) | gemini-3.1-pro-preview |
| image | `gemini-3.1-flash-image` | gemini-3-pro-image (higher quality, pricier), gemini-2.5-flash-image |
| tts | `gemini-3.8-flash-tts` | gemini-3.1-flash-tts-preview, gemini-2.5-flash-preview-tts |
Model availability changes per key; the tool checks the live list and falls back automatically.

## Limits and gotchas
- Files: text-like files are pasted in as text; PDFs/media up to 15 MB total go inline, bigger ones are uploaded through the Files API (kept 48 h by Google). Gemini allows PDFs up to ~1,000 pages and audio up to ~9.5 h per prompt, but long inputs cost more; summarize in stages if huge.
- Video for `transcribe`: the audio track is extracted with ffmpeg first (cheap). Add `--keep-video` only if the picture matters.
- Transcript timestamps are model-generated and approximate (usually within a few seconds); short clips may get a single [00:00]. Names and jargon: pass `--hint`. Always spot-check numbers.
- TTS: output 24 kHz mono; one voice per call; very long text should be split into chunks (~ a few thousand characters) and joined. Mixed languages work but the accent follows the voice.
- Image: a `--aspect` (1:1, 16:9, 9:16, 3:4, 4:3) is a request, not a guarantee; many refs are fine for consistency but identical-looking results are not guaranteed. Output is always PNG. Images may carry an invisible SynthID watermark. Generated text inside images can be misspelled, especially Chinese/Indonesian: check it.
- Retries on 429/5xx are built in; if a model returns 404/busy the next fallback is used.
- Cost is small but not zero: images are the priciest call (roughly a few US cents each; pro image more), TTS and transcription are fractions of a cent per minute, text is almost free on flash. Don't loop it without a reason. Never send private media the owner hasn't approved for upload to Gemini.
- Never print GEMINI_API_KEY; if you need to debug, check `[ -n "$GEMINI_API_KEY" ]` only.

## Tested (2026-12-13), outputs in <scripts-dir>/tests/
text with txt+pdf --json, pdf summary, TTS (wav+mp3, Kore/Puck), transcribe of that TTS (mixed zh/id/en, correct), --summary, video->audio, Files API path (19 MB wav), image and image with --ref (same bear kept).
