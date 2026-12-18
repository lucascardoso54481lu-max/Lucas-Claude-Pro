import sys
from lib import *
# PETELGEUSE — Arcebispo da Preguiça: cabelo VERDE-escuro desgrenhado na altura do queixo, olhos arregalados e esbugalhados com
# pupilas pequenas, sorriso maníaco, mão mordida; manto/batina PRETA do culto com cinto e mangas largas, livro (Evangelho) na mão.
# Pose: corpo arqueado pra trás, braços abertos e MÃOS INVISÍVEIS de sombra saindo das costas. ASCENDIDO: mais mãos negras em volta e
# olhos vermelhos — forma própria (não fica mais gordo).
evo=len(sys.argv)>1
def corpo(t,g):
    t.parte({**poly([(16,31),(21,31),(20,38),(16,38)],'R','r'),**poly([(24,31),(29,31),(29,38),(25,38)],'R','r')})
    t.parte({**ret(14,38,21,42,'B','b'),**ret(24,38,31,42,'B','b')})
    tr=poly([(15,18),(30,18),(33,36),(12,36)],'R','r','Q'); tr.update(ret(14,27,31,28,'Y','y')); tr.update(ret(21,18,23,26,'G','g'))
    t.parte(tr)
    t.parte(linha([(15,20),(9,22),(5,19)],3.6,'R','r','Q')); t.parte(el(4,18,1.8,1.7,'S','s'))
    t.parte(linha([(30,20),(36,22),(40,19)],3.6,'R','r','Q')); t.parte(el(41,18,1.8,1.7,'S','s'))
    t.parte({**ret(37,13,43,17,'L','l'),(40,14):'Y',(40,15):'Y',(40,16):'Y'})
    cab=el(22,11,7.5,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,7,9.5,5,'H'),poly([(13,8),(11,18),(14,14),(15,19),(17,12)],'H'),poly([(31,8),(33,18),(30,14),(29,19),(27,12)],'H'),
                      poly([(15,9),(29,9),(29,11),(27,13),(25,10),(23,13),(21,10),(19,13),(17,10),(15,12)],'H')],'H','h','M'))
    for (x,y) in [(17,13),(24,13)]:
        for a in range(3):
            for b in range(3): cab[(x+a,y+b)]='W'
        cab[(x+1,y+1)]='F' if g else 'K'
    tira(cab,[(19,17),(20,17),(21,17),(22,17),(23,17),(24,17),(25,16),(18,16)],'K'); tira(cab,[(20,16),(22,16),(24,16)],'W')
    t.parte(cab)
def build():
    W,H=(58,54) if evo else (52,50)
    t=Tela(W,H,oy=7,ox=3 if evo else 2); fx=Tela(W,H,oy=7,ox=3 if evo else 2)
    maos=[[(16,22),(8,10),(4,2)],[(28,22),(36,10),(40,2)],[(18,24),(4,26),(-2,22)],[(26,24),(42,28),(46,24)]]
    if evo: maos+=[[(14,30),(2,38),(-2,34)],[(30,30),(44,40),(46,36)],[(22,20),(22,4),(20,-4)]]
    for pts in maos:
        fx.parte(linha(pts,[3.2,2.4],'D','d'),contorno=False)
        x,y=pts[-1]; fx.parte(el(x,y,2.2,2,'D','d'),contorno=False)
    corpo(t,evo)
    return sobrepor(fx,t)
PAL={'K':'#100c14','S':'#e8dcc8','s':'#b8a68a','H':'#2e6a3a','h':'#163a1e','M':'#4e9a5a','R':'#1c1a22','r':'#0c0a10','Q':'#34303e',
     'Y':'#8a6a2a','y':'#5a4214','G':'#3a3a48','g':'#22222e','B':'#2a2228','b':'#141014','W':'#f4f0e8','F':'#e0202a',
     'L':'#2a1a3a','l':'#140a1e','D':'#3a1a58','d':'#1e0a30'}
salvar('petelgeuse_evo' if evo else 'petelgeuse',build(),PAL)
