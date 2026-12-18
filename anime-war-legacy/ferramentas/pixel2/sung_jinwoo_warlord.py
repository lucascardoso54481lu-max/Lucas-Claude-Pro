from lib2 import *
# SUNG JIN-WOO, MONARCA DAS SOMBRAS (ref.: wiki/anime — mesmo cabelo preto liso com franja, OLHOS ROXOS acesos, armadura/casaco
# negro com ombreiras recortadas, CAPA longa rasgada com forro roxo, névoa roxa; adagas Kamish). Pose de comando: ereto e
# imponente, capa aberta atrás, braço da frente estendido para o lado com a palma aberta chamando as sombras (fumaça roxa),
# braço de trás baixo segurando uma adaga em reverse grip. Mais alto que o Sung normal, silhueta em triângulo pela capa.
def build():
    t=Tela(76,76,ox=4,oy=2)
    # capa longa atrás: forro roxo + borda negra rasgada
    t.parte(poly([(16,22),(40,22),(52,66),(46,62),(42,69),(36,63),(30,70),(24,63),(18,69),(13,62),(6,66)],'V','v','X'))
    t.parte(poly([(16,22),(40,22),(48,58),(28,62),(8,58)],'v','v'))
    # pernas firmes, base média
    t.parte(linha([(23,44),(20,54),(18,62)],[6,5],'P','p','Q'))
    t.parte(linha([(31,44),(34,54),(36,62)],[6,5],'P','p','Q'))
    t.parte(poly([(12,61),(21,61),(22,66),(11,66)],'B','b','V')); t.parte(poly([(32,61),(41,61),(43,66),(32,66)],'B','b','V'))
    # tronco: armadura negra com placas e veio roxo
    t.parte(poly([(19,22),(36,22),(35,46),(20,46)],'C','c','D'))
    t.parte(poly([(21,30),(34,30),(32,38),(23,38)],'C','c','D'))
    px(t,[(27,24),(27,26),(27,28),(27,32),(27,34),(27,36),(24,42),(30,42)],'V')
    t.parte(ret(20,40,35,41,'c'))
    # ombreiras recortadas em ponta
    t.parte(poly([(12,24),(16,17),(23,19),(22,26),(15,28)],'C','c','D')); px(t,[(11,22),(13,18)],'D')
    t.parte(poly([(43,24),(39,17),(32,19),(33,26),(40,28)],'C','c','D'))
    # braço de trás baixo + adaga em reverse grip apontando pra trás/baixo
    t.parte(linha([(16,26),(15,36),(17,42)],5,'C','c','D'))
    t.parte(el(17.5,43.5,2.3,2.1,'S','s','T'))
    t.parte(ret(17,40,18,41,'N','n')); t.parte(poly([(16,45),(18,45),(17,47)],'G','g'))
    t.parte(poly([(15,47),(18,47),(13,58),(11,59)],'L','l','W'))
    # braço da frente estendido para o lado, palma aberta, névoa roxa saindo da mão
    t.parte(linha([(40,26),(48,28),(55,26)],5,'C','c','D'))
    t.parte(el(57.5,25.5,2.4,2.2,'S','s','T')); px(t,[(59,24),(60,24),(59,26)],'S')
    t.parte(linha([(60,25),(64,22),(66,17),(64,12),(67,7),(71,4)],[5,4.4,3.6,3,2,1.2],'F','f','O'))
    t.parte(linha([(61,27),(66,28),(70,25),(72,21)],[3.6,3,2,1.2],'F','f','O'))
    t.parte(linha([(62,24),(65,19),(64,14)],1,'O'),contorno=False)
    # cabeça
    t.parte(ret(25,18,29,22,'S','s'))
    t.parte(el(27,12,6.4,7.4,'S','s','T'))
    px(t,[(22,12),(23,12),(24,12),(29,12),(30,12),(31,12)],'K')
    px(t,[(22,13),(23,13),(24,13),(29,13),(30,13),(31,13)],'E'); px(t,[(23,13),(30,13)],'O')
    
    px(t,[(27,15)],'s'); px(t,[(26,17),(27,17)],'m')
    hair=[(18,17),(17,10),(18,6),(21,3),(25,1),(30,1),(34,3),(37,6),(38,10),(37,17),(35,16),(34,10),(32,11),(31,8),(29,11),(27,8),(25,11),(23,8),(21,10),(20,16)]
    t.parte(poly(hair,'H'))
    for pts in [[(21,5),(20,9),(19,14)],[(24,4),(23,8),(23,11)],[(28,3),(27,7),(27,10)],[(31,4),(31,8),(32,11)],[(34,5),(35,9),(36,14)]]:
        t.parte(linha(pts,1,'h'),contorno=False)
    px(t,[(23,2),(24,2),(25,2),(26,2),(27,2),(22,3),(29,2),(30,2),(32,3),(33,3),(20,5),(35,6)],'M')
    return t
PAL={'K':'#0a0814','S':'#ecc6ac','s':'#c08e76','T':'#ffe2cc','E':'#a65cff','O':'#f0d8ff','m':'#8c5458',
     'H':'#22233a','h':'#0f0f1e','M':'#55598a','C':'#1c1a2a','c':'#0c0b14','D':'#3a3654','V':'#7a3ae0','v':'#2e1460','X':'#b080ff',
     'P':'#24222f','p':'#121018','Q':'#3e3a52','B':'#22202a','b':'#0f0e14','N':'#2a1c3a','n':'#160e20','G':'#8a6ae0','g':'#4e3a98',
     'L':'#dfe3ec','l':'#8c93a6','W':'#ffffff','F':'#9a4dff','f':'#4e1aa8','O':'#e8d0ff'}
salvar('sung_jinwoo_warlord',build(),PAL,'#9a4dff')
