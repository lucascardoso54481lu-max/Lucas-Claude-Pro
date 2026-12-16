from lib import *
# POLNAREFF — cabelo prateado alto em pilar (flat-top), sobrancelhas grossas, brincos de coração partido, regata preta colada,
# calça azul-escura, braços fortes. Pose: estocada com a rapieira prateada do Silver Chariot pra frente.
def build():
    t=Tela(52,50,oy=10)
    t.parte({**poly([(15,29),(21,29),(20,38),(14,38)],'C','c','D'),**poly([(23,29),(29,29),(30,38),(24,38)],'C','c','D')})
    t.parte({**ret(13,38,20,40,'X','x'),**ret(24,38,31,40,'X','x')})
    tr=poly([(14,17),(30,17),(30,30),(14,30)],'B','b','Z'); tr.update(ret(14,28,30,29,'Y','y')); t.parte(tr)
    t.parte({**linha([(14,19),(11,24),(14,28)],3.6,'S','s'),**el(14,28.5,1.8,1.8,'S','s')})
    t.parte({**linha([(30,19),(35,21),(38,19)],3.6,'S','s'),**el(39,19,2,2,'S','s')})
    t.parte({**linha([(40,19),(51,15)],1.2,'G','g','L'),**ret(39,16,40,22,'Y','y')})
    cab=massa([el(22,9,8,7,'H'),poly([(13,-3),(31,-3),(29,7),(15,7)],'H'),ret(14,8,15,13,'H'),ret(28,8,29,13,'H')],'H','h','I')
    cab.update(ret(16,8,27,16,'S','s')); tira(cab,[(17,10),(18,10),(19,10),(24,10),(25,10),(26,10)],'K')
    for x in (17,21,25): cab.update({(x,y):'I' for y in range(-2,5)})
    olhos(cab,[(18,11),(24,11)],'E','W',2,2); cab.update({(21,15):'s',(22,15):'s'}); t.parte(cab)
    t.parte({(13,13):'Y',(13,14):'Y',(30,13):'Y',(30,14):'Y'})
    return t
PAL={'K':'#100c14',**SK,'H':'#aab4cc','h':'#68708c','I':'#dde4f2','B':'#1e1e26','b':'#0c0c10','Z':'#3a3a48','C':'#2a3060','c':'#161a38','D':'#424a88',
     'X':'#2a2026','x':'#140e12','Y':'#ffcc33','y':'#a07010','G':'#d8e0f0','g':'#8a94b0','L':'#ffffff','E':'#3a6ab0','W':'#ffffff'}
salvar('polnareff',build(),PAL)
