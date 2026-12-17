from lib import *
# PITOU — guarda real felina: cabelo branco ondulado curto, orelhas de gato brancas, olhos vermelho-magenta grandes com pupila
# fina, cauda branca de gato, roupa azul-marinho de babados e bermuda. Pose: agachada de garras abertas, sorriso felino.
# Desenho próprio: silhueta de gato, cauda curvada atrás.
def build():
    t=Tela(50,46,oy=4)
    t.parte(linha([(28,30),(36,32),(40,24),(38,18)],2.6,'W','w','L'))
    t.parte({**poly([(17,30),(21,30),(20,38),(16,38)],'S','s'),**poly([(24,30),(28,30),(29,38),(25,38)],'S','s')})
    t.parte({**ret(14,38,21,41,'N','n'),**ret(24,38,31,41,'N','n')})
    tr=poly([(15,18),(29,18),(31,31),(13,31)],'N','n','M'); tr.update(ret(13,28,31,31,'N','n')); tira(tr,[(20,19),(22,20),(24,19)],'W')
    t.parte(tr)
    t.parte(linha([(15,20),(10,24),(8,20)],3,'N','n','M')); t.parte(el(7,19,2,1.8,'S','s'))
    t.parte(linha([(29,20),(34,24),(37,20)],3,'N','n','M')); t.parte(el(38,19,2,1.8,'S','s'))
    for x in (5,7,9): t.parte({(x,16):'W',(x,17):'w'},contorno=False)
    for x in (36,38,40): t.parte({(x,16):'W',(x,17):'w'},contorno=False)
    cab=el(22,11,8,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,7,9,5,'W'),el(14,10,3,4,'W'),el(30,10,3,4,'W'),poly([(16,9),(19,12),(22,9),(25,12),(28,9)],'W')],'W','w','L'))
    cab.update(massa([poly([(13,5),(14,-2),(18,3)],'W'),poly([(31,5),(30,-2),(26,3)],'W')],'W','w'))
    tira(cab,[(15,0),(29,0)],'P')
    olhos(cab,[(17,13),(25,13)],'R','W',3,3); tira(cab,[(18,13),(18,14),(18,15),(26,13),(26,14),(26,15)],'K')
    tira(cab,[(20,17),(21,16),(22,17),(23,16),(24,17)],'K')
    t.parte(cab)
    return t
PAL={'K':'#140a12',**SK,'W':'#f4f2f6','w':'#b8b4c0','L':'#ffffff','N':'#22285a','n':'#12163a','M':'#3a4280','R':'#e02a6a','P':'#ffb0c8'}
salvar('pitou',build(),PAL)
