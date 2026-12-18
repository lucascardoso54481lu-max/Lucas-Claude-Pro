import sys
from lib import *
# SUBARU — cabelo preto curto espetado pra trás, olhos pequenos e afiados (olhar "malvado"), moletom/jaqueta de treino preta e cinza
# com detalhes laranja, calça preta com faixa, tênis. Pose: braço estendido lançando SHAMAK (nuvem roxa escura), sorriso confiante.
# Silhueta: magrinho, jaqueta aberta com gola alta; fumaça roxa saindo da mão; sem arma.
def build():
    t=Tela(50,46,oy=4)
    t.parte({**poly([(16,31),(21,31),(20,38),(16,38)],'P','p'),**poly([(24,31),(29,31),(29,38),(25,38)],'P','p')})
    t.parte({(19,32):'O',(19,33):'O',(19,34):'O',(26,32):'O',(26,33):'O',(26,34):'O'},contorno=False)
    t.parte({**ret(14,38,21,42,'W','w'),**ret(24,38,31,42,'W','w')}); t.parte({(15,41):'O',(25,41):'O'},contorno=False)
    tr=poly([(15,18),(30,18),(31,31),(14,31)],'J','j','Q'); tr.update(ret(20,19,25,31,'G','g')); tr.update(ret(14,30,31,31,'O','o'))
    tr.update({(19,19):'O',(26,19):'O'})
    t.parte(tr)
    t.parte(linha([(15,20),(12,25),(14,29)],3.2,'J','j','Q')); t.parte(el(14,29.5,1.8,1.6,'S','s'))
    t.parte(linha([(30,20),(35,20),(38,17)],3.2,'J','j','Q')); t.parte(el(39,16.5,1.9,1.7,'S','s'))
    for x,y in [(42,14),(44,17),(43,11),(46,14)]: t.parte(el(x,y,1.8,1.6,'V','v'))
    cab=el(22,11,8,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,6,9.5,4.5,'H'),poly([(14,9),(10,4),(17,5)],'H'),poly([(18,4),(17,-2),(22,3)],'H'),poly([(23,3),(27,-2),(27,4)],'H'),
                      poly([(29,5),(35,3),(30,9)],'H'),ret(14,7,30,9,'H'),poly([(15,9),(17,12),(19,9),(22,11),(25,9),(28,12),(29,9)],'H')],'H','h','M'))
    tira(cab,[(17,13),(18,13),(19,14),(25,14),(26,13),(27,13)],'K')
    olhos(cab,[(18,14),(25,14)],'K',None,2,1)
    tira(cab,[(20,17),(21,17),(22,17),(23,16)],'s')
    t.parte(cab)
    return t
PAL={'K':'#121218',**SK,'H':'#1c1c24','h':'#0a0a10','M':'#3a3a4a','J':'#2e2e36','j':'#16161c','Q':'#4a4a56','G':'#8a8a96','g':'#5a5a66',
     'O':'#ff8a1f','o':'#c05a0a','P':'#26262e','p':'#121216','W':'#f0f0f4','w':'#a0a0ac','V':'#5a3a8a','v':'#2a1a4a'}
salvar('subaru',build(),PAL)
