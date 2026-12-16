from lib import *
# SANJI — cabelo loiro cobrindo um olho, sobrancelha em espiral, cavanhaque, terno preto com gravata, cigarro.
# Pose: Diable Jambe — de pé numa perna, a outra perna em chamas chutando alto; mãos nos bolsos.
def build():
    t=Tela(48,48,oy=4)
    t.parte({**poly([(14,30),(20,30),(19,40),(14,40)],'X','x','Z')})
    t.parte(ret(12,39,20,42,'N','n'))
    tr=poly([(14,19),(28,19),(29,31),(13,31)],'X','x','Z'); tr.update(poly([(18,19),(24,19),(21,26)],'C','c')); tr.update(ret(20,20,21,25,'U','u'))
    t.parte(tr)
    t.parte(massa([poly([(30,20),(46,14),(47,22),(36,28)],'O')],'O','o','F'))
    t.parte({**linha([(22,30),(32,25),(41,19)],3.6,'X','x','Z'),**poly([(41,16),(45,17),(44,21),(40,21)],'N','n')})
    t.parte(linha([(14,21),(12,26),(15,29)],3.2,'X','x','Z')); t.parte(linha([(28,21),(30,26),(27,29)],3.2,'X','x','Z'))
    cab=massa([el(21,9,8.5,7,'H'),poly([(13,9),(20,8),(18,18),(13,16)],'H')],'H','h','I')
    face=ret(15,9,27,17,'S','s'); face.update(ret(16,18,26,18,'S','s')); cab.update(face)
    cab.update(massa([poly([(13,8),(28,8),(28,10),(22,9),(20,16),(15,17),(13,14)],'H')],'H','h','I'))
    tira(cab,[(22,11),(23,11),(24,11),(25,11),(25,10)],'K')
    olhos(cab,[(23,12)],'E','W',2,2)
    tira(cab,[(21,17),(22,17),(23,17)],'H')
    tira(cab,[(21,15),(22,15)],'M')
    t.parte(cab)
    t.parte({**ret(23,15,27,15,'C'),**{(28,15):'O',(28,14):'G'}})
    return t
PAL={'K':'#120e12',**SK,'H':'#ffd93a','h':'#c8960a','I':'#fff3a0','X':'#1e1e24','x':'#0c0c10','Z':'#3a3a46','C':'#f6f6f2','c':'#c2c6cc','U':'#2a50a8','u':'#18306a',
     'N':'#3a2a1a','n':'#1e140a','O':'#ff6a1a','o':'#c03a0a','E':'#2a72d8','W':'#ffffff','M':'#8a4a3a','G':'#b0b0b8'}
PAL['E']='#2a72d8'; PAL['F']='#ffd24a'
salvar('sanji',build(),PAL)
