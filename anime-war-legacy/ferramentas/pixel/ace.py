from lib import *
# ACE — chapéu laranja de cowboy com dois emblemas (rosto feliz/triste), cabelo preto ondulado, sardas, sem camisa,
# colar de contas vermelhas, bermuda preta, cinto com fivela "A", braço em chamas. Pose: Hiken — soco de fogo para o lado.
def build():
    t=Tela(50,46,oy=6)
    t.parte({**poly([(13,30),(20,30),(19,37),(12,37)],'X','x','Z'),**poly([(22,30),(29,30),(31,37),(23,37)],'X','x','Z')})
    t.parte({**ret(12,37,19,40,'X','x'),**ret(23,37,31,40,'X','x')})
    tr=poly([(14,20),(28,20),(29,31),(13,31)],'S','s','L'); tira(tr,[(21,24),(21,25),(18,27),(19,27),(23,27),(24,27)],'s')
    tr.update(ret(13,28,29,30,'N','n')); tr.update(ret(20,28,22,30,'Y','y'))
    for x in range(15,28,2): tr[(x,20+abs(21-x)//3)]='R'
    t.parte(tr)
    t.parte({**linha([(13,21),(9,26),(11,29)],3.4,'S','s','L'),**el(11,30,2,2,'S','s')})
    t.parte(massa([poly([(32,14),(46,16),(50,22),(46,28),(32,28)],'O'),poly([(40,12),(46,8),(44,18)],'O')],'O','o','E'))
    t.parte({**linha([(29,22),(36,22)],3,'S','s','L'),**el(37,22,2.4,2.4,'S','s','L')})
    cab=massa([el(21,10,8.5,7,'H'),poly([(12,10),(10,18),(15,15)],'H'),poly([(30,10),(32,18),(27,15)],'H')],'H','h','I')
    face=ret(15,10,27,18,'S','s'); face.update(ret(16,19,26,19,'S','s')); cab.update(face)
    cab.update(massa([poly([(14,10),(27,10),(27,13),(23,11),(20,13),(17,11),(14,13)],'H')],'H','h'))
    tira(cab,[(17,13),(18,13),(24,13),(25,13)],'K')
    olhos(cab,[(17,14),(24,14)],'K','W',2,2)
    tira(cab,[(16,16),(18,16),(24,16),(26,16)],'D')
    tira(cab,[(20,18),(21,18),(22,18)],'M')
    t.parte(cab)
    t.parte(massa([el(21,8,12,2.2,'O'),ret(15,2,27,7,'O'),el(21,2,6,2.4,'O')],'O','o','E'))
    t.parte({**ret(15,6,27,7,'X','x'),**el(18,4,1.3,1.3,'C'),**el(24,4,1.3,1.3,'B')})
    return t
PAL={'K':'#160e10',**SK,'L':'#ffe8d8','H':'#1c1a24','h':'#0c0b10','I':'#3a3c55','X':'#1e1e24','x':'#0c0c10','Z':'#3a3a46','N':'#7a4a20','n':'#4a2a10',
     'Y':'#ffd23a','y':'#b88a14','R':'#d8282e','O':'#ff8a1f','o':'#c04a0a','E':'#ffd24a','W':'#ffffff','D':'#c08060','M':'#8a4a3a','C':'#ffe060','B':'#6ab0e8'}
salvar('ace',build(),PAL)
