"""Builds the soundtrack of each promo: an original synthesized beat, sound
effects timed to the animation, and (for the Russian cut) the voice-over with
the music ducked underneath it.

Usage:  python scripts/make_audio.py [fr] [ru] [ru-novo]   (ru-novo = Russian cut without voice-over)
Needs:  numpy, scipy, pyloudnorm, and ffmpeg on PATH.

Cue times mirror the frame numbers in src/config.ts (30 fps): keep both in sync.
"""

import subprocess
import sys
from pathlib import Path

import numpy as np
import pyloudnorm
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100
ROOT = Path(__file__).resolve().parent.parent
rng = np.random.default_rng(7)


def f2s(frame: float) -> float:
    return frame / 30.0


def note(name: str) -> float:
    names = {"C": -9, "C#": -8, "D": -7, "D#": -6, "E": -5, "F": -4, "F#": -3,
             "G": -2, "G#": -1, "A": 0, "A#": 1, "B": 2}
    pitch, octave = name[:-1], int(name[-1])
    return 440.0 * 2 ** ((names[pitch] + 12 * (octave - 4)) / 12)


def tvec(dur: float) -> np.ndarray:
    return np.arange(int(dur * SR)) / SR


def lp(x, cutoff, order=2):
    return sosfilt(butter(order, cutoff, "low", fs=SR, output="sos"), x)


def hp(x, cutoff, order=2):
    return sosfilt(butter(order, cutoff, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


class Bus:
    def __init__(self, dur: float):
        self.buf = np.zeros((int(dur * SR) + SR, 2))

    def add(self, sig, t0, gain=1.0, pan=0.0):
        if t0 < 0:
            sig = sig[int(-t0 * SR):]
            t0 = 0
        i = int(t0 * SR)
        n = min(len(sig), len(self.buf) - i)
        if n <= 0:
            return
        if sig.ndim == 1:
            a = (pan + 1) * np.pi / 4
            sig = np.stack([sig * np.cos(a), sig * np.sin(a)], 1) * np.sqrt(2)
        self.buf[i:i + n] += sig[:n] * gain


# ---------------------------------------------------------------- instruments

def kick(level=1.0):
    t = tvec(0.45)
    f = 44 + 110 * np.exp(-t / 0.028)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)
    s += rng.standard_normal(len(t)) * np.exp(-t / 0.002) * 0.25
    return np.tanh(1.8 * s) * 0.8 * level


def hat(open_=False):
    t = tvec(0.25 if open_ else 0.06)
    s = hp(rng.standard_normal(len(t)), 7000, 4) * np.exp(-t / (0.09 if open_ else 0.018))
    return s * (0.22 if open_ else 0.16)


def clap():
    t = tvec(0.3)
    env = np.exp(-t / 0.11)
    for k in (0.0, 0.011, 0.022):
        env += 0.7 * np.exp(-np.clip(t - k, 0, None) / 0.006) * (t >= k)
    s = bp(rng.standard_normal(len(t)), 900, 5000) * env
    return s * 0.35


def sub(freq, dur):
    t = tvec(dur)
    env = np.minimum(1, t / 0.006) * np.minimum(1, (dur - t) / 0.03)
    s = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(4 * np.pi * freq * t)
    return np.tanh(1.4 * s) * env * 0.55


def pad(freqs, dur, attack=0.35, release=0.5, cutoff=1600):
    t = tvec(dur + release)
    out = np.zeros(len(t))
    for f in freqs:
        for det in (-0.12, 0.0, 0.11):
            ff = f * 2 ** (det / 12)
            ph = rng.random()
            out += 2 * ((ff * t + ph) % 1) - 1
    out = lp(out / (len(freqs) * 3), cutoff, 2)
    env = np.minimum(1, t / attack) * np.where(t > dur, np.exp(-(t - dur) / (release / 3)), 1)
    return out * env * 0.5


def pluck(freq, dur=0.35):
    t = tvec(dur)
    s = (np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(4 * np.pi * freq * t)
         + 0.12 * np.sin(6 * np.pi * freq * t))
    return s * np.exp(-t / 0.09) * np.minimum(1, t / 0.002) * 0.22


# ---------------------------------------------------------------- sound effects

def whoosh(dur=0.45, rising=True):
    t = tvec(dur)
    x = rng.standard_normal(len(t))
    out = np.zeros(len(t))
    chunks = 24
    edges = np.linspace(0, len(t), chunks + 1).astype(int)
    for c in range(chunks):
        p = c / (chunks - 1)
        centre = 300 * (14 ** (p if rising else 1 - p))
        a, b = edges[c], edges[c + 1]
        seg = bp(x[max(0, a - 2048):b], centre * 0.6, min(centre * 1.7, 18000))
        out[a:b] = seg[-(b - a):]
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return out * env * 0.5


def riser(dur):
    t = tvec(dur)
    p = t / dur
    noise = hp(rng.standard_normal(len(t)), 2500) * p ** 2 * 0.25
    f = 180 * 2 ** (2.2 * p)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * (6 + 18 * p) * t))
    return (noise + tone * 0.12 * p ** 1.5) * 0.9


