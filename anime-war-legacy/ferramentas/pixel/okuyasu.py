from lib import *
# OKUYASU — cabelo preto curto com topete pra trás e lados raspados, cicatriz em X na sobrancelha, gakuran roxo-escuro com
# cifrão dourado no peito, cinto verde. Pose: mão direita varrendo o ar (The Hand) com rastro azul que apaga o espaço.
def build():
    t=Tela(52,46,oy=6)
    t.parte({**poly([(15,30),(21,30),(20,39),(14,39)],'C','c','D'),**poly([(23,30),(29,30),(30,39),(24,39)],'C','c','D')})
    t.parte({**ret(13,39,20,41,'X','x'),**ret(24,39,31,41,'X','x')})
    tr=poly([(13,17),(31,17),(31,31),(13,31)],'C','c','D'); tr.update(ret(13,28,31,29,'G','g'))
    tr.update(tira({},[(18,20),(19,20),(17,21),(18,22),(19,22),(19,23),(18,24),(17,24),(18,19),(18,25)],'Y')); t.parte(tr)
    t.parte({**linha([(13,19),(10,24),(13,28)],3.6,'C','c','D'),**el(13,28.5,1.8,1.8,'S','s')})
    t.parte({**linha([(31,19),(37,16),(41,10)],3.6,'C','c','D'),**el(42,9,2.2,2.2,'S','s')})
    for i in range(5): t.parte({(44+i%2,5+i*3):'A',(45+i%2,6+i*3):'a',(46,4+i*3):'A'},contorno=False)
    cab=massa([el(22,10,8,7,'H'),el(22,4,7,3,'H')],'H','h','I')
    cab.update(ret(15,9,28,16,'S','s')); cab.update(ret(14,11,14,14,'h')); cab.update(ret(29,11,29,14,'h'))
    tira(cab,[(17,10),(18,10),(19,10),(24,10),(25,10),(26,10),(18,9),(19,11)],'K')
    olhos(cab,[(18,12),(24,12)],'E',None,2,1); cab.update({(21,15):'s',(22,15):'s',(20,16):'s'}); t.parte(cab)
    return t
PAL={'K':'#100c14',**SK,'H':'#1e1a22','h':'#0c0a10','I':'#3a3442','C':'#3a2a5a','c':'#201434','D':'#5a4a80','G':'#3a8a4a','g':'#1e5028',
     'Y':'#ffcc33','X':'#2a2026','x':'#140e12','E':'#1a1a1a','A':'#4ab0ff','a':'#a8e0ff'}
salvar('okuyasu',build(),PAL)
