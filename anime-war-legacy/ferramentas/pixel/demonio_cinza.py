import sys
from lib import *
# DEMÔNIO CINZA — mais alto e magro que o vermelho: pele cinza-esbranquiçada cheia de pintas pretas, rosto de máscara com olhos vermelhos
# e sorriso fino, chifres pequenos pra trás, braços longos com mãos grandes, joelheiras de osso. Desenho próprio: tronco em V, pernas finas.
def build():
    t=Tela(50,48,oy=3)
    t.parte({**poly([(16,30),(20,30),(19,41),(16,41)],'G','g'),**poly([(25,30),(29,30),(29,41),(26,41)],'G','g')})
    t.parte(massa([el(17.5,36,2.6,2.2,'O'),el(27.5,36,2.6,2.2,'O')],'O','o'))
    t.parte(poly([(12,16),(33,16),(29,31),(16,31)],'G','g','L'))
    t.parte(linha([(12,18),(7,26),(6,34)],3.2,'G','g','L')); t.parte(linha([(33,18),(38,26),(39,34)],3.2,'G','g','L'))
    t.parte(el(6,35,2.6,2.4,'G','g')); t.parte(el(39,35,2.6,2.4,'G','g'))
    cab=el(22.5,9,6.5,6.5,'G','g','L')
    tira(cab,[(19,8),(20,8),(25,8),(26,8)],'E'); tira(cab,[(19,9),(26,9)],'e')
    tira(cab,[(19,12),(20,13),(21,13),(22,13),(23,13),(24,13),(25,13),(26,12)],'D')
    t.parte(cab)
    t.parte(linha([(17,4),(14,1)],1.6,'D')); t.parte(linha([(28,4),(31,1)],1.6,'D'))
    for x,y in [(15,19),(20,22),(27,20),(24,26),(18,27),(29,25),(9,24),(37,23),(22,17),(17,34),(27,38),(21,5),(25,13)]:
        t.parte({(x,y):'D'},contorno=False)
    return t
PAL={'K':'#14141a','G':'#c8c8cc','g':'#8a8a92','L':'#eeeef2','O':'#a09a8a','o':'#6a6456','E':'#ff2030','e':'#8a0010','D':'#1a1a22'}
salvar('demonio_cinza',build(),PAL)
