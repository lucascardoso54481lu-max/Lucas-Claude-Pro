import sys
from lib import *
# JOTARO — boné azul-marinho fundido ao cabelo (aba rasgada atrás), emblema dourado de mão no boné, olhos verde-azulados sérios,
# gakuran longo azul-escuro aberto até o joelho, gola alta com corrente dourada, camisa por dentro escura. Pose: aponta o dedo pra frente.
# ASCENDIDO: Star Platinum atrás — gigante roxo musculoso (peitorais/abdômen), cabelo preto longo ao vento, faixa e cachecol vermelhos, ombreiras douradas redondas; soco ORA com punhos-fantasma.
evo=len(sys.argv)>1
def corpo(t,dx=0):
    # pernas + sapatos
    t.parte({**poly([(15+dx,31),(21+dx,31),(20+dx,40),(14+dx,40)],'C','c','D'),**poly([(23+dx,31),(29+dx,31),(30+dx,40),(24+dx,40)],'C','c','D')})
    t.parte({**ret(12+dx,40,20+dx,42,'X','x'),**ret(24+dx,40,32+dx,42,'X','x')})
    # casaco longo (abas até o joelho) + camisa
    tr=poly([(13+dx,18),(31+dx,18),(34+dx,36),(26+dx,36),(22+dx,26),(18+dx,36),(10+dx,36)],'C','c','D')
    tr.update(poly([(19+dx,18),(25+dx,18),(23+dx,27),(21+dx,27)],'N','n'))
    tr.update(ret(13+dx,28,31+dx,29,'Y','y'))
    t.parte(tr)
    # gola alta + corrente
    t.parte({**poly([(13+dx,14),(18+dx,17),(18+dx,20),(13+dx,19)],'C','c','D'),**poly([(31+dx,14),(26+dx,17),(26+dx,20),(31+dx,19)],'C','c','D')})
    pass
    # braço de trás (mão no bolso)
    t.parte(linha([(13+dx,20),(11+dx,26),(13+dx,29)],3.6,'C','c','D'))
    # braço da frente: aponta
    t.parte({**linha([(30+dx,20),(36+dx,22),(42+dx,20)],3.6,'C','c','D'),**el(43.5+dx,19.5,1.8,1.6,'S','s'),**linha([(44+dx,19),(47+dx,18)],1,'S','s')})
    cab=massa([el(22+dx,9,8,7,'H')],'H','h','I')
    cab.update(ret(15+dx,9,28+dx,16,'S','s'))
    # boné fundido (aba + topo)
    cab.update(massa([ret(13+dx,4,30+dx,7,'H'),el(22+dx,3.5,8,3,'H'),poly([(13+dx,7),(10+dx,12),(14+dx,10)],'H')],'H','h','I'))
    cab.update(ret(13+dx,8,30+dx,8,'h'))
    cab.update({(21+dx,4):'Y',(22+dx,4):'Y',(23+dx,4):'Y',(21+dx,5):'Y',(22+dx,5):'y',(23+dx,5):'Y',(22+dx,6):'Y'})
    tira(cab,[(17+dx,10),(18+dx,10),(19+dx,10),(25+dx,10),(26+dx,10),(27+dx,10)],'K')
    olhos(cab,[(18+dx,11),(25+dx,11)],'E','W',2,2)
    cab.update({(21+dx,14):'s',(22+dx,14):'s',(20+dx,15):'s',(21+dx,15):'s',(22+dx,15):'s',(23+dx,15):'s'})
    cab.update({(29+dx,12):'Y'})
    t.parte(cab)
    t.parte(linha([(30+dx,15),(32+dx,19),(30+dx,24),(27+dx,27)],1.2,'Y','y','O'))
    return

    t.parte(cab)
def build():
    if not evo:
        t=Tela(50,46,oy=4); corpo(t); return t
    t=Tela(60,62,oy=5)
    # STAR PLATINUM — cabelo preto longo esvoaçando pra esquerda (atrás)
    t.parte(massa([poly([(12,6),(20,1),(29,5),(30,12),(24,8),(14,9),(2,26),(5,16),(0,18),(8,8)],'B')],'B','b','Z'))
    # cachecol vermelho esvoaçando
    t.parte(massa([poly([(14,15),(26,15),(25,18),(15,18)],'R'),poly([(15,16),(6,20),(2,26),(9,22),(17,18)],'R')],'R','r','M'))
    # braço de trás (esquerda) dobrado com punho
    t.parte(linha([(9,21),(4,28),(7,34)],4.4,'P','p','Q')); t.parte(ret(4,31,9,32,'Y','y')); t.parte(el(7,36,3,2.6,'P','p','Q'))
    # tronco: peitorais + abdômen + cintura
    tr=massa([el(15,22,5.5,4,'P'),el(25,22,5.5,4,'P'),poly([(11,24),(29,24),(26,36),(14,36)],'P')],'P','p','Q')
    tira(tr,[(20,20),(20,21),(20,22),(20,23),(20,24),(17,28),(18,28),(22,28),(23,28),(17,31),(18,31),(22,31),(23,31),(20,27),(20,30),(20,33)],'p')
    tr.update(ret(13,35,27,36,'Y','y'))
    t.parte(tr)
    # ombreiras douradas redondas
    t.parte({**el(9,19,4,3.4,'Y','y','O'),**el(31,19,4,3.4,'Y','y','O')})
    # cabeça
    sh=massa([el(20,10,5.5,6,'P'),ret(16,12,24,16,'P')],'P','p','Q')
    sh.update(ret(14,6,26,7,'R','r')); tira(sh,[(25,5),(26,5)],'R')
    olhos(sh,[(16,10),(22,10)],'G','W',2,2); tira(sh,[(16,9),(17,9),(23,9),(24,9)],'b')
    tira(sh,[(18,14),(19,14),(20,14),(21,14),(22,14)],'p')
    t.parte(sh)
    # braço da frente: soco ORA atravessando por cima
    t.parte(linha([(31,21),(41,16),(50,13)],5,'P','p','Q')); t.parte(ret(45,12,46,17,'Y','y'))
    f=el(54,12,4.2,3.8,'P','p','Q'); tira(f,[(56,10),(56,12),(56,14)],'p'); t.parte(f)
    # punhos-fantasma do rush
    for (x,y) in [(52,3),(57,21),(47,24)]:
        t.parte(el(x,y,2.8,2.4,'Q','P'),contorno=False)
    for (x,y) in [(59,6),(59,15),(44,6),(52,28)]: t.parte({(x,y):'L',(x,y+1):'L'},contorno=False)
    j=Tela(60,62,oy=17,ox=10); corpo(j)
    for y in range(62):
        for x in range(60):
            if j.G[y][x]!=' ': t.G[y][x]=j.G[y][x]
    return t
PAL={'K':'#100c18',**SK,'H':'#1e2550','h':'#10142e','I':'#36407a','C':'#1d2448','c':'#0f1430','D':'#3a4478','N':'#2a2a3a','n':'#18181f',
     'X':'#3a2a20','x':'#1e140e','Y':'#ffcc33','y':'#b07a10','O':'#fff090','E':'#2a8a8a','W':'#ffffff',
     'P':'#8a5ad8','p':'#5a30a0','Q':'#b890ff','B':'#14101c','b':'#06040a','Z':'#3a3050','R':'#e8283a','r':'#8a1020','G':'#30d0b0','L':'#ffffff'}
PAL.update({'M':'#ff6a6a'})
salvar('jotaro_evo' if evo else 'jotaro',build(),PAL)
