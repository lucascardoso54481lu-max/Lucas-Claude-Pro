# Som de abertura original do LPPS3: zumbido grave que cresce → pico brilhante em PEAK s → brilho que some.
# Uso: python3 gen_boot.py  (gera boot.wav na pasta atual; converter com ffmpeg -c:a libvorbis -q:a 5)
import numpy as np, wave
SR = 44100
PEAK = 2.7          # tem que bater com BootTimeline.SOUND_PEAK_MS
DUR = 6.6
n = int(DUR*SR); t = np.arange(n)/SR
rng = np.random.default_rng(3)
out = np.zeros((n, 2))
hz = lambda m: 440*2**((m-69)/12)

# 1) Zumbido grave subindo até o pico (some logo depois).
pre = np.clip(t/PEAK, 0, 1)**2.2 * np.exp(-np.clip(t-PEAK, 0, None)*3.5)
for f, a in ((55, .5), (82.4, .35), (110, .25), (164.8, .12)):
    v = np.sin(2*np.pi*f*t*(1+0.004*np.sin(2*np.pi*0.3*t)))
    out[:, 0] += a*v*pre; out[:, 1] += a*np.roll(v, 40)*pre
# Vento filtrado subindo (brilho aumentando).
noise = rng.standard_normal((n, 2))
for c in range(2):
    spec = np.fft.rfft(noise[:, c]); fr = np.fft.rfftfreq(n, 1/SR)
    spec *= np.exp(-((fr-1800)/1400)**2)
    noise[:, c] = np.fft.irfft(spec, n)
noise /= np.abs(noise).max()
out += 0.25*noise*(np.clip(t/PEAK, 0, 1)**3 * np.exp(-np.clip(t-PEAK, 0, None)*6))[:, None]

# 2) Pico: acorde brilhante (Ré maior com 9ª) com ataque curto e cauda longa.
after = np.clip(t-PEAK, 0, None); on = (t >= PEAK)
att = np.clip(after/0.012, 0, 1)
for k, m in enumerate([50, 57, 62, 66, 69, 74, 76, 78, 81]):
    f = hz(m); pan = (k-4)/5
    decay = np.exp(-after*(0.9 + 0.08*k))
    v = (np.sin(2*np.pi*f*after) + 0.3*np.sin(2*np.pi*2*f*after)*np.exp(-after*2) + 0.1*np.sin(2*np.pi*3.01*f*after)*np.exp(-after*4))
    s = 0.16*v*decay*att*on
    out[:, 0] += s*np.cos((pan+1)*np.pi/4); out[:, 1] += s*np.sin((pan+1)*np.pi/4)
# Batida grave no pico.
boom = np.sin(2*np.pi*(48*after + 30*(1-np.exp(-after*8))/8))*np.exp(-after*4.5)*att*on
out += 0.6*boom[:, None]
# Brilho alto com tremor.
for f in (hz(86), hz(90), hz(93)):
    s = 0.04*np.sin(2*np.pi*f*after)*(0.6+0.4*np.sin(2*np.pi*7*after))*np.exp(-after*1.3)*np.clip(after/0.3, 0, 1)*on
    out[:, 0] += s; out[:, 1] += np.roll(s, 90)

# 3) Reverb.
ir_n = int(2.8*SR); tir = np.arange(ir_n)/SR
wet = np.zeros_like(out)
for c in range(2):
    ir = rng.standard_normal(ir_n)*np.exp(-tir*2.2); ir[:200] = 0; ir /= np.sqrt((ir**2).sum())
    L = n + ir_n
    wet[:, c] = np.fft.irfft(np.fft.rfft(out[:, c], L)*np.fft.rfft(ir, L), L)[:n]
mix = 0.8*out + 0.45*wet
mix *= np.clip((DUR - t)/0.4, 0, 1)[:, None]          # fim suave
mix *= np.clip(t/0.05, 0, 1)[:, None]
mix *= 0.89/np.abs(mix).max()
w = wave.open('boot.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
env = np.abs(mix[:, 0]); k = int(0.05*SR)
peak_t = (np.argmax(np.convolve(env, np.ones(k)/k, mode='same')))/SR
print('loudest at', round(peak_t, 2), 's')
