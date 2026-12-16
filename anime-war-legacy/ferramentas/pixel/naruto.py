from lib import *
# NARUTO — cabelo loiro espetado, bandana azul com placa da Folha, 3 riscos em cada bochecha, olhos azuis,
# casaco laranja com gola branca e ombros pretos, calça laranja, sandálias azuis. Pose: selo do Kage Bunshin (mãos em cruz no peito).
def build():
    t=Tela(42,46,oy=4)
    t.parte({**poly([(13,29),(20,29),(18,37),(11,37)],'O','o','Q'),**poly([(21,29),(28,29),(31,37),(23,37)],'O','o','Q')})
    t.parte({**ret(10,37,18,40,'B','b'),**ret(23,37,32,40,'B','b')})
    tr=poly([(12,19),(29,19),(30,30),(11,30)],'O','o','Q'); tr.update(ret(13,19,28,20,'X','x')); tr.update(ret(20,21,21,29,'C','c'))
    t.parte(tr)
    t.parte(el(20.5,19.5,6,1.8,'C','c','A'))
    t.parte({**linha([(12,21),(9,25),(17,24)],3.4,'O','o','Q')}); t.parte(linha([(29,21),(32,25),(24,24)],3.4,'O','o','Q'))
    t.parte(poly([(18,21),(23,21),(24,26),(17,26)],'S','s'))
    cab=massa([poly(p,'H') for p in [[(11,12),(5,8),(12,6)],[(12,6),(10,-1),(17,3)],[(16,3),(19,-4),(22,3)],[(21,3),(28,-2),(27,5)],[(26,5),(35,6),(30,12)],[(12,13),(30,13),(30,3),(12,3)]]],'H','h','I')
    face=ret(14,9,27,17,'S','s'); face.update(ret(15,18,26,18,'S','s')); cab.update(face)
    cab.update(ret(12,6,29,8,'B','b')); cab.update(ret(17,6,24,8,'M','m','A')); cab.update({(20,7):'m',(21,7):'m'})
    cab.update(massa([poly([(14,9),(18,9),(15,12)],'H'),poly([(23,9),(27,9),(27,12)],'H')],'H','h'))
    tira(cab,[(16,11),(17,11),(24,11),(25,11)],'K')
    olhos(cab,[(16,12),(24,12)],'E','W',2,2)
    tira(cab,[(14,14),(14,16),(27,14),(27,16)],'s')
    tira(cab,[(19,16),(20,16),(21,16),(22,16)],'N')
    t.parte(cab)
    return t
PAL={'K':'#1a1018',**SK,'H':'#ffd93a','h':'#d89a10','I':'#fff3a0','O':'#ff8a1f','o':'#c75e0a','Q':'#ffb35c','X':'#1c1c24','x':'#0e0e14',
     'C':'#f6f6f2','c':'#b8bcc4','A':'#ffffff','B':'#1f3fa8','b':'#132a70','M':'#c8ccd6','m':'#6e7484','E':'#2a72d8','W':'#ffffff','N':'#8a4a3a'}
salvar('naruto',build(),PAL)
