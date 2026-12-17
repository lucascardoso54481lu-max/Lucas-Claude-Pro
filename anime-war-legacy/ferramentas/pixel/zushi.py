from lib import *
# ZUSHI — menino baixo de cabelo castanho curto e redondo (corte de cuia), sobrancelhas grossas, olhos grandes castanhos;
# gi branco de karatê com faixa preta e calça larga. Pose: postura de Shingen-ryu, punho fechado à frente com aura (Ren) clara.
# Mais baixo e redondo que os outros; desenho próprio.
def build():
    t=Tela(46,44,oy=6)
    t.parte({**poly([(15,30),(21,30),(21,38),(14,38)],'W','w'),**poly([(23,30),(29,30),(30,38),(23,38)],'W','w')})
    t.parte({**ret(13,38,20,40,'S','s'),**ret(24,38,31,40,'S','s')})
    tr=poly([(13,19),(31,19),(31,31),(13,31)],'W','w','L'); tr.update(poly([(20,19),(24,19),(22,25)],'N','n'))
    tr.update(ret(13,27,31,28,'K')); tira(tr,[(21,29),(23,29),(21,30),(23,30)],'K')
    t.parte(tr)
    t.parte(linha([(14,21),(10,26),(13,28)],3.6,'W','w')); t.parte(el(13,28.5,2,1.8,'S','s'))
    t.parte(linha([(30,21),(35,22),(37,22)],3.6,'W','w')); t.parte(el(39,22,2.6,2.4,'S','s'))
    for x,y in [(42,18),(43,24),(41,27)]: t.parte({(x,y):'A',(x+1,y):'L'},contorno=False)
    cab=el(22,12,8,7,'S','s'); cab.update(ret(15,12,29,18,'S','s'))
    cab.update(massa([el(22,9,9,6,'H'),ret(13,9,31,11,'H')],'H','h','I'))
    tira(cab,[(16,13),(17,12),(18,12),(19,13),(25,13),(26,12),(27,12),(28,13)],'h')
    olhos(cab,[(17,14),(26,14)],'E','W',2,3)
    tira(cab,[(21,17),(22,17),(23,17)],'s')
    t.parte(cab)
    return t
PAL={'K':'#141010',**SK,'H':'#8a5228','h':'#5a3216','I':'#b07a44','W':'#f2f0ea','w':'#bab6aa','L':'#ffffff','N':'#2a2a2a','n':'#111',
     'E':'#6a3a14','A':'#c8e8ff'}
salvar('zushi',build(),PAL)
