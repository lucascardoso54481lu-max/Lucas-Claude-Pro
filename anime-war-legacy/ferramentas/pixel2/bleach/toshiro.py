import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# TOSHIRO (ref.: anime — baixinho, cabelo BRANCO arrepiado, olhos TURQUESA de cara séria, haori branco de capitão sobre shihakusho, faixa
# VERDE no ombro segurando a bainha, HYORINMARU: katana com guarda em ESTRELA de 4 pontas e corrente com lâmina em LUA). Pose: espada
# erguida em diagonal pra trás, a corrente com a meia-lua pendendo, gelo saindo da lâmina. ~50px.
def build():
    t=Tela(82,60,ox=10,oy=10)
    t.parte(poly([(15,30),(27,30),(32,44),(25,46),(21,38),(17,46),(10,44)],'X','x','Z'))
    bota(t,11,44,6,3,-1,('W','w','Y')); bota(t,28,44,6,3,1,('W','w','Y'))
    t.parte(poly([(15,15),(27,15),(28,32),(14,32)],'X','x','Z'))
    t.parte(poly([(11,15),(18,15),(17,42),(8,44)],'W','w','Y')); t.parte(poly([(25,15),(31,15),(34,44),(26,42)],'W','w','Y'))
    t.parte(linha([(15,16),(28,28)],2,'G','g'))
    braco(t,(16,18),(11,24),(10,30),3.8,('W','w','Y'))
    braco(t,(26,17),(32,12),(36,6),3.8,('W','w','Y'))
    t.parte(linha([(36,6),(38,3)],2,'N','n'))
    for (dx,dy) in ((2,0),(-2,0),(0,2),(0,-2)): t.parte(linha([(38,3),(38+dx*1.5,3+dy*1.5)],1.6,'O','o'))
    lamina(t,(39,2),(58,-8),1.6,('I','i','A'))
    for (x,y) in ((58,-11),(61,-8),(56,-5),(60,-4),(62,-12)): px(t,[(x,y)],'I')
    t.parte(linha([(36,7),(40,14),(42,22),(41,28)],1,'l'),contorno=False)
    t.parte(poly([(37,28),(44,27),(42,31),(39,33),(40,30)],'L','l','A'))
    t.parte(ret(18,11,23,15,'S','s'))
    rosto(t,20.5,7,5.8,6.4,olhos=(-2.5,2.5),oy=0,olho='E',boca=False)
    t.parte(poly([(14,7),(13,1),(15,-3),(18,-5),(21,-4),(24,-6),(26,-2),(28,1),(27,8),(25,3),(22,2),(19,4),(16,3),(15,9)],'W','w','Y'))
    px(t,[(17,-1),(21,-2),(25,0)],'w')
    return t
salvar('toshiro',build(),pal(E='#1ab8b0',X='#1c1c24',x='#0a0a10',Z='#343440',W='#f4f6fa',w='#a8b4c4',Y='#ffffff',G='#3a9a5a',g='#1e5a32',
     N='#1a2a4a',n='#0a1424',O='#ffd23a',o='#a08010',I='#bfefff',i='#70c0e0',A='#ffffff',L='#d8dce6',l='#7a8090'),'#9ae8ff')
