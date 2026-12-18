import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# SATELLA (ref.: a Bruxa da Inveja — figura de cabelo PRATEADO longo como o da Emilia, olhos VIOLETA vazios, vestido de SOMBRA negra
# que se desmancha em tentáculos, o rosto meio coberto de trevas). Pose: flutuando com os braços abertos, a sombra se espalhando em
# mãos e fitas negras pelo chão. Grande ~70px.
def build():
    t=Tela(100,84,ox=10,oy=8)
    import math
    for k in range(7):
        a=math.pi*(0.15+0.7*k/6); x=40+math.cos(a)*40; y=70+math.sin(a)*6
        t.parte(linha([(40,40),((40+x)/2,60),(x,y)],[4,2.6],'F','f','I'))
    t.parte(poly([(28,8),(31,0),(40,-4),(49,0),(52,8),(56,44),(48,40),(32,40),(24,44)],'H','h','M'))
    t.parte(poly([(30,18),(50,18),(60,62),(20,62)],'F','f','I'))
    braco(t,(32,22),(20,26),(10,22),4,('F','f','I'),2.6,('S','s','T'))
    braco(t,(48,22),(60,26),(70,22),4,('F','f','I'),2.6,('S','s','T'))
    t.parte(ret(37,14,43,18,'S','s'))
    rosto(t,40,9,6.4,7,olhos=(-2.5,3),oy=0,olho='V',boca=False,sobr='h',brilho=False)
    t.parte(poly([(33,8),(39,6),(39,16),(35,17),(33,14)],'F','f'))
    t.parte(poly([(32,10),(33,2),(40,0),(47,2),(48,10),(45,5),(40,4),(36,6)],'H','h','M'))
    return t
salvar('satella',build(),pal(H='#e8eaf4',h='#9aa0b8',M='#ffffff',V='#a040ff',F='#1a1020',f='#060208',I='#3a2a4a'),'#a040ff')
