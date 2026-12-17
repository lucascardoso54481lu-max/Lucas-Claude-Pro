from lib import *
import sys
# KAIDO — gigante, chifres curvos brancos, cabelo preto longo e volumoso, barba, corrente de bolas brancas na cintura/ombro,
# colete roxo com corda, kanabō de espinhos. Base: kanabō erguido sobre o ombro, punho fechado.
# ASCENDIDO: forma Dragão Azul GRANDE e ENROLADO — corpo azul dá uma volta inteira com a cauda enrolada dentro, barriga creme,
# crina laranja nas costas, 3 patas com garras brancas, cabeça com chifres brancos, bigodes dourados e boca aberta (Bolo Breath).
evo=len(sys.argv)>1
def base():
    t=Tela(52,50,oy=4)
    t.parte(massa([el(25,14,13,9,'H'),poly([(12,14),(6,34),(16,30)],'H'),poly([(38,14),(44,34),(34,30)],'H')],'H','h','I'))
    t.parte({**poly([(14,31),(24,31),(22,41),(12,41)],'X','x','Z'),**poly([(26,31),(36,31),(38,41),(28,41)],'X','x','Z')})
    t.parte({**ret(11,41,21,44,'X','x'),**ret(28,41,39,44,'X','x')})
    tr=poly([(15,19),(35,19),(35,31),(15,31)],'S','s','L'); tr.update(poly([(15,19),(20,19),(19,31),(15,31)],'P','p','Q')); tr.update(poly([(30,19),(35,19),(35,31),(31,31)],'P','p','Q'))
    tira(tr,[(25,21),(25,22),(25,23),(22,25),(28,25)],'s')
    tr.update(ret(15,27,35,29,'P','p'))
    for x in range(16,35,3): tr.update({(x,28):'C',(x+1,28):'C'})
    t.parte(tr)
    t.parte({**linha([(42,4),(34,30)],3,'N','n','G'),**{(41,7):'C',(39,13):'C',(37,19):'C',(43,5):'C',(40,10):'C'}})
    t.parte({**linha([(36,21),(40,24),(36,28)],4.4,'S','s','L'),**el(35.5,28,2.6,2.4,'S','s')})
    t.parte({**linha([(14,21),(9,26),(10,32)],4.4,'S','s','L'),**el(10,33,2.6,2.4,'S','s')})
    cab=ret(17,7,33,17,'S','s','L'); cab.update(ret(18,18,32,18,'S','s'))
    cab.update(massa([poly([(16,7),(34,7),(33,10),(25,8),(17,10)],'H')],'H','h','I'))
    cab.update(massa([poly([(19,15),(31,15),(28,20),(22,20)],'H')],'H','h'))
    tira(cab,[(19,10),(20,10),(21,11),(31,10),(30,10),(29,11)],'K')
    olhos(cab,[(20,12),(28,12)],'K','W',2,2)
    tira(cab,[(22,15),(23,15),(27,15),(28,15)],'H')
    t.parte(cab)
    t.parte(massa([poly([(19,7),(12,2),(14,-3),(15,1),(21,5)],'C')],'C','c','A')); t.parte(massa([poly([(31,7),(38,2),(36,-3),(35,1),(29,5)],'C')],'C','c','A'))
    return t
