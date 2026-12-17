import sys
from lib import *
# DIANE — gigante: duas marias-chiquinhas castanhas longas, olhos roxos grandes, collant laranja com gola amarela pontuda, luvas e
# botas marrons, tatuagem da serpente na coxa; segura o martelo Gideon (cabeça de pedra cinza com faixas de metal) no ombro.
# Desenho próprio: corpo maior que o padrão (escala gigante), quadril largo, pernas de fora; as chiquinhas descem até a cintura.
def build():
    t=Tela(54,50,oy=4,ox=1)
    t.parte(linha([(36,34),(40,6)],2.4,'X','x'))
    t.parte(ret(33,-1,47,8,'G','g','F')); t.parte(ret(33,2,47,3,'Y','y')); t.parte(ret(39,-1,41,8,'Y','y'))
    for cx in (11,33):
        t.parte(massa([el(cx,16,3.2,4,'H'),el(cx+(1 if cx<20 else -1),24,2.8,5,'H'),el(cx,31,2.2,3,'H')],'H','h','M'))
    t.parte({**poly([(15,32),(21,32),(21,40),(16,40)],'S','s'),**poly([(24,32),(30,32),(29,40),(24,40)],'S','s')})
    t.parte({(17,35):'Z',(18,36):'Z',(17,37):'Z'},contorno=False)
    t.parte({**ret(14,40,21,45,'B','b'),**ret(24,40,31,45,'B','b')})
    tr=poly([(15,19),(30,19),(32,33),(13,33)],'L','l','Q')
    tr.update(poly([(17,19),(22,23),(27,19),(30,21),(22,26),(15,21)],'Y','y')); tr.update(ret(13,31,32,33,'l'))
    t.parte(tr)
    t.parte(linha([(15,21),(11,27),(13,31)],3.4,'S','s')); t.parte(el(13,31.5,2.2,2,'B','b'))
    t.parte(linha([(30,21),(35,26),(36,31)],3.4,'S','s')); t.parte(el(36,31.5,2.2,2,'B','b'))
    cab=el(22,11,8,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,7,10,5,'H'),poly([(13,8),(14,15),(17,10)],'H'),poly([(31,8),(30,15),(27,10)],'H'),
                      poly([(15,9),(18,13),(20,9),(23,13),(25,9),(28,12),(29,9)],'H')],'H','h','M'))
    for cx in (12,32): cab.update(el(cx,8,2.4,2.4,'R','r'))
    tira(cab,[(17,13),(18,13),(25,13),(26,13)],'K')
    olhos(cab,[(18,14),(25,14)],'E','W',2,3)
    tira(cab,[(22,17)],'r')
    t.parte(cab)
    return t
PAL={'K':'#160e08',**SK,'H':'#7a4a28','h':'#4a2a14','M':'#a87048','L':'#f08a1a','l':'#b0560a','Q':'#ffb060','Y':'#ffd54f','y':'#c8a020',
     'B':'#6a4226','b':'#3e2412','E':'#8a4ad0','W':'#ffffff','R':'#e85a5a','r':'#a02a2a','G':'#8a8a8a','g':'#5a5a5a','F':'#b8b8b8','X':'#6a4a2a','x':'#3e2a14','Z':'#3a6a3a'}
salvar('diane',build(),PAL)
