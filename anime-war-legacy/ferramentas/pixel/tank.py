import sys
from lib import *
# TANK (Urso sombra) — urso enorme de pelo negro arroxeado, olhos roxos, focinho, garras brancas, braços gigantes.
# Base: de quatro patas, peso pra frente, rosnando (silhueta larga e baixa).
# ASCENDIDO: em pé rugindo, braços abertos para cima com garras enormes, aura roxa em chamas nas costas.
evo=len(sys.argv)>1
def base():
    t=Tela(52,40,oy=0)
    t.parte(massa([el(28,22,15,9,'X'),el(38,18,7,6,'X')],'X','x','Z'))
    for x in (16,24,34,42): t.parte({**ret(x-3,28,x+2,36,'X','x','Z'),**{(x-2,37):'C',(x,37):'C',(x+2,37):'C'}})
    cab=massa([el(13,22,9,7.5,'X'),el(6,15,2.6,2.6,'X'),el(19,15,2.6,2.6,'X')],'X','x','Z')
    cab.update(el(8,25,4,3,'p','P'))
    cab.update({(7,24):'K',(8,24):'K'})
    cab.update({**el(9,20,1.6,1.2,'E'),**el(16,20,1.6,1.2,'E')})
    tira(cab,[(5,27),(6,28),(8,28),(10,28),(11,27)],'C')
    t.parte(cab)
    return t
def ergue():
    t=Tela(52,50,oy=4)
    t.parte(massa([poly([(14,10),(10,-2),(18,4),(26,-4),(32,4),(40,-2),(36,12),(38,30),(12,30)],'F')],'F','f','G'))
    t.parte({**ret(16,34,23,43,'X','x','Z'),**ret(29,34,36,43,'X','x','Z')})
    t.parte(massa([el(26,26,11,11,'X')],'X','x','Z')); t.parte(el(26,28,6,7,'p','P'))
    for lado in (-1,1):
        t.parte({**linha([(26+lado*10,20),(26+lado*17,12),(26+lado*19,4)],5,'X','x','Z')})
        x=26+lado*19; t.parte({**{(x-2,0):'C',(x,-1):'C',(x+2,0):'C',(x-2,1):'C',(x,0):'C',(x+2,1):'C'}},contorno=False)
    cab=massa([el(26,12,8,7,'X'),el(19,6,2.6,2.6,'X'),el(33,6,2.6,2.6,'X')],'X','x','Z')
    cab.update(el(26,15,4,3.5,'p','P')); cab.update(ret(23,15,29,17,'O'))
    tira(cab,[(23,15),(25,15),(27,15),(29,15),(24,17),(28,17)],'C')
    cab.update({**el(21.5,10,1.6,1.2,'E'),**el(30.5,10,1.6,1.2,'E')})
    t.parte(cab)
    return t
PAL={'K':'#0a0610','X':'#2b2a3d','x':'#15141f','Z':'#4a4866','P':'#5a5878','p':'#3a3850','E':'#b07aff','C':'#f2eee2','O':'#08060c',
     'F':'#7c4dff','f':'#3a1aa8','G':'#c8a8ff'}
salvar('tank_evo' if evo else 'tank',ergue() if evo else base(),PAL)
