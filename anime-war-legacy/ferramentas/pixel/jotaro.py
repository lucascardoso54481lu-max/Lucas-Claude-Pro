import sys
from lib import *
# JOTARO — boné azul-marinho fundido ao cabelo (aba rasgada atrás), emblema dourado de mão no boné, olhos verde-azulados sérios,
# gakuran longo azul-escuro aberto até o joelho, gola alta com corrente dourada, camisa por dentro escura. Pose: aponta o dedo pra frente.
# ASCENDIDO: Star Platinum: The World atrás dele — gigante roxo de cabelo preto longo, ombreiras douradas, soco pra frente; aura roxa.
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
    # STAR PLATINUM (atrás, à esquerda, maior)
    t.parte(massa([el(18,22,11,8,'P'),poly([(9,24),(27,24),(25,40),(11,40)],'P')],'P','p','Q'))
    t.parte(ret(10,30,26,31,'Y','y'))
    t.parte({**el(8,21,4,4,'Y','y','O'),**el(28,21,4,4,'Y','y','O')})
    sh=massa([el(18,9,6,6,'P')],'P','p','Q'); sh.update(massa([poly([(10,4),(18,1),(27,4),(28,16),(24,8),(12,8),(8,16)],'B')],'B','b','Z'))
    sh.update(ret(12,6,24,6,'R','r')); olhos(sh,[(14,10),(20,10)],'G','W',2,2); t.parte(sh)
    # punho do Star Platinum vindo pra frente (direita, por cima do Jotaro)
    t.parte({**linha([(27,22),(40,14),(52,12)],5,'P','p','Q'),**el(54,12,4,3.6,'P','p','Q'),**ret(48,10,49,14,'Y','y')})
    for i,(x,y) in enumerate([(56,6),(58,12),(56,18),(52,4)]): t.parte({(x,y):'L',(x+1,y):'L'},contorno=False)
    j=Tela(60,62,oy=17,ox=10); corpo(j)
    for y in range(62):
        for x in range(60):
            if j.G[y][x]!=' ': t.G[y][x]=j.G[y][x]
    return t
PAL={'K':'#100c18',**SK,'H':'#1e2550','h':'#10142e','I':'#36407a','C':'#1d2448','c':'#0f1430','D':'#3a4478','N':'#2a2a3a','n':'#18181f',
     'X':'#3a2a20','x':'#1e140e','Y':'#ffcc33','y':'#b07a10','O':'#fff090','E':'#2a8a8a','W':'#ffffff',
     'P':'#8a5ad8','p':'#5a30a0','Q':'#b890ff','B':'#14101c','b':'#06040a','Z':'#3a3050','R':'#e8283a','r':'#8a1020','G':'#30d0b0','L':'#ffffff'}
salvar('jotaro_evo' if evo else 'jotaro',build(),PAL)
