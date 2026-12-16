from lib import *
# HOLLOW — monstro de corpo preto, máscara branca de osso com olhos vazios e dentes, buraco no peito, garras.
# Pose: curvado avançando, braços longos com garras abertas para frente.
def build():
    t=Tela(48,44,oy=4)
    t.parte({**poly([(12,28),(19,28),(16,36),(9,36)],'X','x','Z'),**poly([(24,28),(31,28),(34,36),(27,36)],'X','x','Z')})
    t.parte({**poly([(8,35),(16,35),(17,38),(6,38)],'X','x'),**poly([(27,35),(35,35),(37,38),(26,38)],'X','x')})
    tr=massa([el(22,22,11,9,'X')],'X','x','Z')
    tr.update(el(22,22,2.6,2.6,'O')); 
    t.parte(tr)
    for lado in (0,1):
        if lado==0: t.parte({**linha([(13,18),(6,24),(4,30)],3.4,'X','x','Z'),**poly([(1,30),(7,30),(6,34),(4,32),(3,35),(2,32),(0,34)],'C','c')})
        else: t.parte({**linha([(31,18),(40,20),(44,26)],3.4,'X','x','Z'),**poly([(41,26),(47,26),(47,30),(45,28),(44,31),(43,28),(41,30)],'C','c')})
    cab=massa([el(22,10,9,8,'C'),poly([(15,4),(12,-4),(18,2)],'C'),poly([(29,4),(32,-4),(26,2)],'C')],'C','c','A')
    cab.update(el(18,9,2.2,2,'O')); cab.update(el(26,9,2.2,2,'O'))
    cab.update({(18,9):'Y',(26,9):'Y'})
    cab.update(ret(16,14,28,16,'O'))
    for x in range(16,29,2): cab.update({(x,14):'C',(x,16):'C'})
    tira(cab,[(22,4),(22,5),(23,6),(21,6)],'R')
    t.parte(cab)
    return t
PAL={'K':'#0e0a12','X':'#1c1a24','x':'#0a0a0e','Z':'#3a3a50','C':'#f2eee2','c':'#b8b0a0','A':'#ffffff','O':'#050407','Y':'#ffe14a','R':'#c02030'}
salvar('hollow',build(),PAL)
