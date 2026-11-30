"""Original 8:30 procedural score + synchronized foley for 'The 30-Meter Secret Inside Giza'."""
import json, os, sys
from pathlib import Path
import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
LIB = Path(os.environ.get("LIB", "/home/antigravity/lemo-opuscar"))
sys.path.insert(0, str(LIB / "core" / "audio"))
import sfx

SR = sfx.SR
rng = np.random.default_rng(2560)


def midi_hz(m):
    return 440.0 * (2.0 ** ((m - 69) / 12.0))


def rhodes_note(freq, dur, vel=0.5):
    tt = sfx.t_(dur)
    # Warm electric piano: fundamental + gentle bell 2nd/3rd transient
    env = np.minimum(1.0, tt / 0.012) * np.exp(-tt / max(0.35, dur * 0.55))
    bell = np.sin(2 * np.pi * freq * 3.0 * tt) * np.exp(-tt / 0.07) * 0.22
    body = np.sin(2 * np.pi * freq * tt) + 0.18 * np.sin(2 * np.pi * freq * 2.0 * tt) * np.exp(-tt / 0.22)
    return (body + bell) * env * vel * 0.45


def marimba_note(freq, dur=0.28, vel=0.45):
    tt = sfx.t_(dur)
    env = np.minimum(1.0, tt / 0.004) * np.exp(-tt / 0.09)
    x = np.sin(2 * np.pi * freq * tt) + 0.25 * np.sin(2 * np.pi * freq * 4.0 * tt) * np.exp(-tt / 0.025)
    return x * env * vel * 0.5


def warm_bass(freq, dur, vel=0.45):
    # Keep 2nd & 3rd harmonics so bass speaks on small speakers without sub-rumble overload
    tt = sfx.t_(dur)
    env = np.minimum(1.0, tt / 0.015) * np.exp(-tt / max(0.25, dur * 0.65))
    x = (0.72 * np.sin(2 * np.pi * freq * tt)
         + 0.34 * np.sin(2 * np.pi * freq * 2.0 * tt)
         + 0.12 * np.sin(2 * np.pi * freq * 3.0 * tt))
    return x * env * vel * 0.42


def brush_click(vel=0.25):
    d = 0.045
    return sfx.norm(sfx.bp(sfx.noise(d), 2200, 6800)) * sfx.env_exp(d, 0.012) * vel


def muon_ping(v=0.6):
    d = 0.55
    tt = sfx.t_(d)
    x = (np.sin(2 * np.pi * 1760 * tt) * np.exp(-tt / 0.12)
         + 0.45 * np.sin(2 * np.pi * 2637 * tt) * np.exp(-tt / 0.07))
    return sfx.norm(x) * v


def badge_drop(v=0.65):
    d = 0.22
    tt = sfx.t_(d)
    f = 720 - 440 * (tt / d)
    return sfx.norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * sfx.env_exp(d, 0.08)) * v


def electric_zap(v=0.55):
    d = 0.55
    tt = sfx.t_(d)
    saw = 2.0 * ((tt * 120 * (1 + 0.15 * np.sin(2 * np.pi * 19 * tt))) % 1.0) - 1.0
    x = sfx.bp(saw + sfx.noise(d) * 0.5, 900, 4800) * np.sin(np.pi * tt / d)
    return sfx.norm(x) * v


def clay_clink(v=0.65):
    d = 0.32
    tt = sfx.t_(d)
    x = (np.sin(2 * np.pi * 1480 * tt) * np.exp(-tt / 0.06)
         + 0.6 * np.sin(2 * np.pi * 2210 * tt) * np.exp(-tt / 0.045)
         + sfx.hp(sfx.noise(d), 2400) * np.exp(-tt / 0.008) * 0.5)
    return sfx.norm(x) * v


def paper_rustle(v=0.45):
    d = 0.36
    tt = sfx.t_(d)
    return sfx.norm(sfx.bp(sfx.noise(d), 1400, 5200)) * np.sin(np.pi * tt / d) ** 1.5 * v


