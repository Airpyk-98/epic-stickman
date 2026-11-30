"""Voice-over + crisp tactile foley mix (no background music) for 'The 30-Meter Secret Inside Giza'."""
import json, os, sys
from pathlib import Path
import numpy as np
import soundfile as sf
import soxr

HERE = Path(__file__).resolve().parent
LIB = Path(os.environ.get("LIB", "/home/antigravity/lemo-opuscar"))
sys.path.insert(0, str(LIB / "core" / "audio"))
import sfx

SR = sfx.SR


def muon_ping(v=0.45):
    d = 0.45
    tt = sfx.t_(d)
    x = (np.sin(2 * np.pi * 1760 * tt) * np.exp(-tt / 0.10)
         + 0.40 * np.sin(2 * np.pi * 2637 * tt) * np.exp(-tt / 0.06))
    return sfx.norm(x) * v


def badge_drop(v=0.50):
    d = 0.20
    tt = sfx.t_(d)
    f = 700 - 420 * (tt / d)
    return sfx.norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * sfx.env_exp(d, 0.07)) * v


def electric_zap(v=0.40):
    d = 0.42
    tt = sfx.t_(d)
    saw = 2.0 * ((tt * 120 * (1 + 0.15 * np.sin(2 * np.pi * 19 * tt))) % 1.0) - 1.0
    x = sfx.bp(saw + sfx.noise(d) * 0.45, 900, 4800) * np.sin(np.pi * tt / d)
    return sfx.norm(x) * v


def clay_clink(v=0.50):
    d = 0.28
    tt = sfx.t_(d)
    x = (np.sin(2 * np.pi * 1480 * tt) * np.exp(-tt / 0.055)
         + 0.55 * np.sin(2 * np.pi * 2210 * tt) * np.exp(-tt / 0.04)
         + sfx.hp(sfx.noise(d), 2400) * np.exp(-tt / 0.008) * 0.45)
    return sfx.norm(x) * v


def paper_rustle(v=0.38):
    d = 0.30
    tt = sfx.t_(d)
    return sfx.norm(sfx.bp(sfx.noise(d), 1400, 5200)) * np.sin(np.pi * tt / d) ** 1.5 * v


def servo_whirr(v=0.36):
    d = 0.50
    tt = sfx.t_(d)
    f = 340 + 160 * np.sin(np.pi * tt / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.45 + sfx.bp(sfx.noise(d), 1500, 3500) * 0.22
    return sfx.norm(x * np.sin(np.pi * tt / d)) * v


def main():
    ev_path = HERE / "events.json"
    data = json.loads(ev_path.read_text(encoding="utf-8"))
    dur = float(data["dur"])
    events = data.get("events", [])
    lines = json.loads((HERE / "voice" / "lines.json").read_text(encoding="utf-8"))
    wav_dir = HERE / "voice" / "wavs"

    n_samp = int(round(dur * SR))
    voice = np.zeros((n_samp, 2), dtype=np.float64)
    foley = np.zeros((n_samp, 2), dtype=np.float64)
    amb = np.zeros((n_samp, 2), dtype=np.float64)

    # 1. Ultra-subtle studio room tone only (NO background music!)
    amb[:, 0] = sfx.lp(sfx.brown(dur), 260)[:n_samp] * 0.006
    amb[:, 1] = sfx.lp(sfx.brown(dur), 280)[:n_samp] * 0.006

    # 2. Voice-over track: resample 24kHz -> 48kHz, high-pass rumble cut, warm broadcast compression
    for L in lines:
        wf = wav_dir / f"{L['id']}.wav"
        a, sr = sf.read(wf, dtype="float32")
        if a.ndim > 1:
            a = a.mean(axis=1)
        if sr != SR:
            a = soxr.resample(a, sr, SR)
        # Gentle 80Hz high-pass + smooth peak/RMS leveling per line
        a = sfx.hp(a, 80, o=2)
        rms = float(np.sqrt(np.mean(a * a)) + 1e-9)
        a = a * (0.14 / rms)
        a = sfx.compress(a, thr=0.22, ratio=3.2, att=0.004, rel=0.09)
        a = sfx.limit(a, ceil=0.82)
        # Soft 10ms fade-in/out to prevent clicks
        f_len = min(int(0.01 * SR), len(a) // 4)
        if f_len > 0:
            a[:f_len] *= np.linspace(0, 1, f_len)
            a[-f_len:] *= np.linspace(1, 0, f_len)

        # Ensure clip never bleeds past its beat end window
        max_len = int(round((float(L["t1"]) - float(L["t0"])) * SR))
        if len(a) > max_len > int(0.5 * SR):
            a = a[:max_len]
            tail = min(int(0.05 * SR), len(a) // 4)
            a[-tail:] *= np.linspace(1, 0, tail)

        sfx.add(voice, a, float(L["t0"]), gain=1.0, pan=0.0)

    # 3. Crisp, subtle synchronized foley cues (ducked gently beneath voice)
    for e in events:
        et = float(e["t"])
        kind = e.get("type", "")
        if kind == "sub_boom":
            sfx.add(foley, sfx.thump(0.55, 54), et, 0.45, 0.0)
        elif kind == "hit_low":
            sfx.add(foley, sfx.thump(0.45, 68), et, 0.35, 0.0)
        elif kind == "muon_ping":
            sfx.add(foley, muon_ping(0.45), et, 0.28, 0.12)
        elif kind == "badge_drop":
            sfx.add(foley, badge_drop(0.45), et, 0.30, 0.20)
        elif kind == "pop":
            sfx.add(foley, sfx.pop(0.35), et, 0.22, -0.08)
        elif kind == "stamp":
            sfx.add(foley, sfx.thump(0.45, 92), et, 0.32, 0.0)
            sfx.add(foley, sfx.clack(0.9, 0.35), et, 0.22, 0.1)
        elif kind == "whoosh":
            sfx.add(foley, sfx.whoosh(0.28, 0.35), et, 0.25, 0.0)
        elif kind == "thud":
            sfx.add(foley, sfx.thump(0.50, 60), et, 0.32, 0.0)
        elif kind == "electric":
            sfx.add(foley, electric_zap(0.38), et, 0.28, 0.0)
        elif kind == "clink":
            sfx.add(foley, clay_clink(0.48), et, 0.34, 0.0)
        elif kind == "paper":
            sfx.add(foley, paper_rustle(0.38), et, 0.30, 0.18)
        elif kind == "servo":
            sfx.add(foley, servo_whirr(0.35), et, 0.28, 0.0)
        elif kind == "ding":
            sfx.add(foley, sfx.ding(0.42), et, 0.30, 0.0)

    # 4. Master balance: clean voice-first mix (NO background music!)
    mix = voice * 0.92 + foley * 0.48 + amb
    fi = int(0.15 * SR)
    fo = int(1.2 * SR)
    mix[:fi] *= np.linspace(0, 1, fi)[:, None]
    mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
    mix[:, 0] = sfx.limit(mix[:, 0], ceil=0.88)
    mix[:, 1] = sfx.limit(mix[:, 1], ceil=0.88)

    out_dir = HERE / "out"
    out_dir.mkdir(exist_ok=True)
    out_wav = out_dir / "mix.wav"
    sf.write(out_wav, mix.astype(np.float32), SR)
    print(f"wrote voice+foley {out_wav} ({dur:.1f}s, peak={np.abs(mix).max():.3f}, music=NONE)")


if __name__ == "__main__":
    main()
