from lib import *
import sys
# MADARA — cabelo preto longuíssimo e muito espetado (juba até a cintura) com franja cobrindo um olho, Sharingan,
# armadura samurai vermelho-escura com placas, roupa azul-marinho, leque Gunbai nas costas/na mão. Pose: segurando o Gunbai à frente.
# ASCENDIDO: Rikudō Madara — cabelo branco, Rinnegan roxo com anéis + chifres, roupa branca com gola alta, Gudōdama pretas atrás, cajado.
evo=len(sys.argv)>1
def build():
    t=Tela(48,48,oy=4)
    if evo:
        for x,y in [(8,10),(5,18),(6,26),(38,10),(41,18),(40,26)]: t.parte(el(x,y,2.4,2.4,'Q','q','O'))
    juba=[ret(11,8,31,30,'H'),poly([(11,12),(6,20),(9,30),(11,30)],'H'),poly([(31,12),(36,20),(33,30),(31,30)],'H')]
    t.parte(massa(juba,'H','h','I'))
    t.parte({**poly([(13,30),(20,30),(18,38),(11,38)],'U','u','V'),**poly([(22,30),(29,30),(32,38),(24,38)],'U','u','V')})
    t.parte({**ret(10,38,18,41,'X','x'),**ret(24,38,33,41,'X','x')})
    if evo:
        tr=poly([(13,19),(29,19),(31,31),(11,31)],'C','c','A'); tr.update(ret(12,28,30,29,'X','x')); tr.update(ret(21,19,21,27,'c'))
        tr.update(ret(15,17,27,19,'C','c','A'))
    else:
        tr=poly([(13,19),(29,19),(31,31),(11,31)],'R','r','P')
        for y in (22,25,28): tr.update(ret(13,y,29,y,'r'))
        tr.update(el(12,20,3.4,2.4,'R','r','P')); tr.update(el(30,20,3.4,2.4,'R','r','P'))
    t.parte(tr)
    if evo:
        t.parte(linha([(36,38),(39,6)],1.6,'X','x'))
        t.parte({**el(39,5,2,2,'Q','q','O')})
        t.parte({**linha([(29,21),(34,24),(37,23)],3.2,'C','c','A'),**el(38,23,2,2,'S','s')})
    else:
        t.parte(linha([(37,26),(38,38)],1.4,'N','n'))
        t.parte(massa([el(37,17,6,7.5,'W'),ret(31,15,43,19,'W')],'W','w','A'))
        t.parte({**el(37,14,2.2,2.2,'R','r'),**ret(35,19,39,20,'X')})
        t.parte({**linha([(29,21),(34,25),(37,26)],3.2,'U','u','V'),**el(37,27,2,2,'S','s')})
    t.parte({**linha([(13,21),(9,26),(10,30)],3.2,'C' if evo else 'U','c' if evo else 'u','A' if evo else 'V'),**el(10,31,2,2,'S','s')})
    cab=massa([poly(p,'H') for p in [[(11,10),(4,4),(14,5)],[(13,5),(12,-3),(19,3)],[(18,3),(22,-5),(25,3)],[(24,3),(32,-3),(29,6)],[(28,5),(38,4),(31,12)],[(12,12),(31,12),(31,4),(12,4)]]],'H','h','I')
    face=ret(14,9,28,17,'S','s'); face.update(ret(15,18,27,18,'S','s')); cab.update(face)
    cab.update(massa([poly([(14,8),(28,8),(28,10),(22,10),(14,16)],'H')],'H','h','I'))
    if evo:
        cab.update(massa([poly([(16,4),(14,-3),(19,3)],'G'),poly([(26,4),(28,-3),(23,3)],'G')],'G','g'))
        tira(cab,[(23,11),(24,11),(25,11),(26,11)],'K')
        cab.update({(23,12):'L',(24,12):'E',(25,12):'L',(23,13):'L',(24,13):'L',(25,13):'L'})
        cab.update({(19,9):'E',(20,9):'E'})
    else:
        tira(cab,[(23,11),(24,11),(25,11),(26,11)],'K')
        olhos(cab,[(24,12)],'M','K',2,2)
    tira(cab,[(20,16),(21,16),(22,16)],'Z')
    t.parte(cab)
    return t
PAL={'K':'#120e18',**SK,'H':'#1c1a24','h':'#0c0b10','I':'#3a3c55','U':'#22284a','u':'#12162a','V':'#38406e','R':'#a8202a','r':'#5e0e16','P':'#d8484e',
     'X':'#1a1820','x':'#0a0a0e','W':'#f0ece4','w':'#a8a098','A':'#ffffff','N':'#6a4a2a','n':'#3a2814','M':'#e0202a','N2':'#6a3a3a'}
if evo: PAL.update({'H':'#ecebf2','h':'#a6a4b8','I':'#ffffff','C':'#f2f0ec','c':'#bab4c4','Q':'#16141c','q':'#050408','O':'#4a4660',
     'G':'#5a5a66','g':'#2c2c34','L':'#b89ce8','E':'#6a3aa8'})
PAL['O2']='#000'; PAL.pop('O2')
PAL={k.replace('N2','Z'):v for k,v in PAL.items()}
salvar('madara_evo' if evo else 'madara',build(),PAL)