def impact():
    t = tvec(1.4)
    f = 38 + 70 * np.exp(-t / 0.05)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.45)
    hiss = lp(rng.standard_normal(len(t)), 5000) * np.exp(-t / 0.25) * 0.35
    return np.tanh(1.5 * (boom + hiss)) * 0.75


def crash():
    t = tvec(1.6)
    return hp(rng.standard_normal(len(t)), 5000, 2) * np.exp(-t / 0.5) * 0.12


def glitch(dur=0.45):
    t = tvec(dur)
    out = np.zeros(len(t))
    pos = 0
    while pos < len(t):
        n = int(SR * rng.uniform(0.012, 0.035))
        if rng.random() < 0.65:
            f = rng.uniform(500, 3200)
            tt = np.arange(n) / SR
            blip = np.sign(np.sin(2 * np.pi * f * tt)) * 0.18
            crushed = np.round(rng.standard_normal(n) * 3) / 3 * 0.08
            out[pos:pos + n] = (blip + crushed)[: len(out) - pos]
        pos += n
    return lp(out, 9000) * 0.55


def pop(freq):
    t = tvec(0.22)
    f = freq * (1 + 0.6 * np.exp(-t / 0.012))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.06)
    s += np.sin(2 * np.pi * np.cumsum(f * 2) / SR) * np.exp(-t / 0.03) * 0.3
    return s * 0.32


# ---------------------------------------------------------------- arrangement

CHORDS = [  # one chord per bar (2 s at 120 bpm)
    ("F2", ["F3", "A3", "C4", "E4"]),
    ("G2", ["G3", "B3", "D4", "G4"]),
    ("A2", ["A3", "C4", "E4", "G4"]),
    ("C3", ["G3", "C4", "E4", "B4"]),
]
BEAT = 0.5


def music(dur, drop, stop, breaks=(), drums=1.0, arp=True):
    """Beat starting at `drop`, silent drums inside `breaks` [(start, end)]."""
    m = Bus(dur)
    # Pad from the very start so the intro is not silent.
    t0 = drop - 4 * BEAT  # one bar of pad before the drop
    bar = 0
    while t0 < stop:
        root, chord = CHORDS[bar % len(CHORDS)]
        bar_len = 4 * BEAT  # 2 s
        m.add(pad([note(n) for n in chord], bar_len, attack=0.25 if t0 >= drop else 0.9), t0, 0.55)
        if t0 >= drop - 1e-6:
            for k in range(8):  # eighth-note sub bass
                m.add(sub(note(root), BEAT / 2 * 0.9), t0 + k * BEAT / 2, 0.8)
            if arp:
                tones = [note(n) * 2 for n in chord]
                for k in range(16):
                    m.add(pluck(tones[(k * 3) % len(tones)]), t0 + k * BEAT / 4, 0.55 if k % 4 else 0.8,
                          pan=0.35 if k % 2 else -0.35)
        t0 += bar_len
        bar += 1

    def in_break(t):
        return any(a <= t < b for a, b in breaks)

    beats = np.arange(drop, stop, BEAT)
    pump = np.ones(len(m.buf))
    for i, b in enumerate(beats):
        if in_break(b):
            continue
        m.add(kick(drums), b)
        # Sidechain-style pump on the pad/bass.
        a = int(b * SR)
        n = min(int(0.3 * SR), len(pump) - a)
        pump[a:a + n] = np.minimum(pump[a:a + n], 1 - 0.55 * np.exp(-np.arange(n) / (0.09 * SR)))
        if i % 2 == 1:
            m.add(clap(), b, drums)
        m.add(hat(), b + BEAT / 2, drums, pan=0.25)
        if i % 4 == 3:
            m.add(hat(True), b + BEAT / 2, drums * 0.8, pan=-0.2)
    m.buf *= pump[:, None]
    return m


