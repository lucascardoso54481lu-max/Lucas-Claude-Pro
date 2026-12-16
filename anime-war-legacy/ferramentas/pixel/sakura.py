from lib import *
# SAKURA — cabelo rosa curto com franja, bandana vermelha na testa (estilo Shippuden), olhos verdes, losango na testa? (não, base),
# blusa vermelha sem mangas com círculo branco, short preto, luvas pretas. Pose: soco forte para baixo (força monstruosa), punho erguido.
def build():
    t=Tela(42,46,oy=4)
    t.parte({**ret(13,29,19,33,'X','x'),**ret(22,29,28,33,'X','x')})
    t.parte({**ret(14,33,18,36,'S','s'),**ret(23,33,27,36,'S','s')})
    t.parte({**ret(12,36,19,40,'X','x'),**ret(22,36,29,40,'X','x')})
    tr=poly([(13,19),(28,19),(29,30),(12,30)],'R','r','Q'); tr.update(ret(13,27,28,30,'P','p'))
    t.parte(tr)
    t.parte({**linha([(13,21),(9,24),(9,18)],3.2,'S','s'),**el(9,15.5,2.4,2.2,'X','x','Z')})
    t.parte({**linha([(28,21),(32,25),(33,28)],3.2,'S','s'),**el(33,30,2.6,2.4,'X','x','Z')})
    cab=massa([el(20.5,8.5,9.5,7.5,'H'),ret(11,8,14,18,'H'),ret(27,8,30,18,'H')],'H','h','I')
    face=ret(14,9,27,17,'S','s'); face.update(ret(15,18,26,18,'S','s')); cab.update(face)
    cab.update(ret(12,6,29,7,'R','r')); cab.update(ret(18,6,23,7,'M','m','A'))
    cab.update(massa([poly([(14,8),(27,8),(27,10),(23,10),(20,13),(18,10),(14,11)],'H')],'H','h','I'))
    olhos(cab,[(16,12),(23,12)],'G','W',3,2)
    tira(cab,[(16,11),(18,11),(23,11),(25,11)],'K')
    tira(cab,[(20,16),(21,16)],'N')
    t.parte(cab)
    return t
PAL={'K':'#1a1018',**SK,'H':'#ffa6c8','h':'#d8709a','I':'#ffd6e6','R':'#d8343e','r':'#8e1a26','Q':'#ff6a6e','P':'#e8b8c8','p':'#b88898',
     'X':'#26222e','x':'#121016','Z':'#46404e','M':'#c8ccd6','m':'#6e7484','A':'#ffffff','G':'#2aa86a','W':'#ffffff','N':'#c0506a'}
salvar('sakura',build(),PAL)
