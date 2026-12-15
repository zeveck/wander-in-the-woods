#!/usr/bin/env python3
"""Tune the speech pips and the find chime to C major pentatonic.

For each pip (game/assets/audio/pips/*.mp3) and the find chime
(game/assets/audio/sfx/find-chime.mp3) this estimates the fundamental pitch
(YIN-style difference function on the decoded audio, via ffmpeg + numpy) and
works out the playback rate that moves it to the nearest note of C major
pentatonic (C D E G A). The find chime gets seven rates, one pentatonic step
each, one per friend. Every audio file's duration goes in too.

Writes game/data/audio.json:
  { "pips": {name: rate}, "pitch": {name: {"hz", "note", "target_hz"}},
    "chime": {friend: rate}, "files": {"music/title.mp3": seconds, ...} }

Usage: python3 tools/tune.py
"""
import json
import math
import os
import subprocess
import sys

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, "game", "assets", "audio")
OUT = os.path.join(ROOT, "game", "data", "audio.json")
SR = 44100
PENTA = [0, 2, 4, 7, 9]  # C D E G A (semitones above C)
NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
# Find chime: one pentatonic step per friend, centred on the chime's own note
# (lowest for Eeyore, highest for Piglet). Roo shares Kanga's.
CHIME_STEPS = {"eeyore": -3, "pooh": -2, "kanga": -1, "rabbit": 0,
               "owl": 1, "tigger": 2, "piglet": 3}


def decode(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR),
         "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


def duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", path], capture_output=True, text=True).stdout
    return round(float(out.strip()), 3)


def yin_frame(frame, fmin=60.0, fmax=3000.0, thresh=0.15):
    """Return (f0, clarity) for one frame using YIN's cumulative mean normalized difference."""
    tmin, tmax = int(SR / fmax), int(SR / fmin)
    n = len(frame) - tmax
    if n <= 0:
        return None, 0.0
    x = frame - frame.mean()
    # difference function d(tau) = sum (x[i] - x[i+tau])^2 via FFT autocorrelation
    size = 1 << int(math.ceil(math.log2(len(x) * 2)))
    fa = np.fft.rfft(x[:n], size)
    fx = np.fft.rfft(x, size)
    acf = np.fft.irfft(np.conj(fa) * fx, size)[:tmax + 1]  # sum_{i<n} x[i] x[i+tau]
    cum = np.cumsum(x * x)
    energy0 = cum[n - 1]
    d = np.empty(tmax + 1)
    d[0] = 0.0
    for tau in range(1, tmax + 1):
        e1 = cum[tau + n - 1] - cum[tau - 1]
        d[tau] = energy0 + e1 - 2 * acf[tau]
    cmnd = np.ones_like(d)
    running = np.cumsum(d[1:])
    cmnd[1:] = d[1:] * np.arange(1, tmax + 1) / np.maximum(running, 1e-12)
    tau = None
    for t in range(tmin, tmax):
        if cmnd[t] < thresh:
            while t + 1 < tmax and cmnd[t + 1] < cmnd[t]:
                t += 1
            tau = t
            break
    if tau is None:
        t = tmin + int(np.argmin(cmnd[tmin:tmax]))
        if cmnd[t] > 0.4:
            return None, 0.0
        tau = t
    # parabolic interpolation
    if 1 <= tau < tmax:
        a, b, c = cmnd[tau - 1], cmnd[tau], cmnd[tau + 1]
        den = a - 2 * b + c
        shift = 0.5 * (a - c) / den if abs(den) > 1e-12 else 0.0
    else:
        shift = 0.0
    return SR / (tau + shift), 1.0 - cmnd[tau]


def estimate_f0(x):
    """Median f0 over the loud, steady part of the note."""
    win = 2048
    hop = 512
    env = np.array([np.sqrt(np.mean(x[i:i + win] ** 2))
                    for i in range(0, max(1, len(x) - win), hop)])
    if not len(env):
        return None
    peak = env.max()
    picks = []
    start_skip = 2  # skip the very attack (noisy)
    for k, e in enumerate(env):
        if k < start_skip or e < peak * 0.2:
            continue
        f0, clar = yin_frame(x[k * hop:k * hop + win])
        if f0:
            picks.append((f0, clar))
    if not picks:  # very short sounds: use everything
        for k in range(len(env)):
            f0, clar = yin_frame(x[k * hop:k * hop + win])
            if f0:
                picks.append((f0, clar))
    if not picks:
        return None
    f = np.array([p[0] for p in picks])
    # fold octave errors towards the median
    med = np.median(f)
    f = f * 2.0 ** np.round(np.log2(med / f))
    return float(np.median(f))


def midi(hz):
    return 69 + 12 * math.log2(hz / 440.0)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def nearest_penta(m):
    best = None
    for octave in range(0, 11):
        for s in PENTA:
            cand = 12 * octave + s
            if best is None or abs(cand - m) < abs(best - m):
                best = cand
    return best


def penta_step(base, steps):
    """Move `steps` pentatonic notes from a pentatonic midi note."""
    notes = [12 * o + s for o in range(0, 11) for s in PENTA]
    i = notes.index(base)
    return notes[i + steps]


def name(m):
    m = int(round(m))
    return f"{NAMES[m % 12]}{m // 12 - 1}"


def main():
    data = {"key": "C major pentatonic", "pips": {}, "pitch": {}, "chime": {},
            "files": {}}
    pip_dir = os.path.join(AUDIO, "pips")
    targets = [(os.path.splitext(f)[0], os.path.join(pip_dir, f))
               for f in sorted(os.listdir(pip_dir)) if f.endswith(".mp3")]
    chime = os.path.join(AUDIO, "sfx", "find-chime.mp3")
    for key, path in targets + [("find-chime", chime)]:
        f0 = estimate_f0(decode(path))
        if not f0:
            print(f"{key}: no pitch found, rate 1", file=sys.stderr)
            if key != "find-chime":
                data["pips"][key] = 1.0
            continue
        m = midi(f0)
        t = nearest_penta(m)
        rate = round(hz(t) / f0, 4)
        data["pitch"][key] = {"hz": round(f0, 2), "note": name(m),
                              "cents": round((m - round(m)) * 100),
                              "target": name(t), "target_hz": round(hz(t), 2)}
        if key == "find-chime":
            for friend, st in CHIME_STEPS.items():
                data["chime"][friend] = round(hz(penta_step(t, st)) / f0, 4)
            data["chime"]["roo"] = data["chime"]["kanga"]
        else:
            data["pips"][key] = rate
        print(f"{key:14s} {f0:8.2f} Hz  {name(m):4s} -> {name(t):4s} rate {rate}")
    for sub in sorted(os.listdir(AUDIO)):
        d = os.path.join(AUDIO, sub)
        if not os.path.isdir(d):
            continue
        for f in sorted(os.listdir(d)):
            if f.endswith(".mp3"):
                data["files"][f"{sub}/{f}"] = duration(os.path.join(d, f))
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w") as fh:
        json.dump(data, fh, indent=1)
    print(f"wrote {OUT}: {len(data['pips'])} pips, {len(data['chime'])} chime rates, "
          f"{len(data['files'])} files")


if __name__ == "__main__":
    main()
