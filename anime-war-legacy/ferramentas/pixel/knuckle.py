from lib import *
# KNUCKLE — cabelo preto em topete pompadour enorme com franja em gancho, sobrancelhas grossas franzidas, olhos ferozes;
# camisa branca aberta no peito e colete/blazer preto, calça preta. Pose: soco pra frente, com o Hakoware (Potclean) — bolinha
# roxa de nen com contador ao lado. Desenho próprio: topete que avança pra frente da testa.
def build():
    t=Tela(52,46,oy=5)
    t.parte({**poly([(16,30),(21,30),(20,39),(15,39)],'C','c'),**poly([(24,30),(29,30),(30,39),(25,39)],'C','c')})
    t.parte({**ret(14,39,21,41,'X','x'),**ret(24,39,31,41,'X','x')})
    tr=poly([(13,17),(31,17),(30,31),(14,31)],'C','c','D'); tr.update(poly([(18,17),(26,17),(24,30),(20,30)],'W','w'))
    tr.update(poly([(20,17),(24,17),(22,22)],'S','s'))
    t.parte(tr)
    t.parte(linha([(14,19),(10,24),(12,29)],3.8,'C','c','D')); t.parte(el(12,29.5,2.2,2,'S','s'))
    t.parte(linha([(30,19),(36,20),(40,19)],3.8,'C','c','D')); t.parte(el(42,19,2.8,2.6,'S','s'))
    p=el(45,9,4,4,'P','p','Q'); olhos(p,[(43,8),(46,8)],'K',None,1,2); tira(p,[(44,11),(45,11),(46,11)],'K'); t.parte(p)
    t.parte(ret(40,2,49,4,'K'),contorno=False)
    for i,x in enumerate(range(41,49,2)): t.parte({(x,3):'Y'},contorno=False)
    cab=el(22,10,8,7,'S','s'); cab.update(ret(15,10,29,16,'S','s'))
    cab.update(massa([el(22,6,9,4,'H'),poly([(14,8),(13,0),(24,-3),(34,0),(36,6),(30,8)],'H'),poly([(30,4),(38,6),(33,10)],'H')],'H','h','I'))
    tira(cab,[(16,10),(17,10),(18,11),(19,11),(25,11),(26,11),(27,10),(28,10)],'K')
    olhos(cab,[(18,12),(25,12)],'K','W',2,2)
    tira(cab,[(20,15),(21,15),(22,15),(23,15),(24,15)],'s')
    t.parte(cab)
    return t
PAL={'K':'#0e0c10',**SK,'H':'#1c1c26','h':'#08080e','I':'#424258','C':'#222228','c':'#101014','D':'#44444e','W':'#f2f2f2','w':'#b8b8c0',
     'X':'#2a201a','x':'#140e0a','P':'#a050e0','p':'#6a2aa8','Q':'#d8a0ff','Y':'#ff4060'}
salvar('knuckle',build(),PAL)
