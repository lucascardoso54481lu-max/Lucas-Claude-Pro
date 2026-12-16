from lib import *
# URYU — cabelo preto-azulado liso com franja lateral, óculos retangulares, roupa Quincy branca com cruz azul,
# capa branca. Pose: arco espiritual azul (Ginrei Kojaku) puxado, flecha de luz apontada para frente.
def build():
    t=Tela(50,46,oy=4)
    t.parte(massa([poly([(13,19),(28,19),(31,38),(10,38)],'C')],'C','c','A'))
    t.parte({**poly([(13,30),(20,30),(19,37),(12,37)],'C','c','A'),**poly([(22,30),(29,30),(30,37),(23,37)],'C','c','A')})
    t.parte({**ret(11,37,19,40,'U','u'),**ret(22,37,31,40,'U','u')})
    tr=poly([(14,19),(28,19),(29,31),(13,31)],'C','c','A'); tr.update(ret(20,22,22,28,'U','u')); tr.update(ret(18,24,24,25,'U','u'))
    tr.update(ret(14,19,28,20,'U','u'))
    t.parte(tr)
    t.parte(massa([poly([(40,8),(44,14),(44,32),(40,38),(42,26),(42,18)],'E')],'E','e','A'))
    t.parte(linha([(42,10),(30,23),(42,36)],0.6,'E'),contorno=False)
    t.parte({**linha([(28,23),(49,23)],0.8,'E','e','A')})
    t.parte({**linha([(28,21),(34,22),(39,23)],3,'C','c','A'),**el(40,23,1.8,1.8,'S','s')})
    t.parte({**linha([(14,21),(20,24),(29,24)],3,'C','c','A'),**el(30,23.5,1.8,1.8,'S','s')})
    cab=massa([el(21,9,8.5,7,'H'),ret(12,9,15,18,'H'),ret(27,9,30,16,'H')],'H','h','I')
    face=ret(15,9,27,17,'S','s'); face.update(ret(16,18,26,18,'S','s')); cab.update(face)
    cab.update(massa([poly([(14,8),(28,8),(28,10),(18,9),(15,15),(14,12)],'H')],'H','h','I'))
    tira(cab,[(16,12),(17,12),(18,12),(19,12),(20,12),(22,12),(23,12),(24,12),(25,12),(26,12),(16,14),(19,14),(22,14),(26,14),(21,12)],'G')
    tira(cab,[(17,13),(18,13),(23,13),(24,13)],'B')
    tira(cab,[(20,16),(21,16),(22,16)],'M')
    t.parte(cab)
    return t
PAL={'K':'#120e18',**SK,'H':'#1e2440','h':'#0e1224','I':'#3a4a7a','C':'#f6f6f2','c':'#b8bcc4','A':'#ffffff','U':'#3a68c8','u':'#22408a',
     'E':'#8ad8ff','e':'#3a9ad8','G':'#8a90a8','B':'#3a4a7a','M':'#8a4a3a'}
salvar('uryu',build(),PAL)
