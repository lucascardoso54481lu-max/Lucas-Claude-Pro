from lib import *
# POKKLE — cabelo laranja-claro curto saindo de um turbante/gorro rosa enrolado, olhos pequenos, lenço amarelo no pescoço,
# colete vermelho sobre camisa branca; arqueiro: arco grande de madeira e aljava nas costas. Pose: puxando a flecha de nen.
# Desenho próprio: turbante largo cobre o topo da cabeça.
def build():
    t=Tela(50,46,oy=4)
    t.parte(poly([(10,16),(14,14),(18,30),(14,31)],'M','m'))
    t.parte({**poly([(16,31),(21,31),(20,39),(15,39)],'B','b'),**poly([(24,31),(29,31),(30,39),(25,39)],'B','b')})
    t.parte({**ret(14,39,21,42,'X','x'),**ret(24,39,31,42,'X','x')})
    tr=poly([(14,18),(30,18),(31,32),(13,32)],'R','r','Q'); tr.update(ret(19,19,25,31,'W','w'))
    t.parte(tr)
    t.parte(massa([poly([(16,16),(28,16),(27,20),(17,20)],'Y'),poly([(20,19),(24,19),(23,24),(21,24)],'Y')],'Y','y'))
    t.parte(linha([(15,20),(12,24),(15,26)],3.4,'R','r')); 
    t.parte(linha([(30,20),(35,20),(38,20)],3.4,'R','r'))
    t.parte(linha([(42,6),(45,12),(46,20),(45,28),(42,34)],1.8,'M','m','N'))
    t.parte(linha([(42,6),(28,20),(42,34)],0.8,'W','W'),contorno=False)
    t.parte({**linha([(26,20),(43,20)],1,'G','g'),**poly([(43,18),(47,20),(43,22)],'A','a')})
    t.parte(el(39,20,2,1.8,'S','s')); t.parte(el(27,20,2,1.8,'S','s'))
    cab=el(22,11,8,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([poly([(14,10),(15,15),(17,11)],'H'),poly([(30,10),(29,15),(27,11)],'H')],'H','h'))
    cab.update(massa([el(22,6,10,5,'P'),ret(13,6,31,10,'P')],'P','p','O'))
    tira(cab,[(14,8),(16,7),(18,8),(20,7),(22,8),(24,7),(26,8),(28,7),(30,8)],'p')
    olhos(cab,[(18,13),(25,13)],'K','W',2,2)
    tira(cab,[(21,16),(22,16),(23,15)],'s')
    t.parte(cab)
    return t
PAL={'K':'#160e10',**SK,'H':'#f0a060','h':'#b86a30','P':'#e070b0','p':'#a04078','O':'#ffa8d8','R':'#d02a2a','r':'#8a1414','Q':'#f05a4a',
     'W':'#f4f2ec','w':'#bcb8ac','Y':'#f0c820','y':'#a88810','B':'#5a4a3a','b':'#3a2c20','X':'#6a4424','x':'#3a2412',
     'M':'#a0703a','m':'#6a4420','N':'#c8945a','G':'#c8a06a','g':'#7a5a30','A':'#80d0ff','a':'#3a8ad0'}
salvar('pokkle',build(),PAL)
