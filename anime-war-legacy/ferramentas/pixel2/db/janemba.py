import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# JANEMBA (filme "Fusão" — base no sprite antigo do jogo: bolota AMARELA enorme, cabeça redonda grudada com dois CHIFRINHOS amarelos,
# olhinhos pretos pequenos e BOCÃO aberto rosa com dentes; ombreiras-bola amarelas, mangas/coxas ROXAS bufantes, barriga com
# PINTAS em cruz mais escuras, bracinhos curtos com mãos de 3 dedos, perninhas curtas). Pose: parado e largo, braços abertos,
# boca escancarada como se estivesse rindo. ~66px.
def build():
    t=Tela(90,80,ox=8,oy=6)
    cx=38
    # pernas roxas + pés amarelos
    for s in (-1,1):
        t.parte(el(cx+s*13,56,9,6.4,'P','p','N'))
        t.parte(linha([(cx+s*10,54),(cx+s*15,59)],1,'p'),contorno=False)
        t.parte(el(cx+s*15,64,7.6,3.4,'Y','y','W'))
    # braços: manga roxa + braço amarelo + mão de 3 dedos
    for s in (-1,1):
        t.parte(linha([(cx+s*20,30),(cx+s*28,40)],[9,7],'P','p','N'))
        t.parte(linha([(cx+s*26,38),(cx+s*33,44)],[6,5],'Y','y','W'))
        t.parte(el(cx+s*34,45,3.6,3.2,'Y','y','W'))
        for (dx,dy) in ((3,-2),(4,1),(2,3)): t.parte(el(cx+s*(34+dx),45+dy,1.4,1.4,'Y','y'))
        t.parte(el(cx+s*18,28,6,5.6,'Y','y','W')); px(t,[(cx+s*17,25),(cx+s*19,25)],'W')
    # corpo bolota
    t.parte(el(cx,40,19,17,'Y','y','W'))
    t.parte(el(cx-6,32,6,4,'W'),contorno=False)
    t.parte(el(cx,50,15,5,'y'),contorno=False); t.parte(el(cx,48,15,5,'Y'),contorno=False)
    for (x,y) in ((-8,38),(8,38),(0,44),(-9,50),(9,50),(0,33)):
        px(t,[(cx+x,y),(cx+x-1,y),(cx+x+1,y),(cx+x,y-1),(cx+x,y+1)],'u')
    # cabeça
    t.parte(el(cx,12,12.5,11,'Y','y','W'))
    for s in (-1,1): t.parte(poly([(cx+s*7,4),(cx+s*12,-5),(cx+s*12,5)],'Y','y','W'))
    t.parte(el(cx-4,6,4,2.6,'W'),contorno=False)
    for s in (-1,1):
        t.parte(ret(cx+s*5-1,8,cx+s*5+1,10,'K'),contorno=False); px(t,[(cx+s*5,8)],'W')
        t.parte(linha([(cx+s*3,6),(cx+s*7,5)],1,'y'),contorno=False)
    # bocão
    t.parte(el(cx,16,7.4,4.6,'K'),contorno=False)
    t.parte(el(cx,17,6,3,'B','b'),contorno=False); t.parte(el(cx,18,4,1.6,'b'),contorno=False)
    for x in (-4,-2,0,2,4): px(t,[(cx+x,12)],'W')
    return t
salvar('janemba',build(),pal(Y='#f6d24a',y='#b88a18',W='#fff4a8',u='#a8701a',P='#9a78d8',p='#5e44a0',N='#c8b0f4',B='#ff7a9a',b='#c43a5a'),'#ffd84a')
