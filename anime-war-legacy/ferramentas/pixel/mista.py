from lib import *
# MISTA — gorro de tricô azul com losangos laranja cobrindo a cabeça toda, suéter azul com rede branca em losango cortado
# mostrando a barriga, gola alta laranja, calça azul. Pose: revólver apontado; dois Sex Pistols minúsculos amarelos ao lado.
def build():
    t=Tela(50,46,oy=6)
    t.parte({**poly([(15,30),(21,30),(20,39),(14,39)],'C','c','D'),**poly([(23,30),(29,30),(30,39),(24,39)],'C','c','D')})
    t.parte({**ret(13,39,20,41,'X','x'),**ret(24,39,31,41,'X','x')})
    tr=poly([(14,17),(30,17),(30,26),(14,26)],'C','c','D')
    for (x,y) in list(tr):
        if (x+y)%4==0 or (x-y)%4==0: tr[(x,y)]='W'
    tr.update(ret(15,26,29,29,'S','s')); tr.update(ret(14,29,30,30,'C','c')); tr.update(ret(18,16,26,18,'O','o'))
    t.parte(tr)
    t.parte({**linha([(14,19),(11,24),(13,28)],3.4,'C','c','D'),**el(13,28.5,1.7,1.7,'S','s')})
    t.parte({**linha([(30,19),(35,20),(38,19)],3.4,'C','c','D'),**el(39,19,2,2,'S','s')})
    t.parte({**ret(39,16,46,17,'G','g'),**ret(39,18,41,21,'G','g'),**ret(40,15,41,15,'G')})
    cab=massa([el(22,10,8,7,'C')],'C','c','D')
    for (x,y) in list(cab):
        if y<9 and ((x+y)%5==0 or (x-y)%5==0): cab[(x,y)]='O'
    cab.update(ret(15,9,28,16,'S','s')); cab.update(ret(14,8,29,8,'O','o'))
    olhos(cab,[(18,11),(24,11)],'E','W',2,2); cab.update({(21,15):'s',(22,15):'s',(22,16):'h',(21,16):'h'}); t.parte(cab)
    for (x,y) in [(44,12),(34,9)]: t.parte({**el(x,y,1.6,1.6,'Y'),(x,y):'K'})
    return t
PAL={'K':'#100c18',**SK,'C':'#3a6ad0','c':'#1e3a88','D':'#6a9af0','W':'#f0f4ff','O':'#ff8a2a','o':'#b0500a','X':'#2a2030','x':'#140e18',
     'G':'#8a8aa0','g':'#4a4a5a','E':'#2a2a3a','h':'#5a3a20','Y':'#ffdd30'}
salvar('mista',build(),PAL)