def servo_whirr(v=0.45):
    d = 0.65
    tt = sfx.t_(d)
    f = 340 + 180 * np.sin(np.pi * tt / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + sfx.bp(sfx.noise(d), 1500, 3500) * 0.25
    return sfx.norm(x * np.sin(np.pi * tt / d)) * v


def main():
    ev_path = HERE / "events.json"
    data = json.loads(ev_path.read_text())
    dur = float(data["dur"])
    events = data.get("events", [])

    n_samp = int(round(dur * SR))
    music = np.zeros((n_samp, 2), dtype=np.float64)
    amb = np.zeros((n_samp, 2), dtype=np.float64)
    foley = np.zeros((n_samp, 2), dtype=np.float64)

    # 1. Soft atmospheric room/desert ambience bed across entire film
    wind_l = sfx.lp(sfx.brown(dur), 320) * 0.045
    wind_r = sfx.lp(sfx.brown(dur), 340) * 0.045
    amb[:, 0] += wind_l[:n_samp]
    amb[:, 1] += wind_r[:n_samp]

    # 2. Original section-driven minimalist indie-suspense score (no generic piano & strings!)
    # Harmonic progressions (D minor / Dorian mystery -> warm F/Bb major lift in Tavern -> deep D minor resolve)
    sections = [
        (0.0,   20.0,  104, [[50, 57, 60, 64], [48, 55, 60, 62]], "hook"),
        (20.0,  110.0, 108, [[50, 57, 60, 64], [53, 57, 60, 64], [48, 55, 59, 62], [45, 52, 57, 60]], "inquisitive"),
        (110.0, 200.0, 112, [[50, 57, 62, 65], [46, 53, 57, 62], [48, 55, 60, 64], [45, 52, 57, 61]], "driving"),
        (200.0, 290.0, 106, [[53, 57, 60, 64], [55, 59, 62, 67], [50, 57, 60, 64], [48, 55, 60, 64]], "warm"),
        (290.0, 380.0, 100, [[50, 57, 60, 64], [48, 55, 59, 62], [46, 53, 57, 60], [45, 52, 57, 60]], "nile"),
        (380.0, 470.0, 116, [[50, 57, 61, 64], [46, 53, 58, 62], [48, 55, 59, 62], [45, 52, 56, 61]], "suspense"),
        (470.0, 510.0, 92,  [[50, 57, 62, 66], [53, 57, 60, 64], [48, 55, 60, 64], [50, 57, 62, 66]], "resolve"),
    ]

    for (t0, t1, bpm, chords, mood) in sections:
        beat = 60.0 / bpm
        bar = beat * 4.0
        t = t0
        bar_i = 0
        while t < t1 - 0.1:
            ch = chords[bar_i % len(chords)]
            # Warm Rhodes chord on bar downbeat
            vel = 0.24 if mood in ("hook", "resolve") else 0.20
            for j, note in enumerate(ch):
                pan = -0.35 + 0.7 * (j / max(1, len(ch) - 1))
                sfx.add(music, rhodes_note(midi_hz(note), min(bar * 0.95, t1 - t), vel), t + j * 0.012, 0.55, pan)

            # Warm bass root on beats 1 and 3 (above MIDI 45, with 2nd/3rd harmonics)
            bass_m = ch[0]
            sfx.add(music, warm_bass(midi_hz(bass_m), beat * 1.6, 0.35), t, 0.55, 0.0)
            if t + beat * 2 < t1:
                sfx.add(music, warm_bass(midi_hz(bass_m + (7 if bar_i % 2 else 0)), beat * 1.4, 0.28), t + beat * 2, 0.50, 0.0)

            # Muted marimba ostinato (skip on final resolve for calm open breath)
            if mood != "resolve":
                steps = 8 if mood in ("driving", "suspense") else 4
                step_dt = bar / steps
                for st in range(steps):
                    st_t = t + st * step_dt
                    if st_t >= t1:
                        break
                    m_note = ch[(st + bar_i) % len(ch)] + 12
                    if mood == "hook" and st % 2 == 1:
                        continue
                    pan = -0.25 if st % 2 == 0 else 0.25
                    sfx.add(music, marimba_note(midi_hz(m_note), 0.24, 0.22), st_t, 0.50, pan)

            # Light brushed percussion on beats 2 & 4
            if mood not in ("hook", "resolve"):
                for b_off in (1, 3):
                    bt = t + b_off * beat
                    if bt < t1:
                        sfx.add(music, brush_click(0.18), bt, 0.45, 0.15 if b_off == 1 else -0.15)

            t += bar
            bar_i += 1

    # 3. Apply true dead-air hard-cut silences to music (including tails!) on every silence window
    silences = [e for e in events if e.get("type") == "silence_start"]
    for s_ev in silences:
        s0 = int(round(s_ev["t"] * SR))
        s1 = int(round(s_ev["t1"] * SR))
        fade = int(0.025 * SR)
        if s0 < n_samp:
            music[max(0, s0 - fade):min(n_samp, s0), :] *= np.linspace(1, 0, min(n_samp, s0) - max(0, s0 - fade))[:, None]
            music[s0:min(n_samp, s1), :] = 0.0
            if s1 + fade < n_samp:
                music[s1:s1 + fade, :] *= np.linspace(0, 1, fade)[:, None]

    # 4. Trigger synchronized tactile foley from events.json
    for e in events:
        et = float(e["t"])
        kind = e.get("type", "")
        if kind == "sub_boom":
            sfx.add(foley, sfx.thump(0.85, 54), et, 0.85, 0.0)
        elif kind == "hit_low":
            sfx.add(foley, sfx.thump(0.75, 68), et, 0.75, 0.0)
        elif kind == "muon_ping":
            sfx.add(foley, muon_ping(0.55), et, 0.65, 0.15)
        elif kind == "badge_drop":
            sfx.add(foley, badge_drop(0.65), et, 0.70, 0.25)
        elif kind == "pop":
            sfx.add(foley, sfx.pop(0.55), et, 0.55, -0.1)
        elif kind == "stamp":
            sfx.add(foley, sfx.thump(0.7, 92), et, 0.70, 0.0)
            sfx.add(foley, sfx.clack(0.9, 0.5), et, 0.50, 0.1)
        elif kind == "whoosh":
            sfx.add(foley, sfx.whoosh(0.32, 0.5), et, 0.55, 0.0)
        elif kind == "thud":
            sfx.add(foley, sfx.thump(0.8, 60), et, 0.75, 0.0)
        elif kind == "electric":
            sfx.add(foley, electric_zap(0.5), et, 0.60, 0.0)
        elif kind == "clink":
            sfx.add(foley, clay_clink(0.65), et, 0.70, 0.0)
        elif kind == "paper":
            sfx.add(foley, paper_rustle(0.55), et, 0.60, 0.2)
        elif kind == "servo":
            sfx.add(foley, servo_whirr(0.5), et, 0.55, 0.0)
        elif kind == "ding":
            sfx.add(foley, sfx.ding(0.6), et, 0.65, 0.0)

    # 5. Master balance + gentle stereo limiting before two-pass loudnorm in mux.sh
    mix = (music * 0.58 + amb * 0.45 + foley * 0.72) * 2.8
    # Fade in first 0.2s and fade out last 1.8s cleanly
    fi = int(0.2 * SR)
    fo = int(1.8 * SR)
    mix[:fi] *= np.linspace(0, 1, fi)[:, None]
    mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
    mix[:, 0] = sfx.limit(mix[:, 0], ceil=0.88)
    mix[:, 1] = sfx.limit(mix[:, 1], ceil=0.88)

    out_dir = HERE / "out"
    out_dir.mkdir(exist_ok=True)
    out_wav = out_dir / "mix.wav"
    sf.write(out_wav, mix.astype(np.float32), SR)
    print(f"wrote {out_wav} ({dur:.1f}s, peak={np.abs(mix).max():.3f})")


if __name__ == "__main__":
    main()
