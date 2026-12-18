from lib import *
# base comum dos personagens do mundo novo: corpo chibi parametrizado (cada script define cores, cabelo, roupa e arma próprios)
def cabeca(t,pele,cabelo_fn,olho='E',boca=True,cx=22):
    cab=el(cx,11,7.5,7,pele,pele.lower() if pele!='S' else 's'); cab.update(ret(cx-7,11,cx+7,17,pele,pele.lower() if pele!='S' else 's'))
    cabelo_fn(cab)
    olhos(cab,[(cx-4,14),(cx+3,14)],olho,'W',2,2)
    if boca: tira(cab,[(cx-1,17),(cx,17)],'r')
    return cab
def pernas(t,cal,bota):
    t.parte({**poly([(16,31),(21,31),(20,38),(16,38)],cal,cal.lower()),**poly([(24,31),(29,31),(29,38),(25,38)],cal,cal.lower())})
    t.parte({**ret(15,38,21,42,bota,bota.lower()),**ret(24,38,30,42,bota,bota.lower())})
def tronco(t,c,larg=0,extra=None):
    tr=poly([(15-larg,18),(30+larg,18),(30+larg,31),(15-larg,31)],c,c.lower())
    if extra: tr.update(extra)
    t.parte(tr)
def braco(t,pts,c,mao=None,g=3):
    t.parte(linha(pts,g,c,c.lower())); x,y=pts[-1]; t.parte(el(x,y+0.5,1.8,1.6,'S','s'))
def cab_curto(cor,espeto=False):
    def f(cab):
        ps=[el(22,7,9,4.5,cor),poly([(15,9),(29,9),(29,11),(26,10),(23,12),(21,10),(18,12),(15,11)],cor)]
        if espeto: ps+=[poly([(14,6),(10,2),(17,4)],cor),poly([(30,6),(34,2),(27,4)],cor),poly([(20,3),(22,-2),(24,3)],cor)]
        cab.update(massa(ps,cor,cor.lower(),'M'))
    return f
def cab_longo(cor):
    def f(cab):
        cab.update(massa([el(22,7,9.5,4.5,cor),poly([(13,8),(12,24),(16,20),(16,10)],cor),poly([(31,8),(32,24),(28,20),(28,10)],cor),
            poly([(15,9),(29,9),(29,11),(25,10),(22,12),(19,10),(15,11)],cor)],cor,cor.lower(),'M'))
    return f
