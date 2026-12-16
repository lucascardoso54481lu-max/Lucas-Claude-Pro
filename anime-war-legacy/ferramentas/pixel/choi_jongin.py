from lib import *
# CHOI JONG-IN — cabelo ruivo-acastanhado com franja dividida, óculos retangulares brilhando, terno branco com gravata preta,
# mago de fogo. Pose: braço erguido conjurando uma grande bola de fogo, a outra mão ajeitando o óculos.
def build():
    t=Tela(48,48,oy=8)
    t.parte({**poly([(13,30),(20,30),(19,38),(12,38)],'C','c','A'),**poly([(22,30),(29,30),(30,38),(23,38)],'C','c','A')})
    t.parte({**ret(11,38,19,41,'X','x'),**ret(22,38,31,41,'X','x')})
    tr=poly([(13,19),(29,19),(30,31),(12,31)],'C','c','A'); tr.update(poly([(18,19),(24,19),(21,25)],'U','u')); tr.update(ret(20,20,21,26,'X','x'))
    t.parte(tr)
    t.parte({**linha([(29,21),(33,15),(34,10)],3.2,'C','c','A'),**el(34,9,1.8,1.8,'S','s')})
    t.parte(massa([el(36,2,6,5,'F'),poly([(32,-2),(35,-8),(37,-3)],'F'),poly([(38,-3),(42,-8),(41,0)],'F')],'F','f','E'))
    t.parte({**linha([(13,21),(12,17),(15,14)],3.2,'C','c','A'),**el(15,13.5,1.8,1.8,'S','s')})
    cab=massa([el(21,9,8.5,7,'H')],'H','h','I')
    face=ret(15,9,27,17,'S','s'); face.update(ret(16,18,26,18,'S','s')); cab.update(face)
    cab.update(massa([poly([(14,8),(28,8),(28,11),(22,9),(21,12),(20,9),(14,11)],'H')],'H','h','I'))
    cab.update(ret(16,12,19,13,'G')); cab.update(ret(23,12,26,13,'G')); cab.update({(20,12):'X',(21,12):'X',(22,12):'X',(15,12):'X',(27,12):'X'})
    tira(cab,[(19,16),(20,16),(21,16),(22,16)],'M')
    t.parte(cab)
    return t
PAL={'K':'#160e10',**SK,'H':'#a8483a','h':'#6a221a','I':'#d8786a','C':'#f0f0f6','c':'#b8b8c8','A':'#ffffff','U':'#5a6a9a','u':'#3a4a7a','X':'#1c1c24','x':'#0c0c10',
     'F':'#ff7043','f':'#c0300a','E':'#ffe14a','G':'#eef8ff','M':'#8a4a3a'}
salvar('choi_jongin',build(),PAL)
