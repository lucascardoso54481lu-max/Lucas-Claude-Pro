from lib import *
# TRUNKS DO FUTURO — cabelo lilás liso repartido no meio, jaqueta azul da Capsule Corp, regata preta, calça cinza escura,
# cinto amarelo, botas amarelas. Pose: espada erguida na diagonal com a mão da frente, a outra mão aberta à frente.
def build():
    t=Tela(44,46,oy=2)
    t.parte({**poly([(13,29),(21,29),(19,37),(11,37)],'G','g','F'),**poly([(22,29),(30,29),(32,37),(24,37)],'G','g','F')})
    t.parte({**ret(10,36,18,40,'Y','y'),**ret(24,36,33,40,'Y','y')})
    tr=poly([(13,20),(30,20),(30,29),(13,29)],'J','j','L')
    tr.update(poly([(18,20),(25,20),(24,28),(19,28)],'X','x')); tr.update(ret(13,27,30,28,'Y','y')); tr.update({(15,23):'C',(15,24):'C'})
    t.parte(tr)
    # braço esquerdo (tela) aberto à frente
    t.parte({**linha([(13,21),(9,26)],3.6,'J','j','L'),**el(8,28,2.2,2,'S','s')})
    # espada: lâmina longa diagonal para cima à direita, cabo na mão
    t.parte({**linha([(32,27),(41,5)],2.2,'B','b','A'),**linha([(31,29),(32.5,26)],1.8,'N','n')})
    t.parte(linha([(29.5,26.5),(34.5,28.5)],1.6,'Y','y'))
    t.parte({**linha([(29,21),(32,26)],3.6,'J','j','L'),**el(32,28,2.2,2,'S','s')})
    cab=massa([el(22,8,9.5,7.5,'H'),poly([(12.5,8),(16,4),(15,18),(13,17)],'H'),poly([(31.5,8),(28,4),(29,18),(31,17)],'H')],'H','h','I')
    face=ret(15,9,28,17,'S','s'); face.update(ret(16,18,27,18,'S','s')); cab.update(face)
    cab.update(massa([poly([(15,8),(21,8),(15,13)],'H'),poly([(22,8),(28,8),(28,13)],'H'),poly([(20,8),(23,8),(21.5,10)],'H')],'H','h','I'))
    tira(cab,[(17,12),(18,12),(25,12),(26,12)],'K')
    olhos(cab,[(17,13),(25,13)],'E','W',2,2)
    tira(cab,[(21,16),(22,16)],'M')
    t.parte(cab)
    return t
PAL={'K':'#14101e','H':'#b39ddb','h':'#7e68a8','I':'#d8ccf2',**SK,'J':'#3348a8','j':'#1f2c70','L':'#5a72d0','X':'#1c1c24','x':'#0e0e14','C':'#d8dce8',
     'G':'#4a4a56','g':'#2c2c36','F':'#6a6a78','Y':'#f2c232','y':'#b88a14','B':'#e8eef8','b':'#9aa4bf','A':'#ffffff','N':'#5a3a20','n':'#3a2410',
     'E':'#3a5fb0','M':'#8a4a3a','W':'#ffffff'}
salvar('trunks',build(),PAL)
