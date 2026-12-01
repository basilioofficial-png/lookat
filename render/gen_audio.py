#!/usr/bin/env python3
"""Synthesize the music bed and SFX for the Viking short (no external assets)."""
import numpy as np, wave, os
SR = 44100
rng = np.random.default_rng(3)
OUT = 'work/audio'; os.makedirs(OUT, exist_ok=True)

def save(name, x):
    x = np.clip(x, -1, 1)
    if x.ndim == 1: x = np.stack([x, x], 1)
    with wave.open(f'{OUT}/{name}.wav', 'w') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())

def env(n, a=0.005, r=0.3):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)

def lp(x, k):  # one-pole lowpass
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
    return y

def pluck(freq, dur, bright=0.5):
    n = int(dur * SR); p = int(SR / freq)
    buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * (0.993 + 0.006 * bright)
    return out * env(n, 0.002, dur * 0.6)

def drum(dur=0.5, f=70):
    n = int(dur * SR); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (f * t + 30 * (1 - np.exp(-t * 30)) / 30)) * np.exp(-t * 9)
    return body * 0.9 + rng.normal(0, 1, n) * np.exp(-t * 40) * 0.15

# ---------------- music ----------------
LEN = 59.2; N = int(LEN * SR); mus = np.zeros(N)
bpm = 132; beat = 60 / bpm
D = 146.83
scale = [0, 2, 3, 5, 7, 9, 10, 12, 14, 15]  # D dorian
melody = [0, 2, 4, 2, 3, 2, 0, -1, 0, 4, 5, 4, 3, 2, 1, 0]
def note(deg, octv=1):
    s = scale[deg % 7] + 12 * (deg // 7) if deg >= 0 else scale[deg % 7] - 12
    return D * octv * 2 ** (s / 12)
TENSE = 53.7
t = 0.0; k = 0
while t < TENSE - 0.2:
    b = int(t / beat)
    if b % 2 == 0:  # pluck melody on 8ths, sparse
        x = pluck(note(melody[k % len(melody)], 2), 0.6, 0.6) * 0.22; i = int(t * SR); mus[i:i + len(x)] += x[:max(0, N - i)]; k += 1
    if b % 4 == 0:
        x = pluck(note(0, 1), 1.4, 0.3) * 0.18; i = int(t * SR); mus[i:i + len(x)] += x[:max(0, N - i)]
    if b % 4 in (0, 3):
        x = drum(0.45, 75) * 0.35; i = int(t * SR); mus[i:i + len(x)] += x[:max(0, N - i)]
    if b % 2 == 1:
        n = int(0.06 * SR); x = rng.normal(0, 1, n) * env(n, 0.001, 0.02) * 0.06; i = int(t * SR); mus[i:i + n] += x[:max(0, N - i)]
    t += beat / 2
# drone (D + A), fades out before the tense ending
tt = np.arange(N) / SR
drone = (np.sin(2 * np.pi * D / 2 * tt) + 0.6 * np.sin(2 * np.pi * D * 0.75 * tt) + 0.3 * np.sin(2 * np.pi * D * tt)) * 0.05
drone *= np.clip((TENSE - tt) / 0.5, 0, 1) * np.clip(tt / 1.0, 0, 1)
mus += drone
# tense ending: low tremolo strings + timpani hits
m = tt >= TENSE
trem = (np.sin(2 * np.pi * 73.4 * tt) + 0.7 * np.sin(2 * np.pi * 77.8 * tt) + 0.4 * np.sin(2 * np.pi * 146.8 * tt)) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * tt))
mus[m] += (trem * 0.09 * np.clip((tt - TENSE) / 0.8, 0, 1))[m]
for th in (TENSE + 0.1, 56.0, 57.85):
    x = drum(0.9, 55) * 0.6; i = int(th * SR); mus[i:i + len(x)] += x[:max(0, N - i)]
mus = lp(mus, 0.35)
mus *= 0.9 / np.abs(mus).max()
save('music', mus)

# ---------------- sfx ----------------
def noise(n): return rng.normal(0, 1, n)
# slap: sharp noise crack + low thump
n = int(0.35 * SR); s = noise(n) * env(n, 0.0005, 0.03) * 0.9 + drum(0.35, 110)[:n] * 0.6; save('slap', s * 0.8)
# whoosh: filtered noise swell
n = int(0.6 * SR); x = noise(n); e = np.sin(np.pi * np.arange(n) / n) ** 2; save('whoosh', lp(x, 0.08) * e * 1.6)
n = int(1.2 * SR); x = noise(n); e = np.sin(np.pi * np.arange(n) / n) ** 2; save('whoosh_long', lp(x, 0.05) * e * 1.8)
# keys jingle: several metallic partials
n = int(0.7 * SR); out = np.zeros(n)
for j in range(9):
    st = int(rng.uniform(0, 0.25) * SR); f = rng.uniform(2500, 6000); m2 = n - st; tq = np.arange(m2) / SR
    out[st:] += np.sin(2 * np.pi * f * tq) * np.exp(-tq * 18) * 0.25
save('keys', out)
# door thud
save('door', drum(0.5, 60) * 0.9)
# hoof clops (gallop pattern) 3.5 s
n = int(3.6 * SR); out = np.zeros(n); tc = 0.0
while tc < 3.4:
    for off in (0, 0.08, 0.16):
        i = int((tc + off) * SR); m2 = int(0.05 * SR); out[i:i + m2] += (noise(m2) * env(m2, 0.0005, 0.012) * 0.5 + np.sin(2 * np.pi * 420 * np.arange(m2) / SR) * env(m2, 0.0005, 0.02) * 0.5)
    tc += 0.42
save('hooves', lp(out, 0.4) * 1.4)
# glint chime
n = int(1.2 * SR); tq = np.arange(n) / SR
save('glint', (np.sin(2 * np.pi * 2093 * tq) + 0.6 * np.sin(2 * np.pi * 3136 * tq) + 0.3 * np.sin(2 * np.pi * 4186 * tq)) * np.exp(-tq * 4) * 0.35)
# giggle-ish: short pitched blips
n = int(0.8 * SR); out = np.zeros(n)
for j in range(6):
    i = int(j * 0.11 * SR); m2 = int(0.07 * SR); tq = np.arange(m2) / SR; out[i:i + m2] += np.sin(2 * np.pi * (520 + 60 * (j % 2)) * tq) * env(m2, 0.003, 0.03) * 0.3
save('giggle', out)
# fire crackle bed 4 s
n = int(4 * SR); out = lp(noise(n), 0.2) * 0.05
for j in range(40): i = int(rng.uniform(0, 3.9) * SR); m2 = int(0.01 * SR); out[i:i + m2] += noise(m2) * 0.4 * env(m2, 0.0002, 0.003)
save('fire', out)
print('ok')
