import sys
from lib import *
# KING (Harlequin) — cabelo castanho-avermelhado bagunçado cobrindo a testa, olhos âmbar grandes e sonolentos, moletom verde-escuro largo
# com capuz, bermuda marrom; asas translúcidas de fada nas costas e o travesseiro Chastiefol (verde-limão com bordado) abraçado no braço.
# Desenho próprio: flutua um pouco (pés juntos apontando pra baixo), corpo pequeno e o moletom grande demais.
def build():
    t=Tela(52,46,oy=4)
    for asa in [poly([(14,20),(3,8),(1,16),(6,26),(14,26)],'A','a','I'),poly([(31,20),(42,8),(44,16),(39,26),(31,26)],'A','a','I')]:
        t.parte(asa)
    t.parte({**poly([(17,32),(21,32),(21,37),(18,37)],'S','s'),**poly([(24,32),(28,32),(27,37),(24,37)],'S','s')})
    t.parte({**poly([(17,37),(21,37),(20,41),(18,41)],'O','o'),**poly([(24,37),(27,37),(27,41),(25,41)],'O','o')})
    t.parte({**ret(16,29,21,33,'P','p'),**ret(24,29,29,33,'P','p')})
    tr=poly([(14,18),(31,18),(32,31),(13,31)],'G','g','L')
    tr.update(ret(20,19,25,21,'W','w')); tr.update(ret(13,29,32,31,'g')); tr.update(poly([(18,24),(27,24),(26,28),(19,28)],'g'))
    t.parte(tr)
    t.parte(linha([(14,20),(11,26),(13,29)],3.6,'G','g','L')); t.parte(el(13,30,1.8,1.6,'S','s'))
    # Chastiefol (travesseiro) segurado à direita
    t.parte(el(37,24,6,4.5,'C','c','D'))
    tira({},[],'C')
    t.parte({(35,23):'c',(37,22):'c',(39,23):'c',(37,25):'c',(34,26):'D',(40,25):'D'},contorno=False)
    t.parte(linha([(31,20),(34,23)],3.6,'G','g','L'))
    cab=el(22,11,8,7,'S','s'); cab.update(ret(15,11,29,17,'S','s'))
    cab.update(massa([el(22,7,10,5,'H'),poly([(12,9),(10,16),(15,13)],'H'),poly([(32,9),(34,16),(29,13)],'H'),
                      poly([(14,10),(17,15),(19,10),(21,14),(23,10),(25,15),(27,10),(30,13),(30,9)],'H'),poly([(18,3),(15,-1),(22,2)],'H')],'H','h','M'))
    olhos(cab,[(18,14),(25,14)],'E','W',2,2)
    tira(cab,[(18,13),(19,13),(25,13),(26,13)],'h')
    tira(cab,[(22,17)],'s')
    t.parte(cab)
    return t
PAL={'K':'#10140e',**SK,'H':'#b4562a','h':'#7a3416','M':'#e08a52','G':'#3a6a2e','g':'#22441a','L':'#5a9a46','W':'#f0f0e8','w':'#b0b0a4',
     'P':'#7a5a3a','p':'#4a3422','O':'#5a3a22','o':'#3a2414','E':'#c88a2a','A':'#d8ffd0','a':'#9ad89a','I':'#ffffff','C':'#c8e060','c':'#8aa830','D':'#5a7a1a'}
salvar('king',build(),PAL)
