from lib import *
# TOSHIRO — baixinho, cabelo branco espetado, olhos verde-água, haori branco de capitão com lenço verde-água,
# Hyōrinmaru nas costas com cabo azul-claro, dragão de gelo. Pose: espada estendida à frente soltando o dragão de gelo azul.
def build():
    t=Tela(52,46,oy=6)
    t.parte(massa([poly([(13,20),(28,20),(31,36),(10,36)],'C')],'C','c','A'))
    t.parte({**poly([(14,30),(20,30),(19,37),(13,37)],'X','x','Z'),**poly([(21,30),(27,30),(29,37),(22,37)],'X','x','Z')})
    t.parte({**ret(12,37,19,40,'C','c'),**ret(22,37,30,40,'C','c')})
    tr=poly([(15,20),(26,20),(27,31),(14,31)],'X','x','Z'); tr.update(poly([(18,20),(23,20),(20.5,24)],'C','c'))
    t.parte(tr)
    t.parte(el(20.5,20,6,1.8,'G','g','L'))
    t.parte({**linha([(30,24),(40,24)],1.2,'B','b','A'),**ret(28,22,30,26,'G','g')})
    t.parte(massa([poly([(40,24),(46,18),(52,20),(48,24),(52,28),(46,30)],'I')],'I','i','A'))
    t.parte({(48,21):'K',(49,21):'K'},contorno=False)
    t.parte({**linha([(26,22),(28,24)],3,'C','c','A'),**el(29,24,1.8,1.8,'S','s')})
    t.parte({**linha([(15,22),(11,26),(11,29)],3,'C','c','A'),**el(11,30,1.8,1.8,'S','s')})
    cab=massa([poly(p,'H') for p in [[(12,12),(6,9),(13,6)],[(13,7),(12,1),(18,4)],[(17,4),(21,-2),(24,4)],[(23,4),(30,1),(28,7)],[(27,7),(34,10),(29,13)],[(13,13),(29,13),(29,5),(13,5)]]],'H','h','A')
    face=ret(14,10,27,18,'S','s'); face.update(ret(15,19,26,19,'S','s')); cab.update(face)
    cab.update(massa([poly([(14,9),(27,9),(27,11),(24,10),(21,13),(18,10),(14,12)],'H')],'H','h','A'))
    tira(cab,[(16,12),(17,12),(18,13),(25,12),(24,12),(23,13)],'K')
    olhos(cab,[(17,14),(23,14)],'G','W',2,2)
    tira(cab,[(20,17),(21,17)],'M')
    t.parte(cab)
    return t
PAL={'K':'#120e18',**SK,'H':'#eef0f6','h':'#a8aec0','A':'#ffffff','X':'#1c1c24','x':'#0c0c10','Z':'#3a3a48','C':'#f6f6f2','c':'#b8bcc4',
     'G':'#3ac0b0','g':'#1e7a72','L':'#8af0e0','B':'#c8eaff','b':'#6a9ac0','I':'#9ad8ff','i':'#3a8ad0','W':'#ffffff','M':'#8a4a3a'}
salvar('toshiro',build(),PAL)
