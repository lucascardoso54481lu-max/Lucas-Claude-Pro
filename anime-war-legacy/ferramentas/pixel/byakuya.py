from lib import *
# BYAKUYA — cabelo preto longo liso, Kenseikan (presilhas brancas) na lateral da cabeça, cachecol Ginpaku verde-claro/branco,
# haori branco de capitão, expressão fria. Pose: Senbonzakura — braço estendido com a lâmina se desfazendo em pétalas rosa.
def build():
    t=Tela(50,48,oy=4)
    t.parte(massa([ret(12,8,15,26,'H'),ret(28,8,31,26,'H')],'H','h','I'))
    t.parte(massa([poly([(13,19),(30,19),(33,38),(10,38)],'C')],'C','c','A'))
    t.parte({**poly([(14,31),(20,31),(19,38),(13,38)],'X','x','Z'),**poly([(23,31),(29,31),(30,38),(24,38)],'X','x','Z')})
    t.parte({**ret(12,38,19,41,'C','c'),**ret(23,38,31,41,'C','c')})
    tr=poly([(15,19),(28,19),(29,31),(14,31)],'X','x','Z'); tr.update(poly([(18,19),(25,19),(21.5,23)],'C','c'))
    t.parte(tr)
    t.parte(massa([el(21.5,19,8,2.4,'G'),poly([(13,19),(9,28),(12,28),(16,20)],'G')],'G','g','L'))
    t.parte({**linha([(29,21),(35,22),(38,22)],3.2,'C','c','A'),**el(38.5,22,1.8,1.8,'S','s')})
    t.parte(linha([(40,21),(44,19)],1,'B','b'))
    for x,y in [(45,17),(47,20),(44,14),(48,15),(46,23),(42,16),(49,18)]: t.parte({(x,y):'P',(x+1,y):'p'},contorno=False)
    t.parte({**linha([(15,21),(11,26),(12,30)],3.2,'C','c','A'),**el(12,31,1.8,1.8,'S','s')})
    cab=massa([el(21.5,9,8.5,7,'H')],'H','h','I')
    face=ret(15,9,28,17,'S','s'); face.update(ret(16,18,27,18,'S','s')); cab.update(face)
    cab.update(massa([poly([(14,8),(29,8),(29,11),(24,9),(21,15),(19,10),(14,12)],'H')],'H','h','I'))
    tira(cab,[(17,12),(18,12),(19,12),(24,12),(25,12),(26,12)],'K')
    olhos(cab,[(17,13),(24,13)],'E','W',1,2)
    tira(cab,[(20,16),(21,16),(22,16)],'M')
    cab.update({**ret(15,3,17,6,'C','c'),**ret(18,4,20,6,'C','c')})
    t.parte(cab)
    return t
PAL={'K':'#120e18',**SK,'H':'#1c1a2a','h':'#0c0b14','I':'#3a3c60','X':'#1c1c24','x':'#0c0c10','Z':'#3a3a48','C':'#f6f6f2','c':'#b8bcc4','A':'#ffffff',
     'G':'#d8f0e0','g':'#90b8a0','L':'#ffffff','B':'#c8d0e0','b':'#6a7490','P':'#ffa6c8','p':'#d8709a','E':'#3a3c60','W':'#ffffff','M':'#8a4a3a'}
salvar('byakuya',build(),PAL)
