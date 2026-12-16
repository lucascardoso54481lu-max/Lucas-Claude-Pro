from lib import *
# LAW — chapéu branco felpudo com manchas pretas, cavanhaque, olheiras, moletom preto/azul-escuro com Jolly Roger amarelo,
# calça jeans manchada, nodachi Kikoku comprido com bainha. Pose: "ROOM" — mão erguida com a esfera azul-clara, nodachi apoiado no ombro.
def build():
    t=Tela(48,48,oy=4)
    t.parte({**linha([(8,6),(34,36)],1.6,'X','x','Z'),**ret(20,19,23,20,'Y','y')})
    t.parte({**poly([(13,30),(20,30),(19,38),(12,38)],'J','j','L'),**poly([(22,30),(29,30),(31,38),(23,38)],'J','j','L')})
    t.parte({**ret(11,38,19,41,'X','x'),**ret(23,38,32,41,'X','x')})
    tr=poly([(13,19),(29,19),(30,31),(12,31)],'U','u','V'); tr.update(el(21,25,3,2.5,'Y','y')); tr.update({(21,25):'U',(20,25):'U',(22,25):'U'})
    t.parte(tr)
    t.parte({**linha([(29,21),(34,17),(36,12)],3.2,'U','u','V'),**el(36,10,2,2,'S','s')})
    t.parte(el(38,4,5,4,'E','e','A'))
    t.parte({**linha([(13,21),(10,17),(10,14)],3.2,'U','u','V'),**el(10,13,2,2,'S','s')})
    cab=massa([el(21,10,8,6.5,'H')],'H','h','I')
    face=ret(15,10,27,17,'S','s'); face.update(ret(16,18,26,18,'S','s')); cab.update(face)
    tira(cab,[(17,12),(18,12),(24,12),(25,12)],'K')
    olhos(cab,[(17,13),(24,13)],'G','W',1,2)
    tira(cab,[(17,14),(18,14),(24,14),(25,14)],'s')
    tira(cab,[(20,17),(21,17),(22,17),(21,18)],'H')
    cab.update({(13,13):'Y',(29,13):'Y'})
    t.parte(cab)
    t.parte(massa([el(21,6,10,4.5,'C'),ret(11,7,31,10,'C')],'C','c','A'))
    t.parte({**ret(11,9,31,10,'c'),**{(15,5):'K',(16,5):'K',(22,4):'K',(23,4):'K',(27,6):'K',(19,8):'K',(13,8):'K',(29,8):'K'}})
    return t
PAL={'K':'#120e14','S':'#e8b888','s':'#b88458','H':'#1c1a24','h':'#0c0b10','I':'#3a3c55','U':'#1e2238','u':'#0e1020','V':'#363c60','Y':'#f2c232','y':'#b88a14',
     'J':'#6a8ac0','j':'#3a5a8a','L':'#9ab4e0','X':'#2a2a34','x':'#141418','Z':'#4a4a58','C':'#f6f6f2','c':'#c2c6cc','A':'#ffffff','E':'#9ae0ff','e':'#3a9ad8','G':'#c8a040','W':'#ffffff'}
salvar('law',build(),PAL)
