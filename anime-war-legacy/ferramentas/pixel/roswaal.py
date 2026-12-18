import sys
from lib import *
# ROSWAAL — mago-palhaço: cabelo azul-escuro longo até as costas, maquiagem de palhaço (rosto branco, estrela/lágrima e lábios
# coloridos), olhos de cores diferentes (amarelo e azul), roupa extravagante de nobre roxa/azul com gola alta e mangas largas.
# Pose: mão erguida com 4 orbes dos elementos girando (fogo, gelo, vento, terra). ASCENDIDO: o Evangelho aberto flutua e os orbes
# viram meteoros — forma própria com capa aberta.
evo=len(sys.argv)>1
def corpo(t,g):
    t.parte(massa([poly([(13,9),(18,9),(17,30),(12,31)],'H'),poly([(26,9),(31,9),(32,31),(27,30)],'H')],'H','h','M'))
    t.parte({**poly([(17,31),(21,31),(21,38),(17,38)],'P','p'),**poly([(24,31),(28,31),(28,38),(24,38)],'P','p')})
    t.parte({**ret(16,38,21,42,'Y','y'),**ret(24,38,29,42,'Y','y')})
    tr=poly([(15,18),(30,18),(32,32),(13,32)],'R','r','Q'); tr.update(ret(20,19,25,31,'W','w')); tr.update({(22,22):'Y',(22,25):'Y',(22,28):'Y'})
    tr.update(ret(13,30,32,32,'Y','y'))
    t.parte(tr)
    t.parte(massa([poly([(15,16),(12,13),(20,18)],'Y'),poly([(30,16),(33,13),(25,18)],'Y')],'Y','y'))
    t.parte(linha([(15,20),(11,26),(13,30)],4,'R','r','Q')); t.parte(el(13,30.5,1.8,1.6,'C','c'))
    t.parte(linha([(30,20),(34,16),(36,11)],4,'R','r','Q')); t.parte(el(36.5,9.5,1.9,1.7,'C','c'))
    orb=[('F','f'),('Z','z'),('V','v'),('T','t')]
    for i,(x,y) in enumerate([(33,4),(40,6),(42,12),(38,1)]):
        a,b=orb[i]; t.parte(el(x,y,1.9,1.9,a,b))
    cab=el(22,11,7.5,7,'C','c'); cab.update(ret(15,11,29,17,'C','c'))
    cab.update(massa([el(22,7,9.5,4.5,'H'),poly([(15,8),(29,8),(29,11),(25,9),(22,11),(19,9),(15,11)],'H')],'H','h','M'))
    olhos(cab,[(18,13)],'O','W',2,2); olhos(cab,[(25,13)],'E','W',2,2)
    tira(cab,[(18,15),(18,16),(26,15),(26,16)],'G'); tira(cab,[(21,17),(22,17),(23,17)],'G')
    t.parte(cab)
def build():
    if not evo:
        t=Tela(52,48,oy=6); corpo(t,False); return t
    t=Tela(56,52,oy=8,ox=2); fx=Tela(56,52,oy=8,ox=2)
    fx.parte(massa([poly([(14,20),(4,40),(16,36)],'D'),poly([(30,20),(40,40),(28,36)],'D')],'D','d'))
    corpo(t,True)
    t.parte({**ret(4,0,10,5,'B','b'),**ret(11,0,17,5,'B','b')}); t.parte({(10,1):'Y',(10,2):'Y',(10,3):'Y',(10,4):'Y'},contorno=False)
    return sobrepor(fx,t)
PAL={'K':'#14101e','C':'#f4f0f4','c':'#c8bcd0','H':'#2a3a8a','h':'#16205a','M':'#4a5ab8','R':'#5a2a8a','r':'#341458','Q':'#7a4ab0',
     'W':'#eeeaf4','w':'#aaa4bc','Y':'#e8c050','y':'#a8801a','P':'#2a2440','p':'#141024','O':'#ffd54f','E':'#3a7ae0','G':'#d84a8a',
     'F':'#ff5722','f':'#b71c1c','Z':'#81d4fa','z':'#1e88e5','V':'#aed581','v':'#558b2f','T':'#a1887f','t':'#5d4037',
     'B':'#1b5e20','b':'#0d3010','D':'#3a1a5a','d':'#1e0a34'}
salvar('roswaal_evo' if evo else 'roswaal',build(),PAL)
