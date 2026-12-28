#!/usr/bin/env python3
"""unwrap_gemini_wav.py — clean Gemini TTS WAV output.

Gemini TTS returns raw PCM wrapped in a WAV header, and some pipelines wrap that
again, producing a *double-wrapped* WAV: outer RIFF/data chunk whose payload starts
with an inner "RIFF....WAVE" header. If the inner header (and the trailing C2PA
content-credential chunk, "c2pa"/"jumb"/"jumd") is treated as audio, every clip ends
with ~0.16 s of full-scale garbage -> a loud pop at every splice.

This tool walks RIFF chunks properly, unwraps nested WAV headers, drops non-audio
chunks (C2PA etc.) and writes a clean PCM WAV.

Usage:
  unwrap_gemini_wav.py in.wav -o out.wav [--json]
  unwrap_gemini_wav.py in.wav --check          # report only, exit 1 if dirty
Importable: from unwrap_gemini_wav import unwrap_bytes, inspect
"""
import argparse, json, struct, sys

def _chunks(buf, start, end):
    pos = start
    while pos + 8 <= end:
        cid = buf[pos:pos + 4]
        size = struct.unpack("<I", buf[pos + 4:pos + 8])[0]
        body = pos + 8
        if body + size > end:  # truncated size -> clamp
            size = end - body
        yield cid, body, size
        pos = body + size + (size & 1)

def inspect(data: bytes) -> dict:
    info = dict(double_wrapped=False, trailing_bytes=0, extra_chunks=[], fmt=None, pcm=b"", notes=[])
    if data[:4] != b"RIFF" or data[8:12] != b"WAVE":
        raise ValueError("not a RIFF/WAVE file")
    riff_size = struct.unpack("<I", data[4:8])[0]
    end = min(len(data), 8 + riff_size)
    if len(data) > end:
        info["trailing_bytes"] = len(data) - end
    fmt = None; payload = None
    for cid, body, size in _chunks(data, 12, end):
        if cid == b"fmt ":
            fmt = data[body:body + size]
        elif cid == b"data" and payload is None:
            payload = data[body:body + size]
        else:
            info["extra_chunks"].append(cid.decode("latin1"))
    if payload is None or fmt is None:
        raise ValueError("missing fmt/data chunk")
    # nested WAV inside data?
    if payload[:4] == b"RIFF" and payload[8:12] == b"WAVE":
        info["double_wrapped"] = True
        inner = inspect(payload)
        info["inner"] = {k: inner[k] for k in ("double_wrapped", "trailing_bytes", "extra_chunks")}
        fmt, payload = inner["fmt_raw"], inner["pcm"]
        info["notes"].append("inner WAV header found inside outer data chunk -> unwrapped")
        if inner["trailing_bytes"] or inner["extra_chunks"]:
            info["notes"].append("inner file carried non-audio data (C2PA/metadata) -> dropped")
    info["fmt_raw"] = fmt
    af, ch, sr, _, ba, bits = struct.unpack("<HHIIHH", fmt[:16])
    info.update(audio_format=af, channels=ch, sample_rate=sr, bits=bits, block_align=ba)
    # if payload length is not a whole number of frames, trim
    if ba and len(payload) % ba:
        payload = payload[: len(payload) - (len(payload) % ba)]
    info["pcm"] = payload
    info["dirty"] = bool(info["double_wrapped"] or info["trailing_bytes"] or info["extra_chunks"])
    info["duration_s"] = round(len(payload) / (sr * ba), 3) if sr and ba else None
    return info

def _write(path, fmt, pcm):
    with open(path, "wb") as f:
        f.write(b"RIFF" + struct.pack("<I", 4 + 8 + len(fmt) + 8 + len(pcm)) + b"WAVE")
        f.write(b"fmt " + struct.pack("<I", len(fmt)) + fmt)
        f.write(b"data" + struct.pack("<I", len(pcm)) + pcm)

def unwrap_file(src, dst=None):
    info = inspect(open(src, "rb").read())
    if dst:
        _write(dst, info["fmt_raw"], info["pcm"])
    return {k: v for k, v in info.items() if k not in ("pcm", "fmt_raw")}

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("input"); ap.add_argument("-o", "--output"); ap.add_argument("--check", action="store_true")
    a = ap.parse_args()
    rep = unwrap_file(a.input, None if a.check else a.output)
    print(json.dumps(rep, ensure_ascii=False, indent=1))
    if a.check and rep["dirty"]:
        sys.exit(1)

if __name__ == "__main__":
    main()
