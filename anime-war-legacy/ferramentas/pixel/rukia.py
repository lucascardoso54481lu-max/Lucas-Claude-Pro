from lib import *
# RUKIA — baixinha, cabelo preto curto na altura do queixo com uma mecha entre os olhos, olhos grandes violeta,
# shihakusho preto, Sode no Shirayuki branca com fita longa. Pose: Some no Mai — espada branca apontada para frente/baixo com fita esvoaçando e gelo.
def build():
    t=Tela(48,46,oy=6)
    t.parte({**poly([(14,30),(20,30),(19,37),(13,37)],'X','x','Z'),**poly([(21,30),(27,30),(29,37),(22,37)],'X','x','Z')})
    t.parte({**ret(12,37,19,40,'C','c'),**ret(22,37,30,40,'C','c')})
    tr=poly([(14,20),(27,20),(28,31),(13,31)],'X','x','Z'); tr.update(poly([(18,20),(23,20),(20.5,24)],'C','c')); tr.update(ret(13,28,28,29,'C','c'))
    t.parte(tr)
    t.parte({**linha([(30,28),(45,34)],1.4,'B','b','A'),**ret(28,27,30,29,'C','c')})
    t.parte(linha([(28,29),(32,36),(38,38),(42,40)],0.7,'C'),contorno=False)
    t.parte({**el(45,35,2.4,1.8,'G','g','A'),**el(42,38,1.4,1.4,'G','g','A')})
    t.parte({**linha([(27,22),(29,26),(29,28)],3,'X','x','Z'),**el(29,28,1.8,1.8,'S','s')})
    t.parte({**linha([(14,22),(10,25),(9,28)],3,'X','x','Z'),**el(9,29,1.8,1.8,'S','s')})
    cab=massa([el(20.5,10,9,8,'H'),ret(11,10,14,19,'H'),ret(27,10,30,19,'H')],'H','h','I')
    face=ret(14,10,27,18,'S','s'); face.update(ret(15,19,26,19,'S','s')); cab.update(face)
    cab.update(massa([poly([(14,9),(27,9),(27,12),(23,11),(21,15),(19,11),(14,12)],'H')],'H','h','I'))
    olhos(cab,[(16,13),(23,13)],'E','W',3,2)
    tira(cab,[(16,12),(18,12),(23,12),(25,12)],'K')
    tira(cab,[(20,17),(21,17)],'M')
    t.parte(cab)
    return t
PAL={'K':'#160e14','S':'#f8dcc8','s':'#dab09a','H':'#1c1a24','h':'#0c0b10','I':'#3a3c55','X':'#1c1c24','x':'#0c0c10','Z':'#3a3a48','C':'#f6f6f2','c':'#b8bcc4','A':'#ffffff',
     'B':'#eef4ff','b':'#9ab0d0','G':'#bfe8ff','g':'#5aa8d8','E':'#6a5ab8','W':'#ffffff','M':'#c0506a'}
salvar('rukia',build(),PAL)
