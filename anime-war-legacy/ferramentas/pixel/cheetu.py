from lib import *
# CHEETU — guepardo quimera: cabelo/juba roxo curto, rosto amarelo com pintas e bigodes, orelhas de gato, sorriso convencido,
# casaco de pele branco com manchas pretas, pernas longas. Pose: corrida inclinada pra frente (o mais rápido), rastro de velocidade.
# Desenho próprio, corpo inclinado.
def build():
    t=Tela(50,44,oy=4)
    for y in (22,27,32): t.parte(linha([(2,y),(9,y)],1,'L','L'),contorno=False)
    t.parte({**linha([(19,30),(13,36),(10,40)],3,'Y','y'),**linha([(25,30),(30,35),(34,40)],3,'Y','y')})
    t.parte({**ret(7,40,12,41,'Y','y'),**ret(32,40,37,41,'Y','y')})
    tr=poly([(16,17),(32,19),(28,31),(15,30)],'W','w','L')
    tira(tr,[(18,20),(22,23),(26,21),(19,26),(25,27),(29,24),(21,29)],'K')
    t.parte(tr)
    t.parte(linha([(17,20),(11,24),(8,22)],2.8,'W','w')); t.parte(linha([(31,21),(37,24),(40,21)],2.8,'W','w'))
    cab=el(27,10,7,6,'Y','y'); cab.update(ret(21,10,33,15,'Y','y'))
    cab.update(massa([el(27,6,8,4,'P'),poly([(19,6),(18,12),(22,8)],'P')],'P','p','Q'))
    cab.update(massa([poly([(21,4),(20,-1),(24,2)],'P'),poly([(32,2),(35,-1),(34,4)],'P')],'P','p'))
    tira(cab,[(23,11),(30,11)],'K'); tira(cab,[(24,10),(31,10)],'E')
    tira(cab,[(22,13),(25,14),(30,14),(32,12)],'y')
    tira(cab,[(25,15),(26,15),(27,15),(28,15),(29,14)],'K')
    t.parte(cab)
    return t
PAL={'K':'#120a10','Y':'#f0c030','y':'#b08410','P':'#7a3ab0','p':'#4a1a78','Q':'#a870e0','W':'#f4f2ee','w':'#bcb8b0','L':'#ffffff','E':'#ffffff'}
salvar('cheetu',build(),PAL)
