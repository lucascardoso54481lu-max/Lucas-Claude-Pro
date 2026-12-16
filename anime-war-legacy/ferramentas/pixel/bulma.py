from lib import *
# BULMA — cabelo azul-turquesa curto com franja e laço vermelho, macacão/vestido rosa com "BULMA", botas.
# Pose: levanta a cápsula Hoi-Poi numa mão e acena com a outra, sem guarda de luta (é cientista).
def build():
    t=Tela(40,46,oy=4)
    t.parte({**ret(14,30,18,37,'S','s'),**ret(21,30,25,37,'S','s')})
    t.parte({**ret(12,36,18,40,'N','n'),**ret(21,36,27,40,'N','n')})
    tr=poly([(13,19),(26,19),(29,31),(10,31)],'P','p','Q'); tr.update(ret(12,25,27,26,'N','n'))
    t.parte(tr)
    t.parte({**linha([(13,20),(8,22),(7,17)],3,'P','p'),**el(7,15,2,2,'S','s')})
    t.parte({**ret(5,10,9,13,'C','c'),**{(6,11):'D'}})
    t.parte({**linha([(26,20),(30,24),(32,22)],3,'P','p'),**el(33,20,2,2,'S','s')})
    cab=massa([el(19.5,8,9,7.5,'H'),ret(10,8,13,18,'H'),ret(26,8,29,18,'H')],'H','h','I')
    face=ret(13,9,26,17,'S','s'); face.update(ret(14,18,25,18,'S','s')); cab.update(face)
    cab.update(massa([poly([(13,8),(26,8),(26,11),(22,10),(19,12),(16,10),(13,11)],'H')],'H','h','I'))
    cab.update(massa([el(26,3,2.5,2,'R'),el(29,4,2,2,'R')],'R','r'))
    olhos(cab,[(15,12),(22,12)],'E','W',3,2)
    tira(cab,[(15,11),(17,11),(22,11),(24,11)],'K')
    tira(cab,[(19,16),(20,16)],'M')
    t.parte(cab)
    return t
PAL={'K':'#1a1018','H':'#3cc6c6','h':'#1e8790','I':'#8ef0ea',**SK,'P':'#f07ab0','p':'#b8487e','Q':'#ffb0d4','N':'#7a3a52','n':'#4a1e30',
     'C':'#e8e8f0','c':'#9a9aac','D':'#ff5050','R':'#e0343e','r':'#8e1a26','E':'#2a72c8','W':'#ffffff','M':'#c0506a'}
salvar('bulma',build(),PAL)
