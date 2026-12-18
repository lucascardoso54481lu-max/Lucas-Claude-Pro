import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# YAMAMOTO (ref.: anime — velho CARECA com cicatriz em X na cabeça, sobrancelhas brancas longas, BARBA branca enorme até a cintura
# presa com fita roxa, haori de capitão nos ombros, RYUJIN JAKKA: a katana em CHAMAS). Pose: sai da bengala, ergue a espada em chamas
# com uma mão, a outra atrás das costas, o haori balançando. ~60px.
def build():
    t=Tela(84,72,ox=6,oy=14)
    t.parte(poly([(19,34),(34,34),(39,52),(30,54),(27,44),(24,54),(14,52)],'X','x','Z'))
    bota(t,15,52,7,3,-1,('W','w','Y')); bota(t,34,52,7,3,1,('W','w','Y'))
    t.parte(poly([(19,16),(34,16),(35,36),(18,36)],'X','x','Z'))
    t.parte(poly([(14,16),(22,16),(20,50),(10,50)],'W','w','Y')); t.parte(poly([(31,16),(39,16),(43,50),(33,50)],'W','w','Y'))
    braco(t,(20,19),(15,27),(18,32),4.2,('X','x','Z'))
    braco(t,(33,18),(40,12),(44,4),4.2,('X','x','Z'))
    espada(t,(44,6),(46,1),(56,-12),1.5,('L','l','A'),('N','n'),('G','g'),2.2)
    for (a,b,e) in [((46,2),(50,-14),2.6),((50,-4),(60,-16),2.2),((52,-8),(54,-20),2.2),((44,0),(42,-10),1.6),((56,-10),(63,-12),1.6)]:
        t.parte(linha([a,b],e,'F','f','I'),contorno=False)
    t.parte(ret(23,12,30,16,'S','s'))
    rosto(t,26.5,6,6.4,7,olhos=(-2.5,3),oy=1,olho='E',boca=False,sobr=None,fecha=True)
    px(t,[(22,1),(23,2),(24,3),(30,1),(29,2),(28,3)],'s')
    t.parte(poly([(20,7),(17,9),(19,10),(23,8)],'W','w')); t.parte(poly([(33,7),(36,9),(34,10),(30,8)],'W','w'))
    t.parte(poly([(21,10),(32,10),(33,16),(30,26),(27,32),(24,26),(20,16)],'W','w','Y'))
    t.parte(ret(25,22,29,24,'P','p'))
    return t
salvar('yamamoto',build(),pal(E='#3a2a1a',X='#1c1c24',x='#0a0a10',Z='#343440',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',P='#6a3a9a',p='#3a1a5a',
     L='#d8dce6',l='#7a8090',A='#ffffff',N='#4a2a1a',n='#200a04',G='#d8b040',g='#806010',F='#ff6a1a',f='#c02a0a',I='#ffe04a'),'#ff7a2a')
