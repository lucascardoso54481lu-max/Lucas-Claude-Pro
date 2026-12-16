from lib import *
# KURIRIN — baixinho, careca com os 6 pontos na testa, sem nariz, gi laranja da Tartaruga, faixa/munhequeiras azuis,
# botas azuis. Pose: braço erguido segurando o Kienzan (disco amarelo) acima da cabeça, outro braço em guarda.
def build():
    t=Tela(40,46,oy=10)
    t.parte({**poly([(12,25),(19,25),(18,31),(11,31)],'O','o','Q'),**poly([(20,25),(27,25),(28,31),(21,31)],'O','o','Q')})
    t.parte({**ret(10,31,17,34,'B','b'),**ret(21,31,29,34,'B','b')})
    tr=poly([(12,18),(27,18),(28,26),(11,26)],'O','o','Q'); tr.update(poly([(17,18),(22,18),(19.5,21)],'B','b'))
    tr.update(ret(11,24,28,25,'B','b')); tr.update({(14,20):'W',(15,20):'W',(14,21):'W',(15,21):'k'})
    t.parte(tr)
    t.parte({**linha([(12,19),(8,23),(10,25)],3.2,'S','s'),**ret(8,22,10,23,'B','b')})
    # braço erguido com o disco
    t.parte({**linha([(27,19),(30,14),(30,8)],3.2,'S','s'),**ret(29,11,31,12,'B','b')})
    t.parte(el(30,4.5,7,2,'D','d','E'))
    cab=el(19.5,9.5,8,7.5,'S','s','L')
    tira(cab,[(17,4),(19,4),(21,4),(17,6),(19,6),(21,6)],'P')
    tira(cab,[(15,8),(16,8),(17,8),(22,8),(23,8),(24,8)],'K')
    olhos(cab,[(15,9),(22,9)],'K','W',2,2)
    tira(cab,[(18,13),(19,13),(20,13),(21,13)],'M')
    cab.update({(11,9):'S',(11,10):'s',(28,9):'S',(28,10):'s'})
    t.parte(cab)
    return t
PAL={'K':'#1a1018','k':'#1a1018',**SK,'L':'#ffe8d8','O':'#ff8a1f','o':'#c75e0a','Q':'#ffb35c','B':'#1f4fb8','b':'#132f75','W':'#ffffff',
     'P':'#7a4a3a','M':'#8a4a3a','D':'#ffe14a','d':'#e0a010','E':'#fffbd0'}
salvar('kuririn',build(),PAL)
