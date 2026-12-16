from lib import *
# ORIHIME — cabelo laranja-ruivo longo, presilhas azuis em forma de flor (Shun Shun Rikka), olhos cinzentos grandes,
# uniforme escolar (camisa branca, laço vermelho, saia cinza). Pose: mãos estendidas à frente criando o escudo dourado Santen Kesshun.
def build():
    t=Tela(48,48,oy=6)
    t.parte(massa([el(21,10,10,8,'H'),poly([(11,10),(8,32),(15,28)],'H'),poly([(31,10),(34,32),(27,28)],'H')],'H','h','I'))
    t.parte({**ret(15,30,19,36,'S','s'),**ret(23,30,27,36,'S','s')})
    t.parte({**ret(14,36,19,39,'N','n'),**ret(23,36,28,39,'N','n')})
    t.parte(poly([(14,25),(28,25),(30,31),(12,31)],'G','g','F'))
    tr=poly([(15,18),(27,18),(28,26),(14,26)],'C','c','A'); tr.update(poly([(19,19),(23,19),(21,21)],'R','r'))
    t.parte(tr)
    t.parte(poly([(35,10),(46,10),(46,30),(35,30)],'Y','y','E'))
    t.parte({(36,11):'A',(37,11):'A',(36,12):'A'},contorno=False)
    t.parte({**linha([(27,20),(33,20)],3,'C','c','A'),**el(34,20,1.8,1.8,'S','s')})
    t.parte({**linha([(15,20),(20,23),(33,24)],3,'C','c','A'),**el(34,24,1.8,1.8,'S','s')})
    cab=ret(15,9,27,17,'S','s'); cab.update(ret(16,18,26,18,'S','s'))
    cab.update(massa([poly([(14,8),(28,8),(28,11),(24,10),(21,12),(18,10),(14,12)],'H')],'H','h','I'))
    olhos(cab,[(17,12),(23,12)],'Q','W',3,2)
    tira(cab,[(17,11),(19,11),(23,11),(25,11)],'K')
    tira(cab,[(20,16),(21,16)],'M')
    cab.update({**el(13,9,1.6,1.6,'B'),**el(29,9,1.6,1.6,'B')})
    t.parte(cab)
    return t
PAL={'K':'#160e10',**SK,'H':'#ff7a2a','h':'#c04a0a','I':'#ffb070','C':'#f6f6f2','c':'#c2c6cc','A':'#ffffff','R':'#d8343e','r':'#8e1a26',
     'G':'#6a6a7a','g':'#3e3e4a','F':'#8a8a9a','N':'#3a2a22','n':'#1e140e','Y':'#ffe680','y':'#e0b020','E':'#fff6c8','B':'#5ab0ff','W':'#ffffff','M':'#c0506a'}
PAL['Q']='#8a8aa0'
salvar('orihime',build(),PAL)
