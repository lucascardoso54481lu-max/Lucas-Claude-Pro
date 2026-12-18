import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# BISKY (ref.: anime 2011 — baixinha de aparência infantil, cabelo LOIRO em duas maria-chiquinhas cacheadas com laços, olhos azuis
# grandes, vestido ROSA de babados gótico-lolita com detalhes brancos). Farm: segurando uma JOIA brilhante perto do rosto, encantada,
# com uma bolsinha de joias. ~46px.
def build():
    t=Tela(64,56,ox=8,oy=8)
    for s in (-1,1): t.parte(poly([(21+s*7,6),(21+s*12,10),(21+s*13,20),(21+s*10,24),(21+s*8,16)],'H','h','M'))
    t.parte(linha([(18,32),(17,39),(17,44)],[3.4,3],'W','w','Y')); bota(t,17,42,5,3,-1,('P','p','Q'))
    t.parte(linha([(24,32),(25,39),(26,44)],[3.4,3],'W','w','Y')); bota(t,26,42,5,3,1,('P','p','Q'))
    t.parte(poly([(15,14),(27,14),(31,34),(11,34)],'P','p','Q'))
    t.parte(linha([(11,33),(31,33)],1.4,'W','w'),contorno=False); t.parte(poly([(19,14),(23,14),(21,18)],'W','w'))
    braco(t,(16,17),(12,22),(14,26),3.2,('P','p','Q'))
    t.parte(el(14,29,3,3,'N','n')); 
    braco(t,(26,17),(30,14),(32,9),3.2,('P','p','Q'))
    t.parte(poly([(33,3),(36,6),(33,9),(30,6)],'A','a','Z')); px(t,[(34,1),(37,3)],'Z')
    t.parte(ret(18,10,24,14,'S','s'))
    rosto(t,21,6,6,6.4,olhos=(-2.5,2.5),oy=0,olho='E',boca=False,larg=3)
    px(t,[(20,10),(21,11),(22,10)],'m')
    t.parte(poly([(14,6),(15,0),(20,-3),(26,-1),(28,6),(25,2),(21,2),(17,3)],'H','h','M'))
    for x in (12,30): t.parte(el(x,3,2,1.6,'P','p'))
    return t
salvar('bisky',build(),pal(E='#3a6ad8',H='#ffe080',h='#c8a040',M='#fff4c0',P='#ff8ab4',p='#c0507a',Q='#ffc0d4',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',
     N='#8a5a30',n='#4a2a10',A='#ff4a8a',a='#a01a4a',Z='#ffd0e4'),'#ff8ab4')
