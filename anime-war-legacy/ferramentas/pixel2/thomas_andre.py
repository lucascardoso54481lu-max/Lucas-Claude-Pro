from lib2 import *
# THOMAS ANDRE (ref.: wiki/anime — "Golias": gigante MUSCULOSO, cabelo LOIRO longo e ondulado caindo nos ombros, barba loira curta,
# ÓCULOS ESCUROS, regata/colete preto colado com o peito largo, braços enormes nus, calça escura e botas; luta com os punhos).
# Pose: brigador em guarda — base bem larga, tronco inclinado, punhos cerrados à frente (um alto, um baixo), ombros enormes.
# Bem maior e mais largo que os outros humanos (~78 px), cabeça pequena em relação ao corpo.
def build():
    t=Tela(84,82,ox=4,oy=2)
    # cabelo longo atrás dos ombros
    t.parte(poly([(26,8),(44,8),(48,26),(44,34),(38,28),(32,30),(26,28),(22,34),(20,24)],'H','h','M'))
    # pernas grossas, base larga
    t.parte(linha([(27,52),(21,62),(17,72)],[11,9],'P','p','Q'))
    t.parte(linha([(42,52),(48,62),(50,72)],[11,9],'P','p','Q'))
    t.parte(poly([(9,70),(22,70),(23,77),(8,77)],'B','b','V')); t.parte(poly([(45,70),(57,70),(60,77),(45,77)],'B','b','V'))
    # cintura/cinto
    t.parte(poly([(24,44),(46,44),(47,54),(23,54)],'P','p','Q')); t.parte(ret(24,44,46,46,'N','n')); px(t,[(35,45)],'y')
    # tronco largo em V: regata preta colada
    t.parte(poly([(16,22),(54,22),(48,46),(22,46)],'C','c','D'))
    px(t,[(35,26),(35,29),(35,32),(34,35),(34,38),(29,30),(41,30),(30,31),(40,31)],'c')  # peitoral/abdômen
    # ombros/deltoides nus enormes
    t.parte(el(17,26,7,6,'S','s','T')); t.parte(el(53,26,7,6,'S','s','T'))
    # braço de trás: punho baixo à frente da barriga
    t.parte(linha([(13,30),(12,40),(22,44)],[8,7],'S','s','T'))
    t.parte(el(24,43,4.6,4.2,'S','s','T')); px(t,[(22,41),(24,41),(26,42)],'s')
    # braço da frente: punho alto em guarda diante do rosto
    t.parte(linha([(57,29),(64,36),(63,24)],[8,7],'S','s','T'))
    t.parte(el(62,20,4.8,4.4,'S','s','T')); px(t,[(60,18),(62,18),(64,19)],'s')
    px(t,[(15,34),(58,34),(14,38)],'s')
    # pescoço grosso + cabeça
    t.parte(ret(30,16,39,22,'S','s'))
    t.parte(el(35,11,6.2,7.2,'S','s','T'))
    # óculos escuros
    px(t,[(29,10),(30,10),(31,10),(32,10),(33,10),(34,10),(35,10),(36,10),(37,10),(38,10),(39,10),(40,10)],'K')
    px(t,[(30,11),(31,11),(32,11),(33,11),(37,11),(38,11),(39,11),(40,11)],'G'); px(t,[(31,12),(32,12),(38,12),(39,12)],'G')
    px(t,[(30,11),(37,11)],'g')
    # barba loira curta + sorriso
    t.parte(poly([(29,13),(31,17),(35,19),(39,17),(41,13),(39,15),(35,16),(31,15)],'H','h'),contorno=False)
    px(t,[(33,16),(34,16),(35,16),(36,16),(37,16)],'W'); px(t,[(35,13)],'s')
    # cabelo loiro ondulado: franja aberta pro lado, volume no topo, mechas onduladas
    hair=[(28,12),(27,6),(30,2),(35,0),(40,1),(43,5),(43,12),(41,8),(38,7),(35,6),(32,7),(30,9)]
    t.parte(poly(hair,'H','h','M'))
    for pts in [[(31,3),(30,6),(29,10)],[(36,2),(38,5)],[(40,3),(42,7),(42,11)]]:
        t.parte(linha(pts,1,'h'),contorno=False)
    px(t,[(33,1),(34,1),(36,1),(37,1),(32,2)],'M')
    return t
PAL={'K':'#120c08','S':'#e8b48e','s':'#b47a58','T':'#ffd6b4','H':'#e8c260','h':'#a87c2a','M':'#fff0a8','W':'#ffffff',
     'G':'#1a1a22','g':'#5a5a70','C':'#26262e','c':'#121216','D':'#40404c','P':'#3a3630','p':'#1e1c18','Q':'#5a554c',
     'N':'#5a3a1e','n':'#2e1c0c','y':'#e8c260','B':'#2a2420','b':'#14100e','V':'#4a423a'}
salvar('thomas_andre',build(),PAL,'#ffd23a')
