#!/usr/bin/env python3
"""audit_audio.py — "Ears" audio QC for voice, narration, recitation and voice+BGM tracks.

Usage:
  audit_audio.py AUDIO [--timestamps ts.json] [--voice-stem voice.wav]
                 [--min-silence 0.35] [--no-ai] [--ai-out file.md]
                 [--json report.json] [--label NAME]
                 [--pitch-tol 15] [--loud-tol 3]

What it does
  0. Container check: detects double-wrapped Gemini TTS WAVs / trailing C2PA chunks
     (the v1 "爆音" root cause) via unwrap_gemini_wav.inspect.
  1. Segmentation: by --timestamps JSON ({"lines":[{"start","end","text"}...]}) or
     automatically by silence (energy gate).
  2. Acoustic consistency per segment: median F0 (librosa.pyin), F0 std, spectral
     centroid, active RMS dBFS, segment LUFS, speaking rate, MFCC timbre distance,
     and click/pop impulse detection (sample-jump outliers).
     Flags: |median F0 - track median| > pitch-tol Hz, |loudness - median| > loud-tol dB,
     timbre distance outliers, clicks.
     Also reports the F0 spread across segments and a style-cluster estimate.
  3. Mix checks: integrated LUFS, true peak (ffmpeg ebur128), and — if --voice-stem is
     given — voice vs BGM balance (dB) measured in speech vs pause regions.
  4. Perceptual AI self-listening: sends the audio to Gemini
     (optional; via a Gemini CLI given by --gemini-cli or $GEMINI_CLI) with a strict audio-director
     prompt (styles/mood shifts, pitch/energy jumps, mispronunciations,
     clicks/pops, voice/BGM balance). Disable with --no-ai.
"""
import argparse, json, os, subprocess, sys, tempfile
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from unwrap_gemini_wav import inspect as wav_inspect  # noqa

import librosa  # noqa
import pyloudnorm as pyln  # noqa

GEMINI = os.environ.get("GEMINI_CLI", "")  # path to a CLI that accepts: text -f AUDIO [options] PROMPT
SR = 24000  # analysis rate

def load(path, sr=SR):
    y, _ = librosa.load(path, sr=sr, mono=True)
    return y.astype(np.float64)

def ffprobe_info(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                          "stream=codec_name,sample_rate,channels:format=duration,size",
                          "-of", "json", path], capture_output=True, text=True).stdout
    return json.loads(out or "{}")

def ebur128(path):
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af",
                        "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    res = {}
    if "Summary:" in p:
        s = p.split("Summary:")[-1]
        lines = s.splitlines()
        for i, l in enumerate(lines):
            t = l.strip()
            if t.startswith("I:") and "lufs_i" not in res:
                res["lufs_i"] = float(t.split()[1])
            if t.startswith("LRA:") and "lra" not in res:
                res["lra"] = float(t.split()[1])
            if t.startswith("Peak:") and "true_peak_dbfs" not in res:
                res["true_peak_dbfs"] = float(t.split()[1])
    return res

def db(x):
    return float(20 * np.log10(x + 1e-12))

