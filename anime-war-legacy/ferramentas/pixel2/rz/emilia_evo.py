import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# EMILIA ★ (ref.: arco 6/7 — Emilia em combate com ARMAS DE GELO (Ice Brand Arts): duas espadas de gelo azul translúcido, o vestido
# branco esvoaçando, cristais de gelo e um par de ASAS de gelo nas costas, cabelo prateado). Pose: avançando com a espada de gelo cortando
# em diagonal, a outra lâmina atrás. ~60px.
def build():
    t=Tela(96,68,ox=10,oy=10)
    for s in (-1,1): t.parte(poly([(26+s*4,20),(26+s*20,4),(26+s*24,14),(26+s*16,24),(26+s*18,32),(26+s*8,28)],'I','i','W'))
    t.parte(poly([(14,8),(17,0),(25,-3),(33,0),(36,8),(39,42),(31,38),(30,20),(20,20),(19,38),(11,42)],'H','h','M'))
    t.parte(linha([(22,38),(18,46),(16,54)],[4,3.4],'W','w','Z')); bota(t,16,52,6,3,-1,('Y','y','W'))
    t.parte(linha([(28,38),(32,46),(34,54)],[4,3.4],'W','w','Z')); bota(t,34,52,6,3,1,('Y','y','W'))
    t.parte(poly([(19,18),(31,18),(36,40),(14,40)],'P','p','Q'))
    t.parte(linha([(15,38),(35,38)],1.4,'Y'),contorno=False)
    braco(t,(20,20),(12,26),(6,30),3.4,('P','p','Q'))
    lamina(t,(6,30),(-6,44),1.8,('I','i','W'),3)
    braco(t,(30,20),(38,16),(44,10),3.4,('P','p','Q'))
    lamina(t,(44,10),(72,-6),2.2,('I','i','W'),4)
    t.parte(ret(22,13,28,17,'S','s'))
    rosto(t,25,9,6,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    t.parte(poly([(18,10),(19,2),(25,0),(31,2),(33,10),(30,5),(26,4),(21,6)],'H','h','M'))
    t.parte(el(32,2,2.2,2.2,'W','w'))
    return t
salvar('emilia_evo',build(),pal(E='#8a5ad8',H='#e8eaf4',h='#9aa0b8',M='#ffffff',P='#f4f4f8',p='#a8a8c0',Q='#ffffff',Y='#8a5ad8',y='#4a2a8a',
     W='#ffffff',w='#a8a8b8',Z='#ffffff',I='#a8e8ff',i='#3a98d8'),'#bfefff')
