import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# MERUEM ★ (ref.: depois da Rosa dos Pobres — a mesma silhueta de elmo e cauda, mas com ASAS pequenas de inseto nas costas e a aura
# roxa-escura gigantesca do Rei, olhos brilhando, mais musculoso). Pose: avançando com a mão em lâmina pra frente, asas abertas. ~66px.
def build():
    t=Tela(92,76,ox=8,oy=10)
    t.parte(el(30,30,26,34,'A'),contorno=False)
    for s in (-1,1): t.parte(poly([(26+s*6,18),(26+s*22,6),(26+s*26,14),(26+s*16,24)],'W','w','Z'))
    t.parte(linha([(30,42),(46,48),(58,42),(62,30),(58,22)],[5,4,3.4,2.6],'G','g','J'))
    perna(t,(22,40),(15,50),(12,60),(6,5.4),('G','g','J'),('G','g','J'),-1)
    perna(t,(30,40),(36,50),(39,60),(6,5.4),('G','g','J'),('G','g','J'),1)
    t.parte(poly([(16,16),(36,16),(35,42),(18,42)],'G','g','J'))
    t.parte(poly([(20,18),(32,18),(30,30),(22,30)],'P','p','Q'))
    braco(t,(18,19),(12,28),(14,36),4.6,('G','g','J'),2.4,('G','g','J'))
    braco(t,(34,19),(46,18),(56,16),4.6,('G','g','J'),2.4,('G','g','J'))
    t.parte(poly([(58,14),(66,15),(58,18)],'G','g','J'))
    t.parte(ret(23,12,29,16,'G','g'))
    t.parte(poly([(18,8),(19,0),(22,-6),(26,-9),(30,-6),(33,0),(34,8),(32,14),(26,16),(20,14)],'G','g','J'))
    px(t,[(22,6),(23,6),(29,6),(30,6)],'K'); px(t,[(22,7),(23,7),(29,7),(30,7)],'Q')
    for x in (21,31): t.parte(linha([(x,9),(x,13)],1,'p'),contorno=False)
    return t
salvar('meruem_evo',build(),pal(G='#9ad8c0',g='#5a9a84',J='#c8f4e4',P='#4a3a8a',p='#2a1a5a',Q='#c8a8ff',A='#e0d0ff',W='#e8f0ff',w='#9aa8c8',Z='#ffffff'),'#9a6aff')
