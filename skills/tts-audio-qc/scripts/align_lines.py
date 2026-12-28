#!/usr/bin/env python3
"""align_lines.py — map canonical display lines onto a continuous recitation using
faster-whisper word (character) timestamps + character-sequence alignment.

Usage: align_lines.py VOICE lines.tsv out.json [--model small] [--offset SEC]
lines.tsv: index<TAB>display_text<TAB>tts_text
"""
import sys, json, argparse, difflib, re
from faster_whisper import WhisperModel

ap = argparse.ArgumentParser()
ap.add_argument("voice"); ap.add_argument("lines"); ap.add_argument("out")
ap.add_argument("--model", default="small")
ap.add_argument("--beam", default="auto", help="beam size, or 'auto' = try 5 and 8 and keep the transcription that aligns best")
ap.add_argument("--offset", type=float, default=0.0, help="seconds added to all times (lead-in)")
a = ap.parse_args()

PUNCT = set("，。：、；！？,.:;!?「」『』（）() “”\" '\n\t ")
def norm(s):
    return [c for c in s if c not in PUNCT]

rows = [l.rstrip("\n").split("\t") for l in open(a.lines, encoding="utf-8") if l.strip()]
model = WhisperModel(a.model, device="cpu", compute_type="int8")
import subprocess, numpy as np
pcm = subprocess.run(["ffmpeg","-v","error","-i",a.voice,"-ac","1","-ar","16000","-f","f32le","-"],check=True,capture_output=True).stdout
audio = np.frombuffer(pcm, dtype=np.float32)
beams = [5, 8] if a.beam == "auto" else [int(a.beam)]
best = None
for b in beams:
    sg, info = model.transcribe(audio, language="zh", word_timestamps=True, vad_filter=False,
                                condition_on_previous_text=False, beam_size=b)
    sg = list(sg)
    hyp_txt = [c for x in sg for w in (x.words or []) for c in norm(w.word) if "\u4e00" <= c <= "\u9fff"]
    from pypinyin import lazy_pinyin as _lp
    ref_txt = [c for r in rows for c in norm(r[2] if len(r) > 2 else r[1])]
    rt = difflib.SequenceMatcher(None, _lp(ref_txt), _lp(hyp_txt), autojunk=False).ratio()
    print(f"beam {b}: alignment ratio {rt:.4f}, chars {len(hyp_txt)}")
    if best is None or rt > best[0]:
        best = (rt, sg)
segs = best[1]
chars = []  # (char, start, end)
transcript = []
for s in segs:
    transcript.append(s.text)
    for w in s.words or []:
        cs = [c for c in norm(w.word) if "\u4e00" <= c <= "\u9fff"]
        if not cs:
            continue
        d = (w.end - w.start) / len(cs)
        for k, c in enumerate(cs):
            chars.append((c, w.start + k * d, w.start + (k + 1) * d))

# reference sequence from TTS text (what was actually spoken) — but display lines share punctuation structure
ref = []
line_of = []
for r in rows:
    spoken = r[2] if len(r) > 2 else r[1]
    for c in norm(spoken):
        ref.append(c); line_of.append(int(r[0]))

hyp = [c[0] for c in chars]
from pypinyin import lazy_pinyin
# compare toneless pinyin so homophone transcription errors (伯若 vs 般若) still align
sm = difflib.SequenceMatcher(None, lazy_pinyin(ref), lazy_pinyin(hyp), autojunk=False)
ref2hyp = {}
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == "equal":
        for k in range(i2 - i1):
            ref2hyp[i1 + k] = j1 + k
    elif tag == "replace":
        # map proportionally
        n_r, n_h = i2 - i1, j2 - j1
        for k in range(n_r):
            if n_h:
                ref2hyp[i1 + k] = min(j2 - 1, j1 + int(k * n_h / n_r))
ratio = sm.ratio()

out_lines = []
for r in rows:
    idx = int(r[0])
    poss = [i for i, l in enumerate(line_of) if l == idx]
    mapped = [ref2hyp[i] for i in poss if i in ref2hyp]
    if not mapped:
        out_lines.append(dict(index=idx, text=r[1], start=None, end=None, matched=0, chars=len(poss)))
        continue
    st = chars[min(mapped)][1] + a.offset
    en = chars[max(mapped)][2] + a.offset
    heard = "".join(hyp[j] for j in range(min(mapped), max(mapped) + 1))
    out_lines.append(dict(index=idx, text=r[1], tts_input=r[2] if len(r) > 2 else r[1],
                          start=round(st, 3), end=round(en, 3), matched=len(mapped), chars=len(poss), heard=heard))
res = dict(source=a.voice, offset=a.offset, alignment_ratio=round(ratio, 4),
           transcript="".join(transcript), whisper_chars=len(chars), ref_chars=len(ref), lines=out_lines)
json.dump(res, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("alignment ratio", round(ratio, 4), "whisper chars", len(chars), "ref chars", len(ref))
prev_end = -1
mono = True
for l in out_lines:
    flag = ""
    if l["start"] is None:
        flag = "UNMATCHED"; mono = False
    else:
        if l["start"] < prev_end - 0.05:
            flag = "NON-MONOTONIC"; mono = False
        prev_end = l["end"]
    print(l["index"], l["start"], l["end"], f"{l['matched']}/{l['chars']}", l["text"], "| heard:", l.get("heard"), flag)
print("monotonic:", mono)
