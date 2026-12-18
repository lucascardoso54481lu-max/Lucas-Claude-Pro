from lib2 import *
# SUNG JIN-WOO, MONARCA DAS SOMBRAS — MESMA pose de combate do Sung (pedido do usuário): base larga, tronco inclinado, as duas
# adagas em reverse grip com as lâminas para fora. O que muda é o visual do Monarca (ref.: wiki/anime): OLHOS ROXOS acesos,
# capa longa rasgada com forro roxo, ombreiras recortadas, armadura/casaco negro com veio roxo.
def build():
    # COMBAT IDLE: tronco inclinado pra frente (ombros 2px à frente do quadril), base larga (perna de trás estendida, da frente
    # flexionada), adaga na mão da frente à altura da cintura apontando em diagonal para cima/frente, braço livre erguido em
    # guarda diante do peito, cabeça 1px à frente e 1px abaixada (queixo baixo, olhar por baixo da franja).
    t=Tela(74,72,ox=5,oy=2)
    # MONARCA: capa longa atrás, forro roxo e barra rasgada (desenhada antes de tudo)
    t.parte(poly([(14,20),(38,20),(48,60),(42,57),(38,64),(32,58),(26,65),(20,58),(14,64),(9,57),(2,61)],'X','x','Z'))
    t.parte(poly([(15,21),(37,21),(44,54),(26,57),(6,54)],'x','x'))
    # abas do casaco atrás, abertas acompanhando a base larga
    t.parte(poly([(16,24),(35,24),(42,52),(34,49),(26,54),(18,49),(8,53)],'c','c'))
    # perna de trás estendida em diagonal + bota
    t.parte(linha([(21,41),(16,50),(12,57)],[6,5],'P','p','Q'))
    t.parte(poly([(6,56),(15,56),(16,61),(5,61)],'B','b','V'))
    # perna da frente flexionada + bota
    t.parte(linha([(28,41),(33,49),(33,57)],[6,5],'P','p','Q'))
    t.parte(poly([(30,56),(38,56),(41,61),(30,61)],'B','b','V'))
    # tronco inclinado: camisa + casaco aberto
    t.parte(poly([(20,22),(32,22),(30,42),(18,42)],'R','r','U'))
    px(t,[(26,24),(26,26),(25,28),(25,30),(25,32),(24,34),(24,36)],'r')
    t.parte(poly([(15,23),(23,22),(22,40),(17,47),(10,46)],'C','c','D'))
    t.parte(poly([(29,22),(37,24),(41,46),(34,47),(29,40)],'C','c','D'))
    t.parte(poly([(20,18),(23,21),(21,27),(17,23)],'C','c','D')); t.parte(poly([(32,18),(29,21),(31,27),(35,23)],'C','c','D'))
    # ombreiras recortadas da armadura do Monarca
    t.parte(poly([(10,24),(14,17),(21,19),(20,26),(13,28)],'C','c','D')); px(t,[(10,21),(12,18)],'D')
    t.parte(poly([(41,24),(37,17),(30,19),(31,26),(38,28)],'C','c','D'))
    px(t,[(26,25),(25,29),(25,33)],'X')
    # DUAS ADAGAS EM REVERSE GRIP (cabo na mão, lâmina saindo pelo lado do mindinho), lâminas apontando para FORA, uma para cada lado.
    # braço de trás: cotovelo junto ao corpo, mão diante da barriga; a lâmina sai para a ESQUERDA, quase horizontal, levemente curva
    t.parte(linha([(16,25),(12,32),(19,35)],5,'C','c','D'))
    px(t,[(22,32)],'G'); t.parte(ret(20,33,22,34,'N','n'))                       # pomo + ponta do cabo acima da mão
    t.parte(el(20,35.5,2.3,2.1,'S','s','T')); px(t,[(20,35),(21,36)],'s')
    t.parte(poly([(16,35),(17,38),(16,39),(15,36)],'G','g'))                     # guarda
    t.parte(poly([(15,36),(15,39),(9,40),(3,39),(1,37),(8,37)],'L','l','W')); px(t,[(12,38),(9,38),(6,38)],'l')
    # braço da frente: estendido para o lado na altura do peito; a lâmina sai para a DIREITA e um pouco para cima, levemente curva
    t.parte(linha([(36,25),(41,29),(46,30)],5,'C','c','D'))
    t.parte(ret(46,33,47,34,'N','n')); px(t,[(46,35)],'G')                       # cabo saindo por baixo da mão + pomo
    t.parte(el(47.5,30.5,2.3,2.2,'S','s','T')); px(t,[(47,30),(48,31)],'s')
    t.parte(poly([(49,27),(51,28),(50,31),(48,30)],'G','g')); px(t,[(50,29)],'J')
    t.parte(poly([(51,28),(57,24),(63,19),(65,19),(62,24),(52,31)],'L','l','W')); px(t,[(54,28),(57,26),(60,23)],'l')
    # cabeça 1px à frente e 1px abaixada
    t.ox+=2; t.oy+=1
    # pescoço + cabeça
    t.parte(ret(22,18,26,22,'S','s'))
    cab=el(24,12,6.6,7.6,'S','s','T')
    t.parte(cab)
    # rosto (à mão): olhos de lado a lado, sobrancelhas retas, nariz e boca discretos
    px(t,[(19,12),(20,12),(21,12),(26,12),(27,12),(28,12)],'K')        # pálpebra/cílio
    px(t,[(20,13),(21,13),(27,13),(28,13)],'E'); px(t,[(19,13),(26,13)],'Y')
    px(t,[(21,13),(27,13)],'e')
    px(t,[(19,10),(20,10),(21,10),(22,11),(26,11),(27,10),(28,10),(29,10)],'h')  # sobrancelhas
    px(t,[(24,15),(24,14)],'s'); px(t,[(23,17),(24,17)],'m')
    # cabelo liso com volume: UMA massa, topo largo e baixo (não redondo), franja em mechas pontudas até as sobrancelhas,
    # laterais caindo até a bochecha; as mechas são linhas contínuas de sombra (não pontos) + faixa de brilho
    hair=[(15,17),(14,10),(15,6),(18,3),(22,1),(27,1),(31,3),(34,6),(35,10),(34,17),(32,16),(31,11),(29,13),(28,9),(26,13),(24,9),(22,13),(20,9),(18,12),(17,16)]
    t.parte(poly(hair,'H'))
    for pts in [[(18,5),(17,9),(16,14)],[(21,4),(20,8),(19,11)],[(25,3),(24,7),(24,9)],[(28,4),(28,8),(29,11)],[(31,5),(32,9),(33,14)]]:
        t.parte(linha(pts,1,'h'),contorno=False)
    px(t,[(20,2),(21,2),(22,2),(23,2),(24,2),(19,3),(26,2),(27,2),(29,3),(30,3),(17,5),(32,6)],'M')
    px(t,[(21,3),(22,3),(28,3)],'M')
    t.ox-=2; t.oy-=1
    return t
PAL={'K':'#0a0814','S':'#ecc6ac','s':'#c08e76','T':'#ffe2cc','E':'#a65cff','e':'#e8d0ff','Y':'#f4e4ff','m':'#8c5458',
     'H':'#22233a','h':'#0f0f1e','M':'#55598a','C':'#1c1a2a','c':'#0c0b14','D':'#3a3654','R':'#2a2638','r':'#16141f','U':'#44405a',
     'P':'#24222f','p':'#121018','Q':'#3e3a52','B':'#22202a','b':'#0f0e14','V':'#3c3848','N':'#2a1c3a','n':'#160e20','G':'#8a6ae0','g':'#4e3a98',
     'J':'#e8d4ff','L':'#dfe3ec','l':'#8c93a6','W':'#ffffff','X':'#7a3ae0','x':'#2e1460','Z':'#b080ff'}
salvar('sung_jinwoo_warlord',build(),PAL,'#9a4dff')
