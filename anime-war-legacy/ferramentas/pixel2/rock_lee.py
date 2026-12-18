from kit import *
# ROCK LEE (ref.: anime — corte TIGELA preto liso e brilhante, SOBRANCELHAS enormes e grossas, olhos redondos, macacão VERDE
# colado, polainas LARANJA nas canelas, bandana vermelha na cintura, mãos enfaixadas). Pose clássica de guarda do Lee: mão da
# frente estendida com a palma pra cima chamando, mão de trás nas costas, base larga e baixa. ~56px.
def build():
    t=Tela(62,60,ox=3,oy=4)
    t.parte(linha([(20,34),(12,42),(8,49)],[5.4,4.8],'G','g','J')); t.parte(linha([(11,43),(8,48)],5,'O','o','Q')); bota(t,8,48,8,4,-1,('B','b','V'))
    t.parte(linha([(27,34),(35,41),(38,49)],[5.4,4.8],'G','g','J')); t.parte(linha([(36,43),(38,48)],5,'O','o','Q')); bota(t,35,48,8,4,1,('B','b','V'))
    t.parte(poly([(17,16),(30,16),(31,36),(16,36)],'G','g','J')); t.parte(ret(16,30,31,32,'R','r'))
    t.parte(linha([(18,19),(13,25),(17,30)],4.4,'G','g','J'))
    t.parte(linha([(29,19),(37,22),(44,22)],4.4,'G','g','J')); t.parte(el(46,21,2.6,2.2,'W','w'))
    px(t,[(47,19),(48,19),(49,20)],'W')
    t.parte(ret(21,12,26,16,'S','s'))
    rosto(t,23.5,7,6,6.6,olhos=(-2.5,3),oy=1,olho='E',sobr=None,larg=3)
    px(t,[(19,6),(20,6),(21,6),(22,6),(19,7),(20,7),(21,7),(25,6),(26,6),(27,6),(28,6),(26,7),(27,7),(28,7)],'K')
    hair=[(17,9),(16,3),(18,-1),(23,-3),(28,-1),(31,3),(31,9),(30,4),(17,4)]
    t.parte(poly(hair,'H','h','M')); px(t,[(21,-2),(22,-2),(23,-1),(26,-2)],'M')
    return t
PAL={'K':'#0a0a0a','S':'#f2d2b4','s':'#c49a7c','T':'#ffe8d4','E':'#141414','Y':'#ffffff','m':'#9c4a3a','H':'#141418','h':'#000000','M':'#5a6080',
     'G':'#3aa84a','g':'#1e6a28','J':'#6ad070','O':'#ff8a1f','o':'#c45a0a','Q':'#ffb060','R':'#c62838','r':'#7a1018',
     'W':'#f0ece4','w':'#b0a898','B':'#3a2a1a','b':'#1e140a','V':'#5a4430'}
salvar('rock_lee',build(),PAL,'#6ad070')