def load_voice(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-af",
         "highpass=f=70,equalizer=f=3200:t=q:w=1.2:g=2.5,"
         "acompressor=threshold=-20dB:ratio=3:attack=5:release=90:makeup=2",
         "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True, check=True).stdout
    v = np.frombuffer(raw, np.float32).astype(np.float64)
    return v / (np.abs(v).max() + 1e-9) * 0.9


def envelope(x, attack=0.02, release=0.3):
    level = np.abs(x)
    out = np.zeros_like(level)
    a = np.exp(-1 / (attack * SR))
    r = np.exp(-1 / (release * SR))
    e = 0.0
    for i, v in enumerate(level):  # simple peak follower
        e = a * e + (1 - a) * v if v > e else r * e + (1 - r) * v
        out[i] = e
    return out


def finish(mix, dur, path, lufs=-14.0, fade=0.6):
    mix = mix[: int(dur * SR)]
    n = int(fade * SR)
    mix[-n:] *= np.linspace(1, 0, n)[:, None] ** 2
    meter = pyloudnorm.Meter(SR)
    gain = 10 ** ((lufs - meter.integrated_loudness(mix)) / 20)
    mix = np.tanh(mix * gain * 1.05) / 1.05 * 0.95  # soft limiter
    path.parent.mkdir(parents=True, exist_ok=True)
    wavfile.write(path, SR, (mix * 32767).astype(np.int16))
    print(f"wrote {path} ({dur:.2f}s, {meter.integrated_loudness(mix):.1f} LUFS)")


def build_fr():
    dur = 228 / 30
    drop = f2s(21)
    mus = music(dur, drop, dur, breaks=[(f2s(60), f2s(81))])
    sfx = Bus(dur)
    sfx.add(glitch(0.4), f2s(3), 0.9, -0.2)
    sfx.add(glitch(0.3), f2s(6), 0.8, 0.3)
    sfx.add(whoosh(0.5), f2s(45) - 0.32, 0.9)
    sfx.add(riser(f2s(81 - 60)), f2s(60), 0.9)
    sfx.add(impact(), f2s(81), 0.9)
    sfx.add(whoosh(0.4, rising=False), f2s(135) - 0.15, 0.7)
    sfx.add(crash(), f2s(135), 1.0)
    pops = [note(n) * 2 for n in ("C5", "E5", "G5", "A5", "C6", "E6")]
    chip_at = [21, 27, 28, 30, 22, 25]
    pans = [0.0, 0.6, 0.65, 0.0, -0.65, -0.6]
    for i, (at, pan) in enumerate(sorted(zip(chip_at, pans))):
        sfx.add(pop(pops[i]), f2s(135 + at), 0.8, pan)
    mix = mus.buf * 0.6 + sfx.buf
    finish(mix, dur, ROOT / "public/audio/fr/mix.wav")


def build_ru(with_voice=True):
    dur = 550 / 30
    drop = f2s(42)
    mus = music(dur, drop, f2s(532), breaks=[(f2s(70), f2s(106))], drums=0.8)
    sfx = Bus(dur)
    sfx.add(glitch(0.6), f2s(9), 0.8, -0.2)
    sfx.add(glitch(0.3), f2s(33), 0.7, 0.3)
    sfx.add(whoosh(0.5), f2s(53) - 0.3, 0.8)
    # Riser and crashes are softer when they sit under the voice-over.
    sfx.add(riser(f2s(106 - 70)), f2s(70), 0.45 if with_voice else 0.8)
    sfx.add(impact(), f2s(106), 0.85)
    sfx.add(whoosh(0.4, rising=False), f2s(212) - 0.15, 0.6)
    sfx.add(crash(), f2s(212), 0.6 if with_voice else 0.9)
    pops = [note(n) * 2 for n in ("C5", "E5", "G5", "A5", "C6", "E6")]
    chip_at = [71, 81, 95, 113, 129, 149]
    pans = [0.0, 0.6, 0.65, 0.0, -0.65, -0.6]
    for i, (at, pan) in enumerate(zip(chip_at, pans)):
        sfx.add(pop(pops[i]), f2s(212 + at), 0.6, pan)
    sfx.add(whoosh(0.55, rising=True), f2s(388) - 0.2, 0.6)
    sfx.add(glitch(0.5), f2s(394), 0.6)
    sfx.add(impact(), f2s(417), 0.7)
    sfx.add(crash(), f2s(417), 0.55 if with_voice else 0.8)
    # Final chord ring-out on the end card.
    sfx.add(pad([note(n) for n in ("F3", "A3", "C4", "E4", "G4")], 1.4, attack=0.4, release=1.0), f2s(505), 0.35)

    if not with_voice:
        finish(mus.buf * 0.6 + sfx.buf, dur, ROOT / "public/audio/ru/mix-novo.wav", fade=0.8)
        return

    # Voice-over (Piper TTS, ru_RU-denis-medium), placed on the frames used in src/config.ts.
    voice = Bus(dur)
    vo_starts = [f2s(9), f2s(120), f2s(216), f2s(396)]
    for i, start in enumerate(vo_starts, 1):
        voice.add(load_voice(ROOT / f"public/audio/ru/vo{i}.wav"), start, 1.0)

    env = envelope(voice.buf[:, 0])
    duck = 1 - 0.62 * np.clip(env / 0.35, 0, 1)
    mix = mus.buf * 0.55 * duck[:, None] + sfx.buf * (1 - 0.3 * np.clip(env / 0.35, 0, 1))[:, None] + voice.buf * 1.0
    finish(mix, dur, ROOT / "public/audio/ru/mix.wav", fade=0.8)


if __name__ == "__main__":
    which = sys.argv[1:] or ["fr", "ru", "ru-novo"]
    if "fr" in which:
        build_fr()
    if "ru" in which:
        build_ru()
    if "ru-novo" in which:
        build_ru(with_voice=False)
