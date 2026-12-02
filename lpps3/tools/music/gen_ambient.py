# Música ambiente original do LPPS3: loop perfeito de 4 acordes, pad + sininhos + baixo + reverb.
import numpy as np, wave
SR = 44100
BEAT = 60/66                      # 66 bpm, bem calmo
BAR = 4*BEAT
PROG = [  # acordes (MIDI) — Dmaj9, Bm9, Gmaj7(#11), A6sus
    [50, 57, 61, 64, 66, 69],
    [47, 54, 57, 61, 64, 66],
    [43, 50, 54, 57, 61, 62],
    [45, 52, 57, 59, 62, 64],
]
BARS_PER_CHORD = 4
L = int(len(PROG)*BARS_PER_CHORD*BAR*SR)   # ~58 s
TAIL = int(8*SR)
out = np.zeros((L, 2))
rng = np.random.default_rng(7)
hz = lambda m: 440*2**((m-69)/12)
t_ = lambda n: np.arange(n)/SR

def add(sig, start, pan=0.0):
    # Posição circular: o que passa do fim (ou começa antes do zero) dá a volta no loop.
    idx = (int(round(start*SR)) + np.arange(len(sig))) % L
    l = np.cos((pan+1)*np.pi/4); r = np.sin((pan+1)*np.pi/4)
    np.add.at(out[:,0], idx, sig*l); np.add.at(out[:,1], idx, sig*r)

def env(n, a, r):
    t = t_(n); d = n/SR
    return np.clip(t/a,0,1)*np.clip((d-t)/r,0,1)

# Pad: senos levemente desafinados, ataque e saída longos (acordes se cruzam).
for i, chord in enumerate(PROG):
    start = i*BARS_PER_CHORD*BAR
    dur = BARS_PER_CHORD*BAR + 2.5
    n = int(dur*SR); t = t_(n); e = env(n, 2.2, 2.8)
    for k, m in enumerate(chord[1:]):
        f = hz(m)
        for det in (-0.12, 0.0, 0.12):
            ph = rng.uniform(0, 2*np.pi)
            v = np.sin(2*np.pi*f*(1+det/100)*t + ph + 0.15*np.sin(2*np.pi*0.2*t))
            v += 0.18*np.sin(2*np.pi*2*f*t + ph)
            add(0.022*v*e*(1+0.15*np.sin(2*np.pi*0.07*t+k)), start - 1.0, pan=(k-2)/4)
    # baixo suave
    f = hz(chord[0]-12); v = np.sin(2*np.pi*f*t) + 0.25*np.sin(2*np.pi*2*f*t)
    add(0.06*v*env(n, 1.5, 2.5), start - 0.5)

# Sininhos: melodia esparsa e calma, notas da escala de Ré maior.
SCALE = [74, 76, 78, 81, 83, 86, 88]
def bell(m, vel):
    n = int(4.5*SR); t = t_(n); f = hz(m)
    v = np.sin(2*np.pi*f*t)*np.exp(-t*1.1) + 0.35*np.sin(2*np.pi*2.0*f*t)*np.exp(-t*2.4) + 0.12*np.sin(2*np.pi*3.01*f*t)*np.exp(-t*4)
    return vel*v*np.clip(t/0.004,0,1)
melody = [  # (tempo em batidas, grau da escala)
    (1,4),(2.5,3),(4,1),(7,2),(9,4),(10.5,5),(12,3),(15,1),
    (17,2),(18.5,1),(20,0),(23,3),(25,4),(26.5,3),(28,2),(30.5,1),
    (33,5),(34.5,4),(36,3),(39,4),(41,6),(42.5,5),(44,4),(47,2),
    (49,3),(50.5,2),(52,1),(55,0),(57,2),(58.5,1),(60,0),
]
for b, deg in melody:
    m = SCALE[deg]
    add(bell(m, 0.09), b*BEAT, pan=rng.uniform(-0.5,0.5))
    add(bell(m, 0.035), b*BEAT + 3*BEAT/2, pan=-0.6)  # eco
    add(bell(m+12, 0.012), b*BEAT + 0.003)

# Brilho de fundo: ruído filtrado bem baixinho (vento).
n = L; noise = rng.standard_normal((n,2))
k = np.ones(400)/400
for c in range(2): noise[:,c] = np.fft.irfft(np.fft.rfft(noise[:,c])*np.fft.rfft(np.pad(k,(0,n-len(k)))), n)
out += 0.04*noise*(0.6+0.4*np.sin(2*np.pi*t_(n)/(L/SR))[:,None])

# Fecha o loop: o rabo volta para o começo.
loop = out
# Reverb: convolução circular com resposta de ruído decaindo (mantém o loop perfeito).
ir_n = int(3.5*SR); tir = t_(ir_n)
wet = np.zeros_like(loop)
for c in range(2):
    ir = rng.standard_normal(ir_n)*np.exp(-tir*1.8); ir[0] = 0
    ir /= np.sqrt((ir**2).sum())
    irp = np.zeros(L); irp[:ir_n] = ir
    wet[:,c] = np.fft.irfft(np.fft.rfft(loop[:,c])*np.fft.rfft(irp), L)
mix = 0.75*loop + 0.55*wet
# Passa-baixa suave para tirar aspereza.
for c in range(2): mix[:,c] = np.convolve(np.concatenate([mix[-8:,c], mix[:,c]]), np.ones(9)/9, mode='valid')[:L]
mix *= 0.5/np.max(np.abs(mix))
pcm = (mix*32767).astype(np.int16)
w = wave.open('ambient.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
print('seconds', L/SR)
