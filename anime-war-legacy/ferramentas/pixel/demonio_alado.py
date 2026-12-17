import sys
from lib import *
# DEMÔNIO ALADO (voador) — diabinho roxo do Clã dos Demônios: asas de morcego grandes, um chifre único no meio da testa, olhos amarelos,
# boca com presas, cauda em ponta de lança. Desenho próprio: corpo pequeno e magro voando de braços abertos, asas maiores que o corpo.
def build():
    t=Tela(52,44,oy=4)
    for l in (-1,1):
        cx=24; t.parte(poly([(cx+l*4,16),(cx+l*20,4),(cx+l*22,14),(cx+l*18,13),(cx+l*19,22),(cx+l*14,19),(cx+l*12,25),(cx+l*5,22)],'A','a','B'))
    t.parte(linha([(24,30),(26,36),(31,38)],1.4,'P','p')); t.parte(poly([(30,36),(34,38),(30,40)],'P','p'))
    t.parte({**poly([(20,29),(23,29),(22,35),(20,35)],'P','p'),**poly([(25,29),(28,29),(28,35),(26,35)],'P','p')})
    t.parte(poly([(19,18),(29,18),(28,30),(20,30)],'P','p','L'))
    t.parte(linha([(19,20),(15,24)],2.2,'P','p')); t.parte(linha([(29,20),(33,24)],2.2,'P','p'))
    cab=el(24,12,6,5.5,'P','p','L')
    tira(cab,[(21,11),(22,11),(26,11),(27,11)],'E'); tira(cab,[(22,15),(23,15),(24,15),(25,15),(26,15)],'D'); tira(cab,[(22,16),(26,16)],'W')
    t.parte(cab)
    t.parte(poly([(23,7),(24,1),(25,7)],'H','h'))
    return t
PAL={'K':'#0e0612','P':'#6a2a8a','p':'#3e1250','L':'#9a5ac0','A':'#3a1450','a':'#1e0a2a','B':'#6a3a8a','E':'#ffd54f','D':'#14060e','W':'#ffffff','H':'#e0d0c0','h':'#8a7a6a'}
salvar('demonio_alado',build(),PAL)
