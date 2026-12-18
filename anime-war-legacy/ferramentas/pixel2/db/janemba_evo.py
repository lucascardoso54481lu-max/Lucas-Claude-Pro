import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# SUPER JANEMBA (base no sprite antigo do jogo + FighterZ: CAPACETE LILÁS com dois CHIFRES grandes ramificados pra cima, rosto
# VERMELHO com olhos AMARELOS e orelhas pontudas; armadura lilás em placas no peito/ombros com a BARRIGA vermelha exposta,
# braços vermelhos com braçadeiras brancas, calça lilás, botas BRANCAS, RABO vermelho enrolado; ESPADA rosa-vermelha). Pose: em pé
# firme, espada erguida na direita, mão esquerda em garra, rabo enrolando atrás. ~76px.
def build():
    t=Tela(96,96,ox=10,oy=14)
    cx=38
    # rabo
    t.parte(linha([(30,50),(24,58),(16,62),(10,60),(8,54),(11,50),(15,51)],[5,5,4,4,3,3,2],'R','r','Q'))
    t.parte(poly([(15,48),(19,52),(14,54)],'R','r','Q'))
    # pernas lilás + botas brancas
    t.parte(poly([(28,52),(38,52),(37,66),(28,66)],'L','l','M')); t.parte(poly([(38,52),(48,52),(48,66),(39,66)],'L','l','M'))
    t.parte(linha([(33,54),(32,64)],1,'l'),contorno=False); t.parte(linha([(43,54),(44,64)],1,'l'),contorno=False)
    bota(t,32,66,11,6,-1,('W','w','D')); bota(t,44,66,11,6,1,('W','w','D'))
    # tronco: armadura em placas + barriga vermelha
    t.parte(poly([(26,26),(50,26),(52,42),(48,54),(28,54),(24,42)],'L','l','M'))
    t.parte(ret(31,38,45,50,'R','r','Q'))
    for y in (42,46): t.parte(linha([(32,y),(44,y)],1,'r'),contorno=False)
    t.parte(linha([(cx,38),(cx,50)],1,'r'),contorno=False)
    t.parte(poly([(27,28),(49,28),(47,36),(29,36)],'L','l','M')); t.parte(linha([(cx,28),(cx,36)],1,'l'),contorno=False)
    t.parte(ret(28,50,48,53,'l','M'))
    # ombreiras em camadas
    for s in (-1,1):
        t.parte(el(cx+s*14,28,6.4,5,'L','l','M')); t.parte(el(cx+s*16,31,5,3.6,'L','l','M'))
    # braço esquerdo (tela): garra
    t.parte(linha([(22,32),(18,42),(17,48)],[5,5,4],'R','r','Q'))
    t.parte(ret(15,41,21,44,'W','w'))
    t.parte(el(17,49,3.4,3,'R','r','Q'))
    for (x,y) in ((14,53),(17,54),(20,53)): t.parte(linha([(17,50),(x,y)],1.4,'R','r'))
    # braço direito: espada erguida
    t.parte(linha([(54,32),(60,38),(62,30)],[5,5,4],'R','r','Q'))
    t.parte(ret(58,35,63,38,'W','w'))
    espada(t,(62,30),(62,26),(62,0),3,'X','x','G',6)
    t.parte(el(62,28,3,2.6,'R','r','Q'))
    # cabeça: capacete + chifres + rosto vermelho
    for s in (-1,1):
        t.parte(linha([(cx+s*6,6),(cx+s*13,2),(cx+s*17,-4),(cx+s*17,-12)],[4,4,3,2],'L','l','M'))
        t.parte(linha([(cx+s*15,-1),(cx+s*11,-7)],2,'L','l','M'))
        t.parte(poly([(cx+s*10,14),(cx+s*15,10),(cx+s*12,18)],'R','r'))
    t.parte(el(cx,12,10,9,'L','l','M'))
    t.parte(el(cx-4,7,3.6,2.4,'M'),contorno=False)
    t.parte(ret(cx-6,10,cx+6,22,'R','r','Q'))
    for s in (-1,1):
        t.parte(ret(cx+s*3-1,13,cx+s*3+1,14,'A'),contorno=False); px(t,[(cx+s*2,12),(cx+s*4,12)],'K')
    t.parte(ret(cx-3,18,cx+3,19,'K'),contorno=False); px(t,[(cx-2,18),(cx+2,18)],'W')
    t.parte(ret(cx-6,20,cx+6,24,'L','l','M'))
    return t
salvar('janemba_evo',build(),pal(L='#c4b0ec',l='#7e68b4',M='#e8dcff',R='#e0283a',r='#8a1020',Q='#ff6a6a',W='#f2f0f4',w='#a8a6b4',D='#ffffff',
     A='#ffe23a',X='#ff4a7a',x='#a01a40',G='#ffd23a'),'#ff3a5a')
