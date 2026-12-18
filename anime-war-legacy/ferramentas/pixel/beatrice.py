import sys
from lib import *
# BEATRICE — menininha de cabelo loiro-claro em dois cachos GIGANTES em espiral (drill) dos lados, olhos azuis com pupila de borboleta,
# coroinha/laço preto no topo; vestido rosa-claro de babados e mangas bufantes, meias listradas. Pose: braço estendido soltando cristais roxos.
# Silhueta: os dois cachos em espiral são a marca (largos, até a cintura); corpo bem pequeno; cristais pontudos roxos.
def build():
    t=Tela(52,46,oy=4)
    for cx in (11,33):
        d=massa([el(cx,14,3.6,3,'H'),el(cx,19,3.4,2.8,'H'),el(cx,24,3,2.6,'H'),el(cx,28,2.4,2,'H')],'H','h','M')
        for y in (16,21,26): d[(cx-2,y)]='h'; d[(cx-1,y)]='h'; d[(cx,y)]='h'
        t.parte(d)
    t.parte({**poly([(18,33),(21,33),(21,39),(18,39)],'L','l'),**poly([(24,33),(27,33),(27,39),(24,39)],'L','l')})
    t.parte({(18,35):'l',(19,35):'l',(20,35):'l',(24,35):'l',(25,35):'l',(26,35):'l',(18,37):'l',(24,37):'l'},contorno=False)
    t.parte({**ret(17,39,21,42,'B','b'),**ret(24,39,28,42,'B','b')})
    sa=poly([(17,25),(28,25),(31,34),(14,34)],'P','p','Q'); sa.update(ret(14,32,31,34,'W','w')); t.parte(sa)
    tr=poly([(17,19),(28,19),(28,26),(17,26)],'P','p','Q'); tr.update({(22,20):'B',(23,20):'B',(22,21):'b'}); t.parte(tr)
    t.parte(massa([el(16,20,2.6,2.2,'P'),el(29,20,2.6,2.2,'P')],'P','p','Q'))
    t.parte(linha([(16,22),(15,26)],2.4,'S','s'))
    t.parte(linha([(29,22),(34,21),(37,19)],2.4,'P','p')); t.parte(el(38,18.5,1.6,1.5,'S','s'))
    for x,y in [(42,15),(45,18),(42,21),(46,13)]: t.parte(poly([(x-1,y+2),(x,y-2),(x+1,y+2)],'V','v'))
    cab=el(22,12,7.5,6.5,'S','s'); cab.update(ret(15,12,29,18,'S','s'))
    cab.update(massa([el(22,8,9,4.5,'H'),poly([(15,9),(29,9),(29,11),(26,10),(24,12),(22,10),(20,12),(18,10),(15,11)],'H')],'H','h','M'))
    cab.update({(21,3):'B',(22,3):'B',(23,3):'B',(20,2):'B',(24,2):'B',(22,4):'b'})
    olhos(cab,[(18,14),(25,14)],'E','W',2,3); tira(cab,[(18,15),(26,15)],'Y')
    tira(cab,[(21,18),(22,18)],'r')
    t.parte(cab)
    return t
PAL={'K':'#1a1420',**SK,'H':'#fff3a8','h':'#d8b850','M':'#ffffff','P':'#f6c8dc','p':'#c88aa8','Q':'#ffe4f0','W':'#ffffff','w':'#c8c8d4',
     'L':'#f6f0f4','l':'#d8a0c0','B':'#2a2030','b':'#120a18','E':'#4ab0e8','Y':'#ffffff','r':'#e88a9a','V':'#c87ae8','v':'#7a3aa8'}
salvar('beatrice',build(),PAL)