def frame_db(y, hop, win):
    n = max(1, 1 + (len(y) - win) // hop) if len(y) >= win else 1
    out = np.empty(n)
    for i in range(n):
        seg = y[i * hop:i * hop + win]
        out[i] = db(np.sqrt(np.mean(seg ** 2))) if len(seg) else -120
    return out

def active_rms_db(y, sr):
    hop, win = int(0.01 * sr), int(0.03 * sr)
    f = frame_db(y, hop, win)
    if len(f) == 0:
        return -120.0
    thr = max(f.max() - 35, -60)
    act = f[f > thr]
    if len(act) == 0:
        return float(f.max())
    return float(10 * np.log10(np.mean(10 ** (act / 10))))

def segment_by_silence(y, sr, min_sil=0.35, rel_db=38):
    hop, win = int(0.01 * sr), int(0.03 * sr)
    f = frame_db(y, hop, win)
    thr = max(f.max() - rel_db, -58)
    voiced = f > thr
    segs = []
    i = 0
    n = len(voiced)
    min_gap = int(round(min_sil / 0.01))
    while i < n:
        if not voiced[i]:
            i += 1; continue
        j = i
        gap = 0
        last = i
        while j < n:
            if voiced[j]:
                last = j; gap = 0
            else:
                gap += 1
                if gap >= min_gap:
                    break
            j += 1
        segs.append((i * hop / sr, min(len(y), (last * hop + win)) / sr))
        i = j + 1
    # drop tiny blips < 0.25 s
    return [(a, b) for a, b in segs if b - a >= 0.25]

def load_timestamps(path):
    d = json.load(open(path, encoding="utf-8"))
    lines = d["lines"] if isinstance(d, dict) else d
    segs = []
    for k, l in enumerate(lines):
        segs.append(dict(index=l.get("index", k), start=float(l["start"]), end=float(l["end"]), text=l.get("text", "")))
    return segs, d

def f0_stats(y, sr):
    if len(y) < int(0.1 * sr):
        return None, None, 0
    f0, vf, vp = librosa.pyin(y.astype(np.float32), fmin=55, fmax=500, sr=sr,
                              frame_length=1024, hop_length=int(0.01 * sr))
    v = f0[~np.isnan(f0)]
    if len(v) < 3:
        return None, None, 0
    # robust: drop octave errors far from median
    m = np.median(v)
    v2 = v[(v > m * 0.6) & (v < m * 1.7)]
    if len(v2) >= 3:
        v = v2
    return float(np.median(v)), float(np.std(v)), int(len(v))

def centroid(y, sr):
    if len(y) < 1024:
        return None
    c = librosa.feature.spectral_centroid(y=y.astype(np.float32), sr=sr, n_fft=1024, hop_length=256)[0]
    rms = librosa.feature.rms(y=y.astype(np.float32), frame_length=1024, hop_length=256)[0]
    m = rms > (rms.max() * 0.1)
    return float(np.median(c[m])) if m.any() else float(np.median(c))

def mfcc_vec(y, sr):
    if len(y) < 1024:
        return None
    m = librosa.feature.mfcc(y=y.astype(np.float32), sr=sr, n_mfcc=20, n_fft=1024, hop_length=256)
    rms = librosa.feature.rms(y=y.astype(np.float32), frame_length=1024, hop_length=256)[0]
    keep = rms > rms.max() * 0.1
    if keep.sum() < 3:
        keep = np.ones_like(rms, bool)
    return np.median(m[:, keep], axis=1)

def click_scan(y, sr, segs):
    """Detect impulsive sample jumps.
    A click = |x[n]-x[n-1]| far above the local (50 ms) robust derivative level AND
    above an absolute floor, occurring as an isolated spike. Also reports the
    boundaries between segments explicitly."""
    d = np.abs(np.diff(y))
    if len(d) == 0:
        return dict(clicks=[], boundaries=[])
    # global speech derivative scale
    ref = np.percentile(d, 99.9)
    hop = int(0.05 * sr)
    clicks = []
    nblk = int(np.ceil(len(d) / hop))
    for b in range(nblk):
        s = b * hop; e = min(len(d), s + hop)
        blk = d[s:e]
        loc = np.median(blk) + 1e-9
        k = int(np.argmax(blk))
        v = blk[k]
        # isolated spike: much larger than local median and than global 99.9 pct
        if v > max(12 * loc, 3.0 * ref, 0.05):
            # check isolation: neighbours within 3 samples much smaller
            i = s + k
            nb = np.concatenate([d[max(0, i - 6):max(0, i - 1)], d[i + 2:i + 7]])
            if len(nb) and v > 4 * (np.median(nb) + 1e-9):
                clicks.append(dict(time=round(i / sr, 3), jump=round(float(v), 4), local_median=round(float(loc), 5)))
    bounds = []
    w = int(0.01 * sr)
    for s in segs:
        for name in ("start", "end"):
            t = s[name]
            c = int(round(t * sr))
            a = max(0, c - w); b = min(len(d), c + w)
            if b <= a:
                continue
            seg = d[a:b]
            k = int(np.argmax(seg))
            edge = float(abs(y[min(c, len(y) - 1)]))
            bounds.append(dict(index=s["index"], point=name, time=round(t, 3),
                               max_jump_pm10ms=round(float(seg[k]), 4),
                               sample_at_point=round(edge, 5)))
    return dict(clicks=clicks, boundaries=bounds, global_p999_jump=round(float(ref), 5))

def kmeans_1d_or_nd(X, kmax=6):
    """Tiny k-means with silhouette selection to estimate how many 'styles' the
    per-segment feature vectors form. Pure numpy."""
    X = np.asarray(X, float)
    if len(X) < 4:
        return 1, None
    mu, sd = X.mean(0), X.std(0) + 1e-9
    Z = (X - mu) / sd
    best = (1, -1, None)
    rng = np.random.default_rng(0)
    for k in range(2, min(kmax, len(Z) - 1) + 1):
        bestlab, bestin = None, np.inf
        for _ in range(12):
            C = Z[rng.choice(len(Z), k, replace=False)]
            for _ in range(50):
                dist = ((Z[:, None] - C[None]) ** 2).sum(-1)
                lab = dist.argmin(1)
                newC = np.array([Z[lab == j].mean(0) if (lab == j).any() else C[j] for j in range(k)])
                if np.allclose(newC, C):
                    break
                C = newC
            inertia = ((Z - C[lab]) ** 2).sum()
            if inertia < bestin:
                bestin, bestlab = inertia, lab
        # silhouette
        D = np.sqrt(((Z[:, None] - Z[None]) ** 2).sum(-1))
        sil = []
        for i in range(len(Z)):
            same = bestlab == bestlab[i]
            if same.sum() <= 1:
                sil.append(0); continue
            a = D[i, same].sum() / (same.sum() - 1)
            b = min(D[i, bestlab == j].mean() for j in range(k) if j != bestlab[i] and (bestlab == j).any())
            sil.append((b - a) / max(a, b))
        s = float(np.mean(sil))
        if s > best[1]:
            best = (k, s, bestlab)
    # require reasonably separated clusters
    if best[1] < 0.45:
        return 1, round(best[1], 3)
    return best[0], round(best[1], 3)

AI_PROMPT = """你是一位非常嚴格的錄音室製作人／聲音導演，正在為一段人聲錄音（旁白、朗讀或誦讀，可能帶背景配樂）做交片前的最終聽感品管。
請完整、仔細地聽完這段音檔，像挑剔的真人製作人一樣審查，並用繁體中文回答：

(a) 全曲從頭到尾，你聽到幾種不同的「說話風格／語氣／情緒」？請給出數字，並指出每次風格或情緒轉變大約發生在幾分幾秒、聽起來差在哪裡（音高、語速、語氣、音色、情緒）。如果全程是同一個人、同一種穩定風格，請明確說「1 種，全程一致」。
(b) 句與句之間有沒有突兀的音高或能量（音量）跳動？列出時間點。
(c) 有沒有唸錯的字、破音字讀錯或發音不清？列出時間點與你實際聽到的讀音。{PRONUNCIATION_RULES}
(d) 有沒有爆音、喀噠聲（click/pop）、斷句接點的爆破聲、雜訊、電流聲或不自然的切斷？列出時間點。
(e) 人聲與背景音樂的比例是否恰當（人聲是否清楚、配樂是否太大或太小）？開頭與結尾的淡入淡出是否自然？
(f) 最後給一個結論：PASS（可交片）或 FAIL（需重修），並列出必須修正的問題。

請誠實、具體，不要為了客氣而放水。"""

def ai_listen(path, out=None, timeout=300, cli=None, prompt=None):
    cmd = ["python3", cli or GEMINI, "text", "-f", path, "--temperature", "0.1", "--thinking", "2048",
           "--max-tokens", "8192", "-q", "--timeout", str(timeout), prompt or AI_PROMPT]
    p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout + 60)
    txt = p.stdout.strip()
    if p.returncode != 0 or not txt:
        txt = f"[AI audit failed rc={p.returncode}] {p.stderr.strip()[-800:]}"
    if out:
        open(out, "w", encoding="utf-8").write(txt + "\n")
    return txt

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("audio")
    ap.add_argument("--timestamps")
    ap.add_argument("--voice-stem", help="clean voice-only track of a mix, to measure voice/BGM balance")
    ap.add_argument("--min-silence", type=float, default=0.35)
    ap.add_argument("--pitch-tol", type=float, default=15.0)
    ap.add_argument("--loud-tol", type=float, default=3.0)
    ap.add_argument("--no-ai", action="store_true")
    ap.add_argument("--ai-out")
    ap.add_argument("--json")
    ap.add_argument("--label", default="")
    ap.add_argument("--gemini-cli", default=None, help="Gemini CLI script for the optional AI listening pass (or set GEMINI_CLI)")
    ap.add_argument("--pronunciation-rules", default=None, help="text file listing required pronunciations, appended to the AI prompt")
    a = ap.parse_args()

    rep = dict(file=a.audio, label=a.label)
    info = ffprobe_info(a.audio)
    rep["format"] = info
    # 0 container
    if a.audio.lower().endswith(".wav"):
        try:
            w = wav_inspect(open(a.audio, "rb").read())
            rep["container"] = {k: w[k] for k in ("double_wrapped", "trailing_bytes", "extra_chunks", "dirty", "notes")}
        except Exception as e:
            rep["container"] = dict(error=str(e))
    y = load(a.audio)
    sr = SR
    dur = len(y) / sr
    rep["duration_s"] = round(dur, 3)
    rep["loudness"] = ebur128(a.audio)
    rep["sample_peak_dbfs"] = round(db(np.abs(y).max()), 2)
    # DC offset
    rep["dc_offset"] = round(float(np.mean(y)), 6)

    tl = None
    if a.timestamps:
        segs, tl = load_timestamps(a.timestamps)
        rep["segmentation"] = f"timestamps:{a.timestamps}"
    else:
        auto = segment_by_silence(y, sr, a.min_silence)
        segs = [dict(index=k, start=round(s, 3), end=round(e, 3), text="") for k, (s, e) in enumerate(auto)]
        rep["segmentation"] = f"auto-silence(min_silence={a.min_silence}s)"
    meter = pyln.Meter(sr)
    rows = []
    feats = []
    for s in segs:
        i0 = int(s["start"] * sr); i1 = min(len(y), int(s["end"] * sr))
        seg = y[i0:i1]
        med, sd, nv = f0_stats(seg, sr)
        cen = centroid(seg, sr)
        r = active_rms_db(seg, sr)
        try:
            lufs = float(meter.integrated_loudness(seg)) if len(seg) > 0.45 * sr else None
            if lufs is not None and not np.isfinite(lufs):
                lufs = None
        except Exception:
            lufs = None
        mv = mfcc_vec(seg, sr)
        rows.append(dict(index=s["index"], start=round(s["start"], 3), end=round(s["end"], 3),
                         dur=round(s["end"] - s["start"], 3), text=s.get("text", ""),
                         f0_median=None if med is None else round(med, 1),
                         f0_std=None if sd is None else round(sd, 1),
                         centroid_hz=None if cen is None else round(cen),
                         active_rms_dbfs=round(r, 2),
                         lufs=None if lufs is None else round(lufs, 2)))
        feats.append(mv)
    f0s = [r["f0_median"] for r in rows if r["f0_median"] is not None]
    lds = [r["active_rms_dbfs"] for r in rows]
    f0_track = float(np.median(f0s)) if f0s else None
    ld_track = float(np.median(lds)) if lds else None
    # timbre distances (MFCC 1..19, skip c0 energy)
    valid = [i for i, m in enumerate(feats) if m is not None]
    tdist = {}
    if len(valid) >= 3:
        M = np.array([feats[i][1:] for i in valid])
        ref = np.median(M, axis=0)
        scale = np.median(np.abs(M - ref), axis=0) + 1e-6
        for j, i in enumerate(valid):
            tdist[i] = float(np.sqrt(np.mean(((M[j] - ref) / scale) ** 2)))
    td_vals = list(tdist.values())
    td_thr = (np.median(td_vals) + 3 * (np.median(np.abs(np.array(td_vals) - np.median(td_vals))) + 1e-6) * 1.4826) if td_vals else None
    for i, r in enumerate(rows):
        flags = []
        if r["f0_median"] is not None and f0_track is not None:
            dev = r["f0_median"] - f0_track
            r["f0_dev_hz"] = round(dev, 1)
            if abs(dev) > a.pitch_tol:
                flags.append(f"PITCH{dev:+.1f}Hz")
        if ld_track is not None:
            dev = r["active_rms_dbfs"] - ld_track
            r["loud_dev_db"] = round(dev, 2)
            if abs(dev) > a.loud_tol:
                flags.append(f"LOUD{dev:+.1f}dB")
        if i in tdist:
            r["timbre_dist"] = round(tdist[i], 2)
            if td_thr is not None and tdist[i] > max(td_thr, 3.0):
                flags.append("TIMBRE")
        r["flags"] = flags
    # jumps between consecutive segments
    jumps = []
    for k in range(1, len(rows)):
        p, c = rows[k - 1], rows[k]
        j = dict(between=f"{p['index']}->{c['index']}")
        if p["f0_median"] and c["f0_median"]:
            j["df0_hz"] = round(c["f0_median"] - p["f0_median"], 1)
        j["dloud_db"] = round(c["active_rms_dbfs"] - p["active_rms_dbfs"], 2)
        jumps.append(j)
    ck = click_scan(y, sr, segs)
    # style clusters from [f0 median, centroid, loudness, f0 std]
    X = [[r["f0_median"], r["centroid_hz"], r["active_rms_dbfs"], r["f0_std"] or 0] for r in rows if r["f0_median"] and r["centroid_hz"]]
    ncl, sil = kmeans_1d_or_nd(X) if len(X) >= 4 else (1, None)
    summ = dict(
        n_segments=len(rows),
        f0_track_median_hz=None if f0_track is None else round(f0_track, 1),
        f0_segment_min_hz=round(min(f0s), 1) if f0s else None,
        f0_segment_max_hz=round(max(f0s), 1) if f0s else None,
        f0_spread_hz=round(max(f0s) - min(f0s), 1) if f0s else None,
        f0_segment_std_hz=round(float(np.std(f0s)), 2) if f0s else None,
        loud_segment_min_db=round(min(lds), 2) if lds else None,
        loud_segment_max_db=round(max(lds), 2) if lds else None,
        loud_spread_db=round(max(lds) - min(lds), 2) if lds else None,
        segments_flagged_pitch=sum(any(f.startswith("PITCH") for f in r["flags"]) for r in rows),
        segments_flagged_loud=sum(any(f.startswith("LOUD") for f in r["flags"]) for r in rows),
        max_adjacent_f0_jump_hz=max((abs(j.get("df0_hz", 0)) for j in jumps), default=0),
        max_adjacent_loud_jump_db=max((abs(j["dloud_db"]) for j in jumps), default=0),
        click_count=len(ck["clicks"]),
        style_clusters_estimate=ncl,
        style_cluster_silhouette=sil,
    )
    rep["summary"] = summ
    rep["segments"] = rows
    rep["adjacent_jumps"] = jumps
    rep["clicks"] = ck

    # voice vs bgm balance
    if a.voice_stem:
        v = load(a.voice_stem)
        n = min(len(v), len(y))
        v = v[:n]; m = y[:n]
        hop, win = int(0.02 * sr), int(0.04 * sr)
        fv = frame_db(v, hop, win)
        speech = fv > (fv.max() - 35)
        # estimate bgm = mix - voice (aligned); if lengths differ, assume same start
        resid = m - v
        fm = frame_db(m, hop, win)
        fr = frame_db(resid, hop, win)
        L = min(len(fv), len(fr))
        sp = speech[:L]
        def pw(fdb, mask):
            return float(10 * np.log10(np.mean(10 ** (fdb[mask] / 10)) + 1e-20)) if mask.any() else None
        vs = pw(fv[:L], sp)
        bs = pw(fr[:L], sp)
        pauses = ~sp
        bp = pw(fr[:L], pauses)
        rep["balance"] = dict(voice_active_db=None if vs is None else round(vs, 2),
                              bgm_under_voice_db=None if bs is None else round(bs, 2),
                              voice_minus_bgm_db=None if (vs is None or bs is None) else round(vs - bs, 2),
                              bgm_in_pauses_db=None if bp is None else round(bp, 2))

    # ---------- print ----------
    P = print
    P("=" * 100)
    P(f"AUDIO QC REPORT  {a.label}  {a.audio}")
    P("=" * 100)
    st = info.get("streams", [{}])
    P(f"duration {dur:.2f}s | " + " ".join(f"{s.get('codec_name')} {s.get('sample_rate')}Hz {s.get('channels')}ch" for s in st if 'codec_name' in s))
    if "container" in rep:
        c = rep["container"]
        P(f"container: double_wrapped={c.get('double_wrapped')} extra_chunks={c.get('extra_chunks')} trailing={c.get('trailing_bytes')} -> {'DIRTY (unwrap!)' if c.get('dirty') else 'clean'}")
    lo = rep["loudness"]
    P(f"integrated {lo.get('lufs_i')} LUFS | LRA {lo.get('lra')} LU | true peak {lo.get('true_peak_dbfs')} dBFS | sample peak {rep['sample_peak_dbfs']} dBFS | DC {rep['dc_offset']}")
    P(f"segmentation: {rep['segmentation']}  -> {len(rows)} segments")
    P("-" * 100)
    P(f"{'#':>3} {'start':>8} {'end':>8} {'F0med':>7} {'dF0':>6} {'F0std':>6} {'centr':>6} {'RMSdB':>7} {'dLd':>6} {'LUFS':>7} {'timb':>5}  flags  text")
    for r in rows:
        P(f"{r['index']:>3} {r['start']:8.2f} {r['end']:8.2f} "
          f"{(r['f0_median'] if r['f0_median'] is not None else float('nan')):7.1f} "
          f"{r.get('f0_dev_hz', float('nan')):6.1f} "
          f"{(r['f0_std'] if r['f0_std'] is not None else float('nan')):6.1f} "
          f"{(r['centroid_hz'] if r['centroid_hz'] is not None else float('nan')):6.0f} "
          f"{r['active_rms_dbfs']:7.2f} {r.get('loud_dev_db', float('nan')):6.2f} "
          f"{(r['lufs'] if r['lufs'] is not None else float('nan')):7.2f} "
          f"{r.get('timbre_dist', float('nan')):5.2f}  {','.join(r['flags']) or 'ok':<14} {r['text']}")
    P("-" * 100)
    for k, v in summ.items():
        P(f"  {k}: {v}")
    P(f"  clicks/pops detected: {len(ck['clicks'])}" + ("" if not ck["clicks"] else "  at " + ", ".join(f"{c['time']}s(jump {c['jump']})" for c in ck["clicks"][:30])))
    if "balance" in rep:
        P(f"  voice/BGM balance: {rep['balance']}")
    verdict_flags = []
    if summ["segments_flagged_pitch"]:
        verdict_flags.append(f"{summ['segments_flagged_pitch']} segment(s) pitch drift > {a.pitch_tol} Hz")
    if summ["segments_flagged_loud"]:
        verdict_flags.append(f"{summ['segments_flagged_loud']} segment(s) loudness jump > {a.loud_tol} dB")
    if summ["click_count"]:
        verdict_flags.append(f"{summ['click_count']} click/pop impulse(s)")
    if rep.get("container", {}).get("dirty"):
        verdict_flags.append("dirty WAV container")
    rep["acoustic_verdict"] = "PASS" if not verdict_flags else "CHECK: " + "; ".join(verdict_flags)
    P(f"ACOUSTIC VERDICT: {rep['acoustic_verdict']}")
    cli = a.gemini_cli or GEMINI
    if not a.no_ai and not (cli and os.path.exists(cli)):
        P("-" * 100)
        P("PERCEPTUAL AI SELF-LISTENING: skipped (no Gemini CLI configured; pass --gemini-cli or set GEMINI_CLI)")
    elif not a.no_ai:
        prompt = AI_PROMPT.replace("{PRONUNCIATION_RULES}", "")
        if a.pronunciation_rules:
            rules = open(a.pronunciation_rules, encoding="utf-8").read().strip()
            prompt = AI_PROMPT.replace("{PRONUNCIATION_RULES}", "\n   Required pronunciations for this project:\n" + rules)
        P("-" * 100)
        P("PERCEPTUAL AI SELF-LISTENING (Gemini):")
        txt = ai_listen(a.audio, a.ai_out, cli=cli, prompt=prompt)
        rep["ai_listening"] = txt
        P(txt)
    if a.json:
        json.dump(rep, open(a.json, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        P(f"[json saved] {a.json}")

if __name__ == "__main__":
    main()
