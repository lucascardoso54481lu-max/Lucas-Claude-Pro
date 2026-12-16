from lib import *
# GAARA — cabelo ruivo curto bagunçado, kanji "amor" vermelho na testa, olhos verde-claros com olheiras pretas, sem sobrancelha,
# casaco bordô, cabaça de areia bege nas costas. Pose: braço estendido controlando a onda de areia, outro cruzado.
def build():
    t=Tela(46,46,oy=4)
    t.parte(el(29,22,7,8,'D','d','E')); t.parte(el(30,13,3.5,3,'D','d','E'))
    t.parte({**poly([(13,29),(20,29),(18,38),(11,38)],'R','r','Q'),**poly([(21,29),(28,29),(31,38),(23,38)],'R','r','Q')})
    t.parte({**ret(10,37,18,40,'X','x'),**ret(23,37,32,40,'X','x')})
    tr=poly([(13,19),(28,19),(29,31),(12,31)],'R','r','Q'); tr.update(linha([(13,20),(27,30)],1.6,'C','c'))
    t.parte(tr)
    t.parte({**linha([(13,21),(8,24),(5,22)],3.2,'R','r','Q'),**el(4,21.5,2,2,'S','s')})
    t.parte({**el(3,27,3.6,2.4,'D','d','E'),**el(7,31,3,2,'D','d','E'),**el(2,33,2,1.6,'D','d','E')})
    t.parte(linha([(28,21),(30,26),(22,26)],3.2,'R','r','Q'))
    cab=massa([el(21,7.5,9,6.5,'H')]+[poly(p,'H') for p in [[(12,7),(10,2),(16,3)],[(16,2),(17,-3),(21,1)],[(21,1),(25,-3),(26,2)],[(26,3),(32,1),(30,8)]]],'H','h','I')
    face=ret(14,8,28,17,'S','s'); face.update(ret(15,18,27,18,'S','s')); cab.update(face)
    cab.update(massa([poly([(14,7),(28,7),(28,9),(23,9),(21,10),(14,9)],'H')],'H','h'))
    cab.update({(17,9):'M',(18,9):'M',(17,10):'M'})
    tira(cab,[(15,11),(16,11),(17,11),(18,11),(19,12),(23,12),(24,11),(25,11),(26,11),(27,11)],'K')
    olhos(cab,[(16,12),(24,12)],'G','W',2,2)
    tira(cab,[(15,12),(15,13),(19,13),(27,12),(27,13),(23,13)],'K')
    tira(cab,[(20,16),(21,16),(22,16)],'N')
    t.parte(cab)
    return t
PAL={'K':'#160c10','S':'#f2d6c4','s':'#d2aa94','H':'#c8342a','h':'#801a16','I':'#f06a4a','R':'#7a1e2a','r':'#4a0e18','Q':'#a83a46',
     'C':'#c8b8a0','c':'#8a7a62','D':'#d8b880','d':'#9a7c48','E':'#f2dcaa','X':'#3a2a22','x':'#1e140e','M':'#e0202a','G':'#7ad0a8','W':'#ffffff','N':'#8a4a3a'}
salvar('gaara',build(),PAL)
