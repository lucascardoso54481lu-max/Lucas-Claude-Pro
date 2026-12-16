from lib import *
# BARAN (Rei Demônio) — pele cinza-azulada, chifres longos curvos dourados, cabelo branco longo volumoso, olhos vermelhos brilhando,
# armadura roxa com ombreiras e detalhes dourados, chicote de relâmpago. Pose: chicote de raio estalando ao lado, outro punho fechado.
def build():
    t=Tela(54,50,oy=8)
    t.parte(massa([el(24,12,11,8,'H'),poly([(13,12),(9,34),(18,28)],'H'),poly([(35,12),(39,34),(30,28)],'H')],'H','h','A'))
    t.parte({**poly([(15,31),(22,31),(21,40),(14,40)],'P','p','Q'),**poly([(26,31),(33,31),(35,40),(27,40)],'P','p','Q')})
    t.parte({**ret(13,40,22,43,'X','x'),**ret(26,40,36,43,'X','x')})
    tr=poly([(15,19),(33,19),(34,32),(14,32)],'P','p','Q'); tr.update(poly([(20,19),(28,19),(24,24)],'Y','y')); tr.update(ret(14,29,34,30,'Y','y'))
    t.parte(tr)
    t.parte(massa([poly([(9,18),(17,17),(17,23),(10,24)],'P')],'P','p','Q')); t.parte(massa([poly([(39,18),(31,17),(31,23),(38,24)],'P')],'P','p','Q'))
    t.parte({**linha([(34,21),(38,26),(40,28)],3.4,'P','p','Q'),**el(40.5,28.5,2,2,'S','s')})
    t.parte(linha([(41,28),(46,22),(44,16),(50,12),(48,6),(53,2)],1,'E','e','A'))
    t.parte({**linha([(14,21),(10,26),(10,30)],3.4,'P','p','Q'),**el(10,31,2,2,'S','s')})
    cab=ret(17,8,31,18,'S','s','L'); cab.update(ret(18,19,30,19,'S','s'))
    cab.update(massa([poly([(16,7),(32,7),(32,10),(27,9),(24,12),(21,9),(16,10)],'H')],'H','h','A'))
    tira(cab,[(19,12),(20,12),(21,13),(29,12),(28,12),(27,13)],'K')
    olhos(cab,[(20,14),(27,14)],'R','W',1,2)
    tira(cab,[(21,17),(22,17),(23,17),(24,17),(25,17),(26,17),(27,17)],'K'); cab.update({(22,18):'W',(26,18):'W'})
    t.parte(cab)
    t.parte(massa([poly([(18,6),(10,2),(4,-6),(10,-4),(16,0),(21,4)],'Y')],'Y','y','G')); t.parte(massa([poly([(30,6),(38,2),(44,-6),(38,-4),(32,0),(27,4)],'Y')],'Y','y','G'))
    return t
PAL={'K':'#0e0a14','S':'#b0b6c8','s':'#7a8098','L':'#d0d6e6','H':'#e8e8f0','h':'#a0a0b8','A':'#ffffff','P':'#3a1d4a','p':'#1e0e28','Q':'#5e3478',
     'X':'#1a0f22','x':'#0a0610','Y':'#ffd54f','y':'#b88a14','G':'#fff2b0','E':'#bfe8ff','e':'#5aa8ff','R':'#ff2a2a','W':'#ffffff'}
salvar('baran',build(),PAL)
