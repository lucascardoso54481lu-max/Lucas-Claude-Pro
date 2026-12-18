import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# KING (ref.: anime — Rei das Fadas, aparência de garoto, cabelo CASTANHO bagunçado, olhos sonolentos, MOLETOM VERDE enorme com capuz
# e calção, sapatinhos; a lança CHASTIEFOL (o travesseiro que vira lança/forma). Pose: flutuando sentado no ar, um dedo apontando e a
# CHASTIEFOL em forma de lança voando à frente, asinhas transparentes. ~44px.
def build():
    t=Tela(80,56,ox=8,oy=6)
    for s in (-1,1): t.parte(poly([(20+s*4,18),(20+s*14,10),(20+s*16,16),(20+s*8,22)],'X','x'),contorno=False)
    perna(t,(17,32),(24,36),(30,38),(4.4,3.8),('S','s','T'),('N','n','O'),1,6,3)
    perna(t,(21,32),(26,40),(28,44),(4.4,3.8),('S','s','T'),('N','n','O'),1,6,3)
    t.parte(poly([(12,14),(28,14),(30,34),(12,34)],'G','g','L'))
    t.parte(poly([(16,30),(26,30),(27,34),(15,34)],'P','p'))
    braco(t,(13,17),(8,24),(10,30),4,('G','g','L'))
    braco(t,(27,17),(34,16),(40,12),4,('G','g','L'))
    t.parte(poly([(46,10),(68,4),(74,6),(70,8),(48,14)],'C','c','A'))
    t.parte(poly([(68,3),(78,6),(68,9)],'C','c','A'))
    t.parte(ret(17,10,23,14,'S','s'))
    rosto(t,20,6,6,6.4,olhos=(-2.5,2.5),oy=0,olho='E',boca=False,larg=3)
    px(t,[(17,6),(18,6),(19,6),(21,6),(22,6),(23,6)],'K')
    t.parte(poly([(13,7),(12,1),(15,-3),(20,-4),(25,-3),(28,1),(28,7),(25,3),(21,2),(17,3)],'H','h','M'))
    px(t,[(16,-1),(23,-2)],'M')
    return t
salvar('king',build(),pal(E='#6a4a1a',H='#8a5a30',h='#5a3418',M='#b07a48',G='#3a8a3a',g='#1e5a22',L='#5ab85a',P='#c8a040',p='#8a6a20',N='#5a3a2a',n='#2e1e14',O='#7a5a40',
     X='#d8f4ff',x='#a0d0e8',C='#a0e080',c='#4a8a2a',A='#e0ffd0'),'#a0e080')
