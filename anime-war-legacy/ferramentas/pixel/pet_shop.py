from lib import *
# PET SHOP — falcão guardião da mansão: penas azul-acinzentadas, peito claro, bico amarelo curvo, olhos vermelhos frios,
# asas abertas em voo; cristais de gelo saindo das asas (stand de gelo).
def build():
    t=Tela(48,36,oy=4)
    t.parte(massa([poly([(4,10),(18,14),(22,20),(10,20)],'B')],'B','b','A')); t.parte(massa([poly([(44,10),(30,14),(26,20),(38,20)],'B')],'B','b','A'))
    for x in (8,12,16): t.parte({(x,17):'b',(x+1,16):'b'},contorno=False)
    for x in (32,36,40): t.parte({(x,17):'b',(x-1,16):'b'},contorno=False)
    t.parte(massa([el(24,20,6,8,'B')],'B','b','A')); t.parte(el(24,22,3.6,5,'W','w'))
    t.parte(massa([poly([(20,27),(28,27),(26,32),(22,32)],'B')],'B','b','A'))
    cab=massa([el(24,10,5.5,5,'B')],'B','b','A'); olhos(cab,[(21,9),(26,9)],'R','W',2,2)
    cab.update({(23,12):'Y',(24,12):'Y',(25,12):'Y',(24,13):'Y',(24,14):'y'}); t.parte(cab)
    t.parte({(22,33):'Y',(26,33):'Y',(21,34):'Y',(27,34):'Y'})
    for (x,y) in [(3,14),(45,14),(6,22),(42,22)]: t.parte(poly([(x,y-2),(x+1,y),(x,y+2),(x-1,y)],'I','i'),contorno=False)
    return t
PAL={'K':'#0c0e14','B':'#5a7090','b':'#2e3a52','A':'#8aa0c0','W':'#e8eef6','w':'#a8b4c8','R':'#e02030','Y':'#ffcc33','y':'#a07010','I':'#c0f0ff','i':'#60b0e0'}
salvar('pet_shop',build(),PAL)
