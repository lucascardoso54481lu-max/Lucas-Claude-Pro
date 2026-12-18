import sys
from lib import *
# RAM — gêmea da Rem: cabelo ROSA curto com franja cobrindo o olho ESQUERDO e flor, olhos vermelho-rosados, tiara branca; uniforme de
# empregada preto e branco com avental. Pose: braço estendido lançando vento (El Fura), olhar de desdém, a outra mão na cintura.
# Silhueta: espelho da irmã mas com pose diferente (mão no quadril, vento verde-claro em arcos saindo da palma).
def build():
    t=Tela(52,48,oy=4)
    t.parte({**poly([(17,33),(20,33),(20,39),(17,39)],'W','w'),**poly([(24,33),(27,33),(27,39),(24,39)],'W','w')})
    t.parte({**ret(16,39,20,42,'B','b'),**ret(24,39,28,42,'B','b')})
    sa=poly([(16,25),(28,25),(31,34),(13,34)],'B','b','Q'); sa.update(ret(13,33,31,34,'W','w')); sa.update(poly([(18,25),(26,25),(27,32),(17,32)],'W','w'))
    t.parte(sa)
    tr=poly([(16,18),(28,18),(28,26),(16,26)],'B','b','Q'); tr.update(ret(19,19,25,25,'W','w')); tr.update({(21,19):'C',(22,19):'C',(23,19):'C'})
    t.parte(tr)
    t.parte(linha([(16,20),(13,23),(16,25)],2.8,'B','b')); t.parte(el(16.5,25,1.6,1.5,'S','s'))
    t.parte(linha([(28,20),(33,17),(37,15)],2.8,'B','b')); t.parte(el(38,14.5,1.8,1.6,'S','s'))
    for i,(x,y) in enumerate([(41,12),(43,14),(44,17),(42,9),(45,11),(46,15)]): t.parte({(x,y):'V' if i%2 else 'v'},contorno=False)
    cab=el(22,11,8,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,7,9.5,5,'H'),poly([(13,8),(12,18),(16,15)],'H'),poly([(31,8),(32,18),(28,15)],'H'),
                      poly([(15,8),(29,8),(29,11),(27,12),(25,10),(23,12),(21,10),(19,12),(17,13),(15,16)],'H')],'H','h','M'))
    cab.update(ret(16,3,28,4,'W','w')); cab.update({(17,2):'W',(20,2):'W',(23,2):'W',(26,2):'W',(29,6):'C',(29,7):'c'})
    olhos(cab,[(25,14)],'E','W',2,3); tira(cab,[(25,13),(26,13),(27,13)],'K')
    tira(cab,[(21,17),(22,17)],'r')
    t.parte(cab)
    return t
PAL={'K':'#12121c',**SK,'H':'#f6a2c4','h':'#c06088','M':'#ffd4e6','B':'#22222e','b':'#101018','Q':'#3a3a4c','W':'#f6f6f8','w':'#b4b4c4',
     'C':'#ff8ab0','c':'#c04a74','E':'#e04a6a','r':'#e88a9a','V':'#e0f7fa','v':'#9ad8c8'}
salvar('ram',build(),PAL)
