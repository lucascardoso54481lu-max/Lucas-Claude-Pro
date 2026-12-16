from lib import *
# USOPP — nariz comprido, cabelo preto encaracolado com bandana/chapéu, pele morena, macacão amarelo-mostarda com suspensórios,
# sem camisa, óculos de mira na testa, estilingue Kabuto. Pose: puxando o estilingue para atirar, mirando com um olho.
def build():
    t=Tela(46,46,oy=4)
    t.parte({**poly([(12,28),(20,28),(19,37),(11,37)],'Y','y','A'),**poly([(22,28),(30,28),(32,37),(24,37)],'Y','y','A')})
    t.parte({**ret(10,37,18,40,'N','n'),**ret(24,37,33,40,'N','n')})
    tr=poly([(14,19),(28,19),(29,29),(13,29)],'S','s','L'); tr.update(ret(13,26,29,29,'Y','y','A'))
    tr.update(linha([(15,19),(16,27)],1,'N')); tr.update(linha([(27,19),(26,27)],1,'N'))
    t.parte(tr)
    t.parte({**linha([(36,14),(38,26)],1.4,'G','g'),**linha([(36,14),(33,10)],1,'G'),**linha([(38,26),(41,29)],1,'G')})
    t.parte(linha([(28,21),(34,20),(38,20)],3,'S','s','L'))
    t.parte({**linha([(14,21),(10,21),(7,20)],3,'S','s','L')})
    t.parte({**linha([(36,14),(30,20)],0.6,'X'),**linha([(30,20),(38,26)],0.6,'X')})
    cab=massa([el(21,9,9,7.5,'H')]+[el(x,y,2.4,2.4,'H') for x,y in [(12,8),(30,8),(11,13),(31,13),(16,3),(26,3),(21,2)]],'H','h','I')
    face=ret(15,9,27,17,'S','s'); face.update(ret(16,18,26,18,'S','s')); cab.update(face)
    cab.update(ret(13,6,29,8,'G','g')); cab.update({**el(17,7,1.6,1.6,'C'),**el(25,7,1.6,1.6,'C')})
    cab.update(ret(10,13,15,14,'S','s'))
    tira(cab,[(18,11),(19,11),(24,11),(25,11)],'K')
    olhos(cab,[(18,12)],'K','W',2,2); tira(cab,[(24,13),(25,13),(26,13)],'K')
    tira(cab,[(18,16),(19,16),(20,16),(21,16)],'M')
    t.parte(cab)
    return t
PAL={'K':'#160e10','S':'#c88a5a','s':'#8e5a32','L':'#e8b080','H':'#1c1a24','h':'#0c0b10','I':'#3a3c55','Y':'#e8c85a','y':'#a88a2a','A':'#fff0a0',
     'N':'#6a4a2a','n':'#3a2814','G':'#4a7a3a','g':'#2a4a20','C':'#b8e0ff','X':'#3a2a1a','W':'#ffffff','M':'#5a2a1a'}
salvar('usopp',build(),PAL)
