from lib import *
# ROCK LEE — cabelo preto em cuia brilhante, sobrancelhas enormes, olhos redondos, macacão verde, polainas laranja,
# bandana vermelha na cintura, faixas nas mãos. Pose: Konoha Senpū — chute alto lateral, braços em guarda.
def build():
    t=Tela(46,46,oy=4)
    t.parte({**poly([(13,29),(20,29),(18,37),(12,37)],'G','g','F'),**ret(11,33,18,35,'O','o')})
    t.parte(ret(10,37,18,40,'X','x'))
    # perna do chute: diagonal para a direita e para cima
    tr=poly([(13,19),(28,19),(29,30),(12,30)],'G','g','F'); tr.update(ret(12,27,29,29,'R','r'))
    t.parte(tr)
    t.parte({**linha([(22,30),(31,28),(38,24)],4,'G','g','F'),**ret(30,26,33,30,'O','o')})
    t.parte(poly([(38,21),(43,22),(42,26),(37,26)],'X','x'))
    t.parte({**linha([(13,21),(9,24),(10,19)],3.2,'G','g','F'),**el(10,16.5,2.2,2,'C','c')})
    t.parte({**linha([(28,21),(31,25),(27,26)],3.2,'G','g','F'),**el(25.5,25.5,2,2,'C','c')})
    cab=massa([el(21,8,8.5,7,'H'),ret(13,8,29,14,'H')],'H','h','I')
    face=ret(15,9,27,17,'S','s'); face.update(ret(16,18,26,18,'S','s')); cab.update(face)
    cab.update(ret(15,8,27,8,'H'))
    cab.update(ret(16,10,19,11,'K')); cab.update(ret(23,10,26,11,'K'))
    for cx in (17.5,24.5):
        cab.update(el(cx,13.5,2.2,2.2,'W'))
        cab[(int(cx),13)]='K'; cab[(int(cx),14)]='K'
    tira(cab,[(19,16),(20,16),(21,16),(22,16),(23,16)],'K')
    t.parte(cab)
    return t
PAL={'K':'#120e14',**SK,'H':'#16161e','h':'#08080c','I':'#4a4e6a','G':'#3aa04a','g':'#1f6a2c','F':'#66c870','O':'#ff8a1f','o':'#c75e0a',
     'R':'#d8343e','r':'#8e1a26','X':'#7a5a3a','x':'#4a3420','C':'#f0ece0','c':'#b8b0a0','W':'#ffffff'}
salvar('rock_lee',build(),PAL)
