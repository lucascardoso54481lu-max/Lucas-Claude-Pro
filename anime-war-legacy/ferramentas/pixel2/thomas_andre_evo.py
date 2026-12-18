from lib2 import *
# THOMAS ANDRE ★ (ref.: manhwa — "Golias" com a habilidade de Reforço total: o corpo se cobre de uma ARMADURA DOURADA/brilho
# dourado tipo couraça natural, aura amarela, cabelo loiro longo esvoaçando, óculos escuros; bloqueia com os ANTEBRAÇOS CRUZADOS
# diante do rosto). Pose diferente da base: guarda fechada com os braços cruzados à frente da cabeça, base larga, tronco gigante.
def build():
    t=Tela(88,86,ox=4,oy=4)
    # aura dourada atrás
    t.parte(poly([(14,30),(10,14),(22,20),(26,4),(36,16),(44,0),(52,16),(62,4),(66,20),(78,14),(74,30),(60,44),(28,44)],'F','f','O'))
    # cabelo longo
    t.parte(poly([(30,10),(54,10),(60,30),(54,36),(30,36),(24,30)],'H','h','M'))
    # pernas e botas
    t.parte(linha([(32,56),(25,66),(21,76)],[12,10],'P','p','Q')); t.parte(linha([(52,56),(59,66),(62,76)],[12,10],'P','p','Q'))
    t.parte(poly([(12,74),(26,74),(27,80),(11,80)],'B','b','V')); t.parte(poly([(57,74),(71,74),(73,80),(57,80)],'B','b','V'))
    t.parte(poly([(28,48),(56,48),(57,58),(27,58)],'P','p','Q')); t.parte(ret(28,48,56,50,'N','n'))
    # tronco gigante com placas douradas (Reforço)
    t.parte(poly([(18,26),(66,26),(58,50),(26,50)],'C','c','D'))
    for pts in [[(42,30),(42,48)],[(30,44),(54,44)]]: t.parte(linha(pts,1,'F'),contorno=False)
    # ombros
    t.parte(el(19,30,8,7,'S','s','T')); t.parte(el(65,30,8,7,'S','s','T'))
    # BRAÇOS CRUZADOS em X diante do peito (antebraços dourados), punhos junto aos ombros opostos
    t.parte(linha([(14,34),(24,44),(52,30)],[10,9],'S','s','T')); t.parte(linha([(70,34),(60,44),(32,30)],[10,9],'S','s','T'))
    t.parte(linha([(30,41),(46,33)],8,'G','g','Y')); t.parte(linha([(54,41),(38,33)],8,'G','g','Y'))
    t.parte(el(53,29,4.6,4.2,'S','s','T')); t.parte(el(31,29,4.6,4.2,'S','s','T'))
    t.parte(linha([(26,42),(48,32)],1,'Y'),contorno=False); t.parte(linha([(58,42),(36,32)],1,'Y'),contorno=False)
    # cabeça
    t.parte(ret(37,20,47,26,'S','s'))
    t.parte(el(42,16,6.4,7.4,'S','s','T'))
    px(t,[(36,15),(37,15),(38,15),(39,15),(40,15),(41,15),(42,15),(43,15),(44,15),(45,15),(46,15),(47,15)],'K')
    px(t,[(37,16),(38,16),(39,16),(40,16),(44,16),(45,16),(46,16),(47,16)],'k')
    t.parte(poly([(36,18),(38,22),(42,24),(46,22),(48,18),(46,20),(42,21),(38,20)],'H','h'),contorno=False)
    hair=[(35,17),(34,11),(37,7),(42,5),(47,6),(50,10),(50,17),(48,13),(45,12),(42,11),(39,12),(37,14)]
    t.parte(poly(hair,'H','h','M'))
    return t
PAL={'K':'#120c08','k':'#2a2a36','S':'#e8b48e','s':'#b47a58','T':'#ffd6b4','H':'#f0c860','h':'#a87c2a','M':'#fff0a8',
     'G':'#d8a838','g':'#8a6418','Y':'#fff0a0','F':'#ff9a20','f':'#c05a08','O':'#ffd890','C':'#26262e','c':'#121216','D':'#40404c',
     'P':'#3a3630','p':'#1e1c18','Q':'#5a554c','N':'#5a3a1e','n':'#2e1c0c','B':'#2a2420','b':'#14100e','V':'#4a423a'}
salvar('thomas_andre_evo',build(),PAL,'#ffd23a')
