import sys
from lib import *
# NETERO — velho baixo e careca com coque/rabo grisalho atrás, sobrancelhas brancas enormes caindo até o queixo, bigode e barba
# branca longa, orelhas grandes com brincos; gi branco com camisa "心" (coração) e calça larga. Pose: mãos juntas em oração (Hyakushiki).
# ASCENDIDO: Guanyin de 100 tipos atrás dele — estátua dourada gigantesca de muitos braços em leque, mãos juntas, auréola.
evo=len(sys.argv)>1
def corpo(t):
    t.parte({**poly([(15,30),(21,30),(21,38),(14,38)],'W','w'),**poly([(23,30),(29,30),(30,38),(23,38)],'W','w')})
    t.parte({**ret(13,38,20,40,'X','x'),**ret(24,38,31,40,'X','x')})
    tr=poly([(13,19),(31,19),(31,31),(13,31)],'W','w','L')
    tira(tr,[(20,23),(21,22),(22,23),(23,22),(24,23),(21,24),(22,25),(23,24),(22,24)],'K')
    tr.update(ret(13,28,31,29,'A','a'))
    t.parte(tr)
    t.parte(linha([(14,21),(18,25),(21,24)],3.4,'W','w')); t.parte(linha([(30,21),(26,25),(23,24)],3.4,'W','w'))
    t.parte(el(22,22,2,2.6,'S','s'))
    cab=el(22,11,8,7,'S','s','L'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(13,12,2,3,'S'),el(31,12,2,3,'S')],'S','s'))
    cab.update({(13,15):'Y',(31,15):'Y'})
    cab.update(massa([poly([(17,16),(27,16),(25,24),(22,26),(19,24)],'M')],'M','m','L'))
    cab.update(massa([poly([(15,10),(20,10),(18,12),(15,20)],'M'),poly([(29,10),(24,10),(26,12),(29,20)],'M')],'M','m'))
    tira(cab,[(19,12),(20,12),(24,12),(25,12)],'K')
    t.parte(cab)
    t.parte(massa([el(30,4,3,2.5,'M')],'M','m'))
def build():
    if not evo:
        t=Tela(48,44,oy=4); corpo(t); return t
    t=Tela(62,60,oy=17,ox=9)
    g=Tela(62,60)
    g.parte(massa([el(31,22,26,20,'O')],'O','o'),contorno=False)
    for i in range(9):
        import math
        a=math.pi*(0.08+0.84*i/8); x=31-math.cos(a)*24; y=24-math.sin(a)*20
        g.parte(linha([(31,24),(x,y)],3,'Y','y','Z')); g.parte(el(x,y,2.2,2,'Y','y','Z'))
    g.parte(massa([el(31,16,7,7,'Y'),poly([(22,22),(40,22),(42,44),(20,44)],'Y')],'Y','y','Z'))
    f=el(31,16,7,7,'Y','y','Z'); tira(f,[(28,16),(29,16),(33,16),(34,16)],'y'); tira(f,[(31,8),(31,9)],'R'); g.parte(f)
    g.parte(massa([el(31,9,4,3,'Y')],'Y','y'))
    t.parte(massa([el(22,30,4,4,'Y')],'Y','y'))
    sobrepor(g,t)
    t=g; j=Tela(62,60,oy=17,ox=9); corpo(j); return sobrepor(t,j)
PAL={'K':'#120e0c',**SK,'L':'#ffe6d2','W':'#f4f2ea','w':'#bcb8a8','X':'#3a2c22','x':'#1e140e','A':'#3a6ac8','a':'#22408a',
     'M':'#eeeeee','m':'#a8a8b0','Y':'#f4c430','y':'#b08410','Z':'#fff0a0','O':'#fff4c8','o':'#f0d890','R':'#e03030'}
salvar('netero_evo' if evo else 'netero',build(),PAL)
