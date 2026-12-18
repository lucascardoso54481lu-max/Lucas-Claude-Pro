import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# CHEETU (ref.: Formigas Quiméricas — CHITA humanoide magro e esticado, pelo AMARELO com manchas pretas, focinho de gato com "lágrimas"
# pretas, rabo longo, chapéu/boné de lado, garras). Pose: em plena corrida de quatro, quase deitado, rabo esticado atrás, rastros de
# velocidade. ~44px.
def build():
    t=Tela(80,50,ox=6,oy=8)
    for y in (16,22,28): t.parte(linha([(0,y),(10,y)],1,'w'),contorno=False)
    t.parte(linha([(14,20),(6,14),(2,10)],[2.4,1.8],'Y','y','Z'))
    t.parte(poly([(14,16),(44,14),(48,24),(16,28)],'Y','y','Z'))
    for (x,y) in ((20,18),(26,22),(32,17),(38,22),(44,18),(22,25)): px(t,[(x,y),(x+1,y)],'K')
    t.parte(linha([(18,26),(12,34),(8,38)],3,'Y','y','Z')); t.parte(linha([(22,26),(26,34),(24,40)],3,'Y','y','Z'))
    t.parte(linha([(42,24),(50,32),(54,38)],3,'Y','y','Z')); t.parte(linha([(46,22),(56,24),(62,30)],3,'Y','y','Z'))
    t.parte(el(52,12,6,5.4,'Y','y','Z')); t.parte(poly([(56,12),(62,14),(56,17)],'Y','y','Z'))
    px(t,[(53,10),(54,10)],'K'); px(t,[(53,11)],'E'); t.parte(linha([(52,12),(51,17)],1,'K'),contorno=False)
    for s in (-3,2): t.parte(poly([(52+s,6),(53+s,2),(55+s,6)],'Y','y'))
    t.parte(poly([(46,8),(54,4),(58,7),(48,10)],'R','r'))
    return t
salvar('cheetu',build(),pal(Y='#ffc83a',y='#c08a10',Z='#ffe890',E='#c8a020',R='#d02a3a',r='#801018',w='#c8c8d0'),'#ffc83a')
