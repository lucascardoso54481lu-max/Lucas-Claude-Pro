import sys
from lib import *
# DERIERI (Mandamento da Pureza) — cabelo loiro longo e volumoso caindo pelas costas, olhos sonolentos, marcas negras de demônio no olho
# direito e nos braços; roupa mínima preta, luvas grandes; punhos prontos pro Combo Star (estrelinhas amarelas). Desenho próprio: cabelo em leque.
def build():
    t=Tela(52,46,oy=4)
    t.parte(massa([poly([(12,7),(32,7),(37,30),(30,26),(26,32),(18,32),(14,26),(7,30)],'H')],'H','h','M'))
    t.parte({**poly([(16,30),(21,30),(20,38),(16,38)],'S','s'),**poly([(24,30),(29,30),(29,38),(25,38)],'S','s')})
    t.parte({**ret(14,38,21,42,'B','b'),**ret(24,38,31,42,'B','b')})
    tr=poly([(16,18),(29,18),(29,31),(16,31)],'S','s'); tr.update(ret(16,21,29,24,'B','b')); tr.update(ret(16,28,29,31,'B','b'))
    tr.update({(17,26):'D',(18,27):'D'})
    t.parte(tr)
    t.parte(linha([(16,20),(12,24),(11,20)],2.8,'S','s')); t.parte(el(10.5,18.5,2.6,2.6,'B','b','Q'))
    t.parte(linha([(29,20),(33,24),(35,20)],2.8,'S','s')); t.parte(el(35.5,18.5,2.6,2.6,'B','b','Q'))
    tira(tr,[],'S')
    for x,y in [(6,14),(40,13),(8,22),(42,22)]: t.parte({(x,y):'Y',(x+1,y):'Y',(x,y-1):'y',(x,y+1):'y'},contorno=False)
    cab=el(22,11,7.5,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,7,9.5,4.5,'H'),poly([(14,8),(12,16),(16,11)],'H'),poly([(30,8),(32,16),(28,11)],'H'),poly([(15,9),(18,12),(21,9),(24,12),(27,9),(29,11),(29,8)],'H')],'H','h','M'))
    olhos(cab,[(18,14),(25,14)],'E',None,2,1); tira(cab,[(18,13),(19,13),(25,13),(26,13)],'h')
    tira(cab,[(27,12),(28,13),(28,16),(27,17),(29,15)],'D')
    tira(cab,[(22,17)],'s')
    t.parte(cab)
    return t
PAL={'K':'#120a06',**SK,'H':'#f0c040','h':'#b08010','M':'#fff0a0','B':'#1a1a1e','b':'#0a0a0e','Q':'#3a3a44','D':'#1a0a14','E':'#6a4a2a','Y':'#ffd54f','y':'#ffb300'}
salvar('derieri',build(),PAL)
