import sys
from lib import *
# YAMAMOTO — velho careca com cicatriz em X na cabeça, sobrancelhas longas brancas, barba branca enorme com fita roxa,
# haori branco de capitão sobre shihakusho preto, bengala que vira Ryūjin Jakka. Base: espada em chamas erguida, chamas laranja em volta.
# ASCENDIDO: Bankai Zanka no Tachi — sem haori, torso nu musculoso cheio de cicatrizes, lâmina carbonizada preta fina, vapor/brasa.
evo=len(sys.argv)>1
def build():
    t=Tela(52,50,oy=6)
    if evo:
        for x,y in [(6,8),(44,6),(4,26),(47,22),(10,2)]: t.parte({(x,y):'O',(x+1,y-1):'E'},contorno=False)
    else:
        t.parte(massa([poly([(32,0),(40,-6),(46,4),(50,-2),(50,14),(44,22),(36,18)],'F')],'F','f','E'))
    if not evo: t.parte(massa([poly([(14,19),(36,19),(40,40),(10,40)],'C')],'C','c','A'))
    t.parte({**poly([(15,31),(23,31),(22,40),(14,40)],'X','x','Z'),**poly([(27,31),(35,31),(36,40),(28,40)],'X','x','Z')})
    t.parte({**ret(13,40,22,43,'C','c'),**ret(28,40,37,43,'C','c')})
    if evo:
        tr=poly([(16,19),(34,19),(34,31),(16,31)],'S','s','L'); tr.update(ret(16,29,34,31,'X','x'))
        tira(tr,[(18,21),(19,22),(20,23),(30,21),(29,22),(28,23),(22,26),(23,27),(27,24),(26,25),(25,21),(25,22)],'s')
    else:
        tr=poly([(16,19),(34,19),(34,31),(16,31)],'X','x','Z'); tr.update(poly([(21,19),(29,19),(25,24)],'C','c')); tr.update(ret(16,29,34,30,'C','c'))
    t.parte(tr)
    if evo:
        t.parte({**linha([(36,30),(44,4)],0.9,'N','n'),**ret(35,30,37,33,'X','x')})
        t.parte({**linha([(34,21),(37,26),(36,30)],3.8,'S','s','L'),**el(36,31,2,2,'S','s')})
        t.parte({**linha([(16,21),(11,26),(11,30)],3.8,'S','s','L'),**el(11,31,2,2,'S','s')})
    else:
        t.parte({**linha([(37,30),(42,8)],1.3,'B','b','A'),**ret(36,29,38,31,'Y','y'),**ret(36,32,38,35,'N','n')})
        t.parte({**linha([(34,21),(37,26),(37,30)],3.6,'C','c','A'),**el(37,31,2,2,'S','s')})
        t.parte({**linha([(16,21),(11,26),(11,30)],3.6,'C','c','A'),**el(11,31,2,2,'S','s')})
    cab=ret(17,4,33,15,'S','s','L'); cab.update(el(25,4,8,3,'S','s','L'))
    tira(cab,[(21,2),(22,3),(23,4),(23,2),(21,4)],'s')
    cab.update(massa([poly([(17,11),(33,11),(30,26),(25,30),(20,26)],'H')],'H','h','A'))
    cab.update(ret(23,22,27,23,'P','p'))
    cab.update(massa([poly([(16,7),(23,7),(23,9),(14,11)],'H'),poly([(34,7),(27,7),(27,9),(36,11)],'H')],'H','h','A'))
    tira(cab,[(20,10),(21,10),(29,10),(30,10)],'K')
    cab.update({(17,10):'S',(33,10):'S'})
    t.parte(cab)
    return t
PAL={'K':'#160e14','S':'#e8c0a0','s':'#b08868','L':'#fcdcc0','H':'#f2f2f6','h':'#b0b0c0','A':'#ffffff','C':'#f6f6f2','c':'#b8bcc4','X':'#1c1c24','x':'#0c0c10','Z':'#3a3a48',
     'P':'#7a3ab8','p':'#4a1a7a','B':'#ffd070','b':'#e06a1a','Y':'#d8b040','y':'#8a6a18','N':'#3a2a1a','n':'#140c08','F':'#ff7a1a','f':'#c0300a','E':'#ffe14a','O':'#ff6a1a'}
salvar('yamamoto_evo' if evo else 'yamamoto',build(),PAL)
