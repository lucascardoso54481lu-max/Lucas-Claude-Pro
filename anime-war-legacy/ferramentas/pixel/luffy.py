from lib import *
# LUFFY — chapéu de palha com fita vermelha, cabelo preto, cicatriz sob o olho, colete vermelho aberto, cicatriz em X no peito,
# bermuda azul, faixa amarela, sandálias. Pose: Gomu Gomu no Pistol — braço esticado comprido à frente com punho grande.
def build():
    t=Tela(48,46,oy=4)
    t.parte({**poly([(13,30),(20,30),(19,37),(12,37)],'B','b','F'),**poly([(22,30),(29,30),(31,37),(23,37)],'B','b','F')})
    t.parte({**ret(13,37,18,39,'S','s'),**ret(24,37,30,39,'S','s'),**ret(12,39,19,40,'N','n'),**ret(23,39,31,40,'N','n')})
    tr=poly([(14,20),(28,20),(29,31),(13,31)],'S','s','L'); tira(tr,[(19,23),(20,24),(21,25),(22,24),(23,23),(19,25),(23,25)],'s')
    tr.update(poly([(13,20),(18,20),(17,29),(12,29)],'R','r','Q')); tr.update(poly([(24,20),(29,20),(30,29),(25,29)],'R','r','Q'))
    tr.update(ret(13,28,29,30,'Y','y'))
    t.parte(tr)
    t.parte({**linha([(13,21),(9,25),(10,28)],3.4,'R','r','Q'),**el(10,30,2.4,2.2,'S','s')})
    t.parte({**linha([(29,22),(42,22)],2.4,'S','s','L'),**el(29.5,21.5,2.6,2,'R','r','Q')})
    t.parte(el(44,22,3.4,3.2,'S','s','L'))
    cab=massa([el(21,10,8.5,7,'H')],'H','h','I')
    face=ret(15,10,27,18,'S','s'); face.update(ret(16,19,26,19,'S','s')); cab.update(face)
    cab.update(massa([poly([(14,10),(27,10),(27,12),(22,11),(19,13),(17,11),(14,13)],'H')],'H','h'))
    tira(cab,[(17,12),(18,12),(24,12),(25,12)],'K')
    olhos(cab,[(17,13),(24,13)],'K','W',2,2)
    tira(cab,[(17,16),(18,16)],'s')
    for x in range(18,25): cab[(x,17)]='K'
    cab.update({(19,18):'W',(20,18):'W',(21,18):'W',(22,18):'W',(23,18):'W'})
    t.parte(cab)
    t.parte(massa([el(21,8,12,2.2,'P'),ret(14,2,28,7,'P'),el(21,2,7,2.4,'P')],'P','p','A'))
    t.parte(ret(14,6,28,7,'R','r'))
    return t
PAL={'K':'#160e10',**SK,'L':'#ffe8d8','H':'#1c1a24','h':'#0c0b10','I':'#3a3c55','R':'#d8282e','r':'#8e141c','Q':'#ff5a5a','B':'#3a68c8','b':'#22408a','F':'#6a92e8',
     'Y':'#f2c232','y':'#b88a14','N':'#8a5a2b','n':'#5a3815','P':'#f2d27a','p':'#c09a3a','A':'#fff2b8','W':'#ffffff'}
salvar('luffy',build(),PAL)
