---
name: "tts-audio-qc"
description: "Use when checking AI text-to-speech or narrated audio before delivery: unwrap double-wrapped TTS WAV files that cause pops, measure per-segment pitch, loudness, timbre and clicks, check LUFS and true peak, measure voice/BGM balance, align subtitle lines to a continuous reading, and optionally run an AI listening review. / 交件前檢查 AI 語音合成或旁白音檔時使用：拆開造成爆音的雙層 TTS WAV、逐段量測音高、響度、音色與爆音、檢查 LUFS 與 true peak、量測人聲與配樂比例、把字幕句對齊連續朗讀，並可選擇加上 AI 聽感審查。"
---
# TTS 與旁白音訊品管 / TTS and Narration Audio QC

用本機 Python 工具檢查語音、朗讀、旁白與「人聲＋配樂」音檔，找出風格不一致、音高或音量跳動、爆音、容器錯誤與字幕時間點問題。
Use local Python tools to check voice, recitation, narration and voice-plus-BGM audio for style inconsistency, pitch or loudness jumps, clicks, container problems and subtitle timing issues.

## 安裝 / Install

~~~bash
python3 -m venv .venv
.venv/bin/pip install numpy librosa soundfile scipy pyloudnorm faster-whisper pypinyin
# 只有音素檢查需要 / only the phoneme check needs:
.venv/bin/pip install torch transformers huggingface_hub
~~~

另需 ffmpeg。/ ffmpeg is also required.

## 工具 / Tools

1. [scripts/unwrap_gemini_wav.py](scripts/unwrap_gemini_wav.py)：偵測並拆開雙層 WAV（外層 data 裡又是一個 RIFF/WAVE 檔頭），移除 C2PA 等非音訊 chunk，輸出乾淨 PCM。雙層檔頭被當成音訊播放時，接點會出現爆音。
   Detects and unwraps double-wrapped WAVs (an outer data chunk that itself starts with a RIFF/WAVE header) and drops non-audio chunks such as C2PA, writing clean PCM. When a nested header is played as audio, every splice gets a pop.

~~~bash
python3 scripts/unwrap_gemini_wav.py raw.wav --check
python3 scripts/unwrap_gemini_wav.py raw.wav -o clean.wav
~~~

2. [scripts/audit_audio.py](scripts/audit_audio.py)：容器檢查；依時間戳或靜音切段；逐段計算中位音高 F0、頻譜重心、響度、語速、音色距離與爆音；整體 LUFS 與 true peak；給 --voice-stem 時量測人聲與配樂比例；最後給出 ACOUSTIC VERDICT。
   Container check; segmentation by timestamps or silence; per-segment median F0, spectral centroid, loudness, speaking rate, timbre distance and clicks; overall LUFS and true peak; voice/BGM balance when --voice-stem is given; ends with an ACOUSTIC VERDICT.

~~~bash
python3 scripts/audit_audio.py clean.wav --json report.json
python3 scripts/audit_audio.py mix.wav --voice-stem voice.wav --timestamps lines.json
~~~

   可選的 AI 聽感審查 / Optional AI listening review：預設沒有設定 Gemini CLI 時會自動跳過。可用 --gemini-cli 或環境變數 GEMINI_CLI 指定一個支援 text -f AUDIO 的 Gemini CLI；--pronunciation-rules 可附上這個專案要求的讀音清單；--no-ai 完全關閉。AI 聽感只當輔助，風格判斷以逐段數據為主。
   If no Gemini CLI is configured, the AI pass is skipped. Point --gemini-cli or GEMINI_CLI at a Gemini CLI that supports text -f AUDIO; --pronunciation-rules adds a list of required pronunciations; --no-ai disables it. Treat AI listening as secondary; judge style mainly from the per-segment measurements.

3. [scripts/align_lines.py](scripts/align_lines.py)：用 faster-whisper 字級時間戳＋拼音序列比對，把標準字幕句對到連續朗讀，輸出每句起訖時間。
   Uses faster-whisper character timestamps plus pinyin sequence alignment to map canonical subtitle lines onto a continuous reading, outputting start and end times per line.

~~~bash
python3 scripts/align_lines.py voice.wav lines.tsv lines.json
~~~

   lines.tsv 每行：序號<TAB>顯示文字<TAB>TTS 輸入文字。/ lines.tsv rows: index<TAB>display text<TAB>TTS input text.

4. [scripts/phonemes.py](scripts/phonemes.py)：用 wav2vec2 音素模型輸出 espeak 音素，客觀核對破音字或專有名詞讀音。
   Uses a wav2vec2 phoneme model to print espeak phonemes, for objectively checking polyphonic characters or proper nouns.

~~~bash
python3 scripts/phonemes.py facebook/wav2vec2-lv-60-espeak-cv-ft clip1.wav clip2.wav
~~~

## 建議流程 / Suggested Flow

1. 每次 TTS 後先跑 unwrap --check，有問題就輸出乾淨檔。/ After each TTS run, use unwrap --check and write a clean file if needed.
2. 跑 audit_audio.py，看 ACOUSTIC VERDICT 與被標記的段落。/ Run audit_audio.py and read the ACOUSTIC VERDICT and flagged segments.
3. 需要字幕時跑 align_lines.py，檢查對齊比例。/ For subtitles, run align_lines.py and check the alignment ratio.
4. 有讀音疑慮時用 phonemes.py 比對。/ When a pronunciation is in doubt, compare with phonemes.py.
5. 回報時附上數據與檔案路徑，不要只說「聽起來沒問題」。/ Report with measurements and file paths, not just "it sounds fine".

## 經驗 / Lessons

- 某些 TTS 的風格指示參數會被直接唸出來，連續朗讀時不要加。/ Some TTS style instructions get read aloud; leave them off for continuous reading.
- 破音字可以改用同音字或注音提示輸入，但每次都要用音素檢查驗證。/ Polyphonic characters can be steered with homophone or phonetic hints, but verify every time with the phoneme check.
- AI 聽感對讀音的判斷可能前後不一，讀音以音素辨識為準。/ AI listening can judge pronunciation inconsistently; rely on phoneme recognition for pronunciation.
