from lib2 import *
# CHOI JONG-IN (ref.: wiki/anime — cabelo VERMELHO-vinho repartido de lado com franja caindo sobre a testa, ÓCULOS retangulares
# de aro preto, terno vermelho trespassado (6 botões), camisa escura e gravata, sapatos marrons; mago de fogo).
# Pose: elegante e confiante — mão de trás no bolso, braço da frente estendido com a palma aberta conjurando uma bola de fogo,
# base 3/4 com o pé da frente à frente. A chama é a "arma": grande, em 3 tons, presa à mão.
def build():
    t=Tela(66,70,ox=3,oy=2)
    # pernas (calça vermelha), base em passo
    t.parte(linha([(21,40),(19,50),(17,59)],[6,5],'R','r','Q'))
    t.parte(linha([(28,40),(31,50),(32,59)],[6,5],'R','r','Q'))
    t.parte(poly([(11,58),(19,58),(20,63),(10,63)],'B','b','V')); t.parte(poly([(29,58),(37,58),(39,63),(29,63)],'B','b','V'))
    # paletó trespassado: abas até o quadril
    t.parte(poly([(17,21),(33,21),(35,44),(26,45),(16,44)],'R','r','Q'))
    t.parte(poly([(22,21),(28,21),(26,29)],'C','c'))           # camisa escura no V
    t.parte(linha([(25,22),(25,28)],1.4,'G'),contorno=False)    # gravata
    t.parte(linha([(21,22),(25,31)],1,'r'),contorno=False); t.parte(linha([(29,22),(26,31)],1,'r'),contorno=False)  # lapelas
    px(t,[(22,32),(28,32),(22,36),(28,36),(22,40),(28,40)],'y')  # 6 botões
    px(t,[(25,33),(25,35),(25,37),(25,39),(25,41),(25,43)],'r')
    # braço de trás: mão no bolso
    t.parte(linha([(17,23),(14,31),(18,38)],4.8,'R','r','Q'))
    # braço da frente estendido, palma para cima
    t.parte(linha([(33,23),(39,28),(45,29)],4.8,'R','r','Q'))
    px(t,[(44,27),(44,28),(44,29),(44,30),(44,31)],'B')        # punho da camisa
    t.parte(el(47.5,29.5,2.4,2.0,'S','s','T')); px(t,[(49,28),(50,28)],'S')
    # BOLA DE FOGO sobre a palma
    t.parte(poly([(42,24),(44,16),(47,20),(49,10),(52,18),(55,13),(55,22),(53,27),(45,27)],'F','f','O'),contorno=True)
    t.parte(el(49,22.5,3.6,3.4,'O','F'),contorno=False); t.parte(el(49,23,1.8,1.8,'Y'),contorno=False)
    # cabeça
    t.ox+=1
    t.parte(ret(23,17,27,21,'S','s'))
    t.parte(el(25,11,6.0,7.0,'S','s','T'))
    # óculos retangulares
    px(t,[(19,11),(20,11),(21,11),(22,11),(23,11),(26,11),(27,11),(28,11),(29,11),(30,11),(24,12),(25,12)],'K')
    px(t,[(19,12),(23,12),(26,12),(30,12),(19,13),(23,13),(26,13),(30,13),(20,14),(21,14),(22,14),(27,14),(28,14),(29,14)],'K')
    px(t,[(20,12),(22,12),(27,12),(29,12)],'L'); px(t,[(21,13),(28,13)],'E'); px(t,[(20,13),(22,13),(27,13),(29,13),(21,12),(28,12)],'L')
    px(t,[(25,14)],'s'); px(t,[(25,16),(26,16)],'m')
    # cabelo vermelho repartido: volume no topo, franja longa caindo em mechas até os óculos, laterais curtas
    hair=[(18,13),(17,7),(19,3),(22,1),(27,0),(31,1),(34,4),(35,8),(34,14),(32,11),(31,8),(29,10),(27,7),(25,10),(23,7),(21,10),(20,8),(19,10)]
    t.parte(poly(hair,'H','h','M'))
    for pts in [[(21,2),(20,5),(19,9)],[(24,2),(26,5),(27,7)],[(28,2),(31,5),(32,9)],[(32,3),(34,7)]]:
        t.parte(linha(pts,1,'h'),contorno=False)
    px(t,[(22,2),(23,1),(25,1),(26,1),(27,1),(29,2),(30,2)],'M'); px(t,[(21,3)],'h')
    return t
PAL={'K':'#120a0e','S':'#f2cdb4','s':'#c9957c','T':'#ffe6d4','E':'#5a3a30','L':'#cfe2f5','Y':'#fffbe0','m':'#9c5c52',
     'H':'#9c2238','h':'#5a0e20','M':'#d24a62','R':'#c42a3e','r':'#7a1424','Q':'#e65468','C':'#2a2230','c':'#16121a','G':'#141018',
     'y':'#f0d8a0','B':'#6a3e24','b':'#3a2012','V':'#946040','F':'#ff7a1a','f':'#c43a0a','O':'#ffd23a'}
salvar('choi_jongin',build(),PAL,'#ff7a1a')