def dragao():
    # dragão grande ENROLADO: corpo dá uma volta inteira, cauda enrolada dentro do laço, 3 patas com garras, cabeça no alto à direita
    import math
    t=Tela(62,60,oy=2)
    corpo=[(40,15),(34,22),(22,24),(12,31),(10,41),(18,49),(32,51),(45,47),(51,38),(46,30),(36,31)]
    cauda=[(36,31),(30,37),(31,43),(37,43),(39,39)]
    C=(30,38)
    def lado(pts,d):
        out=[]
        for i in range(len(pts)-1):
            (x1,y1),(x2,y2)=pts[i],pts[i+1]
            for k in range(4):
                u=k/4; x=x1+(x2-x1)*u; y=y1+(y2-y1)*u
                vx,vy=x-C[0],y-C[1]; n=math.hypot(vx,vy) or 1
                out.append((x+vx/n*d,y+vy/n*d))
        return out
    # crina/espinhos laranja do lado de fora (atrás do corpo)
    for i,(x,y) in enumerate(lado(corpo,5)[2::3]):
        vx,vy=x-C[0],y-C[1]; n=math.hypot(vx,vy) or 1
        t.parte(poly([(x-vy/n*1.6,y+vx/n*1.6),(x+vx/n*4,y+vy/n*4),(x+vy/n*1.6,y-vx/n*1.6)],'O','o','E'))
    # cauda (dentro do laço) com tufo laranja
    t.parte(linha(cauda,[6,5,4,3],'B','b','A'))
    t.parte(massa([poly([(39,39),(44,35),(42,40),(45,42),(40,42)],'O')],'O','o','E'))
    # patas traseiras (atrás do corpo, pra baixo)
    for (x0,y0,x1,y1) in [(17,47,13,56),(43,47,47,56)]:
        t.parte(linha([(x0,y0),((x0+x1)/2+1,y1-4),(x1,y1)],[4,3.4],'B','b','A'))
        t.parte(ret(x1-2,y1,x1+2,y1+1,'B','b'))
        t.parte({(x1-3,y1+2):'C',(x1,y1+2):'C',(x1+3,y1+2):'C'},contorno=False)
    # corpo principal (por cima)
    cp=linha(corpo,[8,8.5,8.5,8.5,8.5,8.5,8.5,8,7.5,7],'B','b','A')
    bar=linha(lado(corpo,-2.4),2.4,'C')
    for p in bar:
        if p in cp and cp[p]!='K': cp[p]='C'
    for i,(x,y) in enumerate(lado(corpo,-2.4)):
        p=(round(x),round(y))
        if i%3==0 and p in cp: cp[p]='c'
    for (x,y) in lado(corpo,1.8)[1::4]:
        p=(round(x),round(y))
        if p in cp: cp[p]='b'
    t.parte(cp)
    # pata dianteira com garras (sai do peito)
    t.parte(linha([(30,25),(27,30),(29,34)],[4,3.4],'B','b','A'))
    t.parte(ret(27,34,31,35,'B','b')); t.parte({(26,36):'C',(29,37):'C',(32,36):'C'},contorno=False)
    t.parte(linha([(18,27),(13,22),(10,24)],[3.6,3],'B','b','A'))
    t.parte({(8,22):'C',(8,25):'C',(10,21):'C'},contorno=False)
    # crina atrás da cabeça
    t.parte(massa([poly([(38,14),(30,4),(37,8),(36,0),(42,7),(46,1),(46,9)],'O')],'O','o','E'))
    # cabeça: crânio + focinho + mandíbula aberta
    cab=massa([el(45,11,7,5.6,'B'),poly([(48,7),(60,10),(60,14),(48,14)],'B')],'B','b','A')
    cab.update(massa([poly([(46,15),(60,17),(58,20),(46,19)],'B')],'B','b'))
    cab.update(ret(48,14,59,15,'R','r'))
    for x in (50,53,56): cab.update({(x,14):'W',(x+1,16):'W'})
    cab.update({(59,10):'K'})
    tira(cab,[(43,8),(44,8),(45,8),(46,9)],'K'); cab.update({(44,9):'Y',(45,9):'R',(43,9):'Y'})
    tira(cab,[(47,18),(50,18),(53,18)],'C')
    t.parte(cab)
    t.parte(massa([poly([(42,7),(36,0),(35,-3),(39,2),(45,6)],'C')],'C','c','A'))
    t.parte(massa([poly([(47,6),(49,-1),(51,-3),(50,2),(49,7)],'C')],'C','c','A'))
    t.parte({**linha([(58,12),(61,6),(60,2)],0.8,'Y'),**linha([(57,19),(61,25),(60,30)],0.8,'Y')},contorno=False)
    return t
PAL={'K':'#160e14','S':'#d8a07a','s':'#9a6a48','L':'#f0c8a0','H':'#1c1a24','h':'#0c0b10','I':'#3a3c55','X':'#2a2632','x':'#14121a','Z':'#46404e',
     'P':'#6a3aa8','p':'#3e1e6a','Q':'#9a6ad8','C':'#f2eee2','c':'#b8b0a0','A':'#ffffff','N':'#2a2a30','n':'#141418','G':'#4a4a54','W':'#ffffff',
     'B':'#3a7ad8','b':'#1e4890','Y':'#ffd23a','O':'#ff8a2a','o':'#c0560a','E':'#ffc070','R':'#e0202a','r':'#8a1018'}
salvar('kaido_evo' if evo else 'kaido',dragao() if evo else base(),PAL)
