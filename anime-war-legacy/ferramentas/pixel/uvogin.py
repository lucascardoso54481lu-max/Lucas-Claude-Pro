from lib import *
# UVOGIN — gigante musculoso, cabelo castanho-escuro enorme selvagem caindo nas costas, barba por fazer, olhos brancos ferozes,
# sem camisa (pele bronzeada), colete de pele de animal, calça escura e faixa. Pose: Big Bang Impact — punho gigante erguido com brilho.
# Desenho próprio: ombros largos, cabeça proporcionalmente menor.
def build():
    t=Tela(52,48,oy=3)
    t.parte(massa([poly([(12,8),(34,8),(38,26),(30,22),(16,22),(8,26)],'H')],'H','h','I'))
    t.parte({**poly([(14,32),(22,32),(21,42),(13,42)],'C','c'),**poly([(25,32),(33,32),(35,42),(26,42)],'C','c')})
    t.parte({**ret(11,42,22,45,'X','x'),**ret(25,42,36,45,'X','x')})
    tr=poly([(10,17),(37,17),(34,33),(13,33)],'S','s','L')
    tr.update(poly([(10,17),(16,17),(15,33),(13,33)],'F','f','G')); tr.update(poly([(31,17),(37,17),(34,33),(32,33)],'F','f','G'))
    tira(tr,[(23,20),(23,21),(23,22),(23,23),(19,24),(27,24),(19,28),(27,28)],'s')
    tr.update(ret(13,30,34,32,'R','r'))
    t.parte(tr)
    t.parte(linha([(11,19),(6,26),(8,32)],5,'S','s','L')); t.parte(el(8,33,3,2.6,'S','s'))
    t.parte(linha([(36,19),(42,16),(43,8)],5,'S','s','L')); t.parte(el(43,6,4,3.6,'S','s','L'))
    for x,y in [(48,2),(49,8),(38,0),(46,-1)]: t.parte({(x,y):'Y',(x+1,y):'W'},contorno=False)
    cab=el(23,10,7,7,'S','s'); cab.update(ret(17,10,29,16,'S','s'))
    cab.update(massa([poly([(14,10),(15,2),(23,-1),(31,2),(32,10),(28,6),(18,6)],'H'),poly([(15,3),(10,0),(14,7)],'H'),poly([(31,3),(36,0),(32,7)],'H')],'H','h','I'))
    tira(cab,[(18,9),(19,10),(20,10),(26,10),(27,10),(28,9)],'K')
    tira(cab,[(19,11),(20,11),(26,11),(27,11)],'W')
    tira(cab,[(19,15),(20,16),(21,16),(22,16),(23,16),(24,16),(25,16),(26,16),(27,15)],'h')
    tira(cab,[(21,14),(22,14),(23,14),(24,14),(25,14)],'K')
    t.parte(cab)
    return t
PAL={'K':'#120a08','S':'#c88a5a','s':'#93603a','L':'#e8aa7a','H':'#3a2418','h':'#1e120a','I':'#5a3a26','C':'#2e2a2a','c':'#161414',
     'X':'#4a3020','x':'#24160c','F':'#b8a070','f':'#7a6440','G':'#e0cc98','R':'#8a2a20','r':'#541410','W':'#ffffff','Y':'#ffe060'}
salvar('uvogin',build(),PAL)
