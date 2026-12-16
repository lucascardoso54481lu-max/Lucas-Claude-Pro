from lib import *
# FRANKY — topete azul-claro enorme, óculos escuros na testa, nariz de metal, antebraços GIGANTES de ciborgue azul com estrelas,
# camisa havaiana aberta, sunga, peito com tatuagem de estrela. Pose: "SUPER!" — os dois antebraços erguidos juntos formando a estrela.
def build():
    t=Tela(50,48,oy=6)
    t.parte({**ret(16,31,20,38,'S','s','L'),**ret(29,31,33,38,'S','s','L')})
    t.parte({**ret(14,38,21,41,'X','x'),**ret(28,38,35,41,'X','x')})
    tr=poly([(16,20),(33,20),(34,32),(15,32)],'S','s','L'); tr.update(ret(15,28,34,32,'U','u'))
    tr.update(poly([(15,20),(20,20),(19,28),(15,28)],'H','h','I')); tr.update(poly([(29,20),(34,20),(34,28),(30,28)],'H','h','I'))
    tira(tr,[(24,23),(25,23),(23,24),(26,24),(24,25),(25,25)],'B')
    t.parte(tr)
    for lado in (0,1):
        x0=4 if lado==0 else 36
        t.parte(massa([ret(x0,14,x0+9,25,'B'),el(x0+4.5,14,4.8,2.6,'B')],'B','b','A'))
        t.parte({**el(x0+4.5,19,1.8,1.8,'Y','y'),**ret(x0+1,25,x0+8,26,'C','c')})
    t.parte(linha([(16,22),(13,21)],2.6,'S','s')); t.parte(linha([(33,22),(36,21)],2.6,'S','s'))
    cab=massa([el(24.5,12,8,6,'S')],'S','s','L')
    cab.update(ret(17,11,32,18,'S','s','L')); cab.update(ret(18,19,31,19,'S','s'))
    cab.update(ret(18,9,31,10,'X','x'))
    tira(cab,[(20,12),(21,12),(28,12),(29,12)],'K')
    olhos(cab,[(20,13),(27,13)],'K','W',2,2)
    cab.update(ret(24,14,25,16,'C','c'))
    tira(cab,[(21,18),(22,18),(23,18),(24,18),(25,18),(26,18),(27,18),(28,18)],'K')
    t.parte(cab)
    t.parte(massa([poly([(17,8),(24,-4),(34,-8),(40,-4),(32,0),(30,8)],'Q')],'Q','q','R'))
    return t
PAL={'K':'#160e12',**SK,'L':'#ffe8d8','Q':'#5ad0f0','q':'#2a8ab8','R':'#b8f2ff','X':'#1e1e24','x':'#0c0c10','H':'#e8403a','h':'#9a1a1a','I':'#ff8a6a',
     'U':'#2a50a8','u':'#18306a','B':'#6ac8e8','b':'#2a7aa8','A':'#c8f2ff','Y':'#ffe14a','y':'#c89a10','C':'#c8ccd6','c':'#6e7484','W':'#ffffff'}
salvar('franky',build(),PAL)
