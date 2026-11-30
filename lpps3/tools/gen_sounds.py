#!/usr/bin/env python3
"""Gera os sons de navegação do LPPS3 (originais, sintetizados aqui).

Uso: python3 tools/gen_sounds.py <pasta-de-saída>
Saída: WAV mono 16-bit 44,1 kHz, volume de pico -12 dBFS.
"""
import math
import struct
import sys
import wave
from pathlib import Path

RATE = 44100
PEAK = 10 ** (-12 / 20)  # -12 dBFS


def tone(f_start, f_end, ms, attack_ms=4):
    n = int(RATE * ms / 1000)
    attack = int(RATE * attack_ms / 1000)
    phase = 0.0
    out = []
    for i in range(n):
        t = i / n
        freq = f_start + (f_end - f_start) * t
        phase += 2 * math.pi * freq / RATE
        env = min(1.0, i / attack) if attack else 1.0
        env *= (1 - t) ** 2  # decaimento rápido
        # um pouco de 2º harmônico dá um timbre mais "vidro"
        s = math.sin(phase) + 0.25 * math.sin(2 * phase)
        out.append(s / 1.25 * env * PEAK)
    return out


def write(path, samples):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s)) * 32767)) for s in samples))


SOUNDS = {
    "nav_move": (1000, 1000, 40),
    "nav_category": (700, 700, 60),
    "nav_confirm": (880, 1320, 110),
    "nav_back": (660, 440, 90),
}

if __name__ == "__main__":
    out = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
    out.mkdir(parents=True, exist_ok=True)
    for name, (a, b, ms) in SOUNDS.items():
        write(out / f"{name}.wav", tone(a, b, ms))
        print(out / f"{name}.wav")
