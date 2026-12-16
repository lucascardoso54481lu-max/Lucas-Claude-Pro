from lib import *
# SPEEDWAGON — chapéu-coco roxo-escuro com faixa dourada, cabelo loiro curto, cicatriz na bochecha, casaco marrom-vinho
# com cachecol verde, calça escura. Pose: segurando um saco de dinheiro (a Fundação Speedwagon banca a equipe), sorriso largo.
def build():
    t=Tela(50,48,oy=8)
    t.parte({**poly([(15,30),(21,30),(20,39),(14,39)],'C','c','D'),**poly([(23,30),(29,30),(30,39),(24,39)],'C','c','D')})
    t.parte({**ret(13,39,20,41,'X','x'),**ret(24,39,31,41,'X','x')})
    tr=poly([(13,17),(31,17),(32,33),(12,33)],'M','m','N'); tr.update(poly([(18,17),(26,17),(24,23),(20,23)],'G','g')); t.parte(tr)
    t.parte({**linha([(13,19),(10,24),(13,28)],3.6,'M','m','N'),**el(13,28.5,1.8,1.8,'S','s')})
    t.parte({**linha([(31,19),(36,22),(38,24)],3.6,'M','m','N')})
    t.parte(massa([el(41,29,5,5,'B'),poly([(38,23),(44,23),(42,26),(40,26)],'B')],'B','b','A'))
    t.parte({(40,28):'Y',(41,28):'Y',(42,28):'Y',(40,29):'Y',(41,30):'Y',(42,31):'Y',(40,31):'Y',(41,27):'Y',(41,32):'Y'},contorno=False)
    t.parte(el(38.5,24,1.8,1.8,'S','s'))
    cab=massa([el(22,10,8,7,'H')],'H','h','I'); cab.update(ret(15,9,28,16,'S','s'))
    cab.update(massa([ret(13,7,30,8,'T'),ret(16,0,27,6,'T'),el(21.5,0,5.5,2,'T')],'T','t','U')); cab.update(ret(16,5,27,6,'Y','y'))
    olhos(cab,[(18,11),(24,11)],'E','W',2,2); cab.update({(20,15):'s',(21,15):'W',(22,15):'W',(23,15):'s',(26,13):'r',(27,14):'r',(26,15):'r'}); t.parte(cab)
    return t
PAL={'K':'#140c10',**SK,'H':'#e8c45a','h':'#a88020','I':'#fff0a0','M':'#6a3020','m':'#3a1810','N':'#9a5038','G':'#3a8a4a','g':'#1e5028',
     'C':'#2a2430','c':'#141018','D':'#44405a','X':'#2a1e18','x':'#140e0a','B':'#c8a870','b':'#7a6030','A':'#f0dca8','Y':'#ffcc33','y':'#a07010',
     'T':'#3a2448','t':'#1e1028','U':'#5a3a70','E':'#3a2a1a','W':'#ffffff','r':'#b06a5a'}
salvar('speedwagon',build(),PAL)
