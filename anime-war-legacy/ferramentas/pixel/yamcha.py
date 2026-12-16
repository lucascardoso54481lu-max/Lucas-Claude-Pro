from lib import *
# YAMCHA — cabelo preto comprido espetado para trás, cicatriz no rosto, gi laranja, faixa azul, botas azuis.
# Pose: Rouga Fufuken, as duas mãos em garra à frente, uma alta e outra baixa, corpo inclinado.
def build():
    t=Tela(44,46,oy=2)
    t.parte({**poly([(13,29),(20,29),(17,37),(10,37)],'O','o','Q'),**poly([(21,29),(28,29),(32,37),(25,37)],'O','o','Q')})
    t.parte({**ret(8,36,16,40,'B','b'),**ret(25,36,34,40,'B','b')})
    tr=poly([(13,20),(28,20),(29,29),(12,29)],'O','o','Q'); tr.update(poly([(18,20),(23,20),(20.5,23)],'B','b')); tr.update(ret(12,27,29,28,'B','b'))
    t.parte(tr)
    t.parte({**linha([(28,21),(33,24),(36,22)],3.4,'S','s'),**ret(31,22,32,25,'B','b'),**poly([(36,19),(39,20),(37,24),(35,23)],'S','s')})
    t.parte({**linha([(13,21),(8,25),(6,28)],3.4,'S','s'),**ret(8,24,9,26,'B','b'),**poly([(4,27),(8,27),(7,31),(4,30)],'S','s')})
    cab=massa([el(21,8,9,7,'H'),poly([(29,6),(38,10),(30,14)],'H'),poly([(29,10),(37,17),(28,17)],'H'),poly([(14,4),(22,-2),(26,4)],'H'),poly([(20,2),(30,-1),(30,6)],'H')],'H','h','I')
    face=ret(14,9,27,17,'S','s'); face.update(ret(15,18,26,18,'S','s')); cab.update(face)
    cab.update(massa([poly([(14,8),(27,8),(26,11),(17,10),(14,13)],'H')],'H','h','I'))
    tira(cab,[(16,12),(17,12),(23,12),(24,12),(25,11)],'K')
    olhos(cab,[(16,13),(23,13)],'K','W',2,2)
    tira(cab,[(24,15),(25,16),(17,10)],'C')
    tira(cab,[(19,16),(20,16),(21,16)],'M')
    t.parte(cab)
    return t
PAL={'K':'#1a1018','H':'#1c1a24','h':'#0c0b10','I':'#3a3c55',**SK,'O':'#ff8a1f','o':'#c75e0a','Q':'#ffb35c','B':'#1f4fb8','b':'#132f75','W':'#ffffff','C':'#b8735a','M':'#8a4a3a'}
salvar('yamcha',build(),PAL)
