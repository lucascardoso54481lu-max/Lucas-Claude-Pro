from lib2 import *
# IGRIS ★ (Comandante Vermelho-Sangue — ref.: wiki/manhwa: o Igris evoluído ganha armadura VERMELHO-SANGUE com bordas recortadas,
# PLUMA vermelha maior, olhos acesos e o espadão; postura de comandante). Pose diferente da base: estocada — avanço longo com a
# perna da frente dobrada, espadão estendido na horizontal à frente numa mão, braço livre para trás, capa e pluma esvoaçando
# para trás pela velocidade. Silhueta longa na horizontal.
def build():
    t=Tela(104,74,ox=3,oy=4)
    # capa e pluma esvoaçando para trás
    t.parte(poly([(26,22),(36,22),(30,46),(14,52),(2,48),(10,42),(4,36),(16,32)],'R','r','Q'))
    t.parte(poly([(36,6),(30,2),(18,4),(6,10),(10,12),(2,18),(16,14),(28,10)],'R','r','Q'))
    # perna de trás estendida
    t.parte(linha([(32,44),(22,54),(12,62)],[7,6],'A','a','I'))
    t.parte(poly([(4,60),(14,58),(16,64),(4,66)],'A','a','I'))
    # perna da frente dobrada (avanço)
    t.parte(linha([(40,44),(50,50),(50,62)],[7,6],'A','a','I'))
    t.parte(poly([(44,61),(54,61),(57,66),(44,66)],'A','a','I'))
    for (x,y) in ((48,49),(17,57)): t.parte(poly([(x-3,y-2),(x+3,y-3),(x,y+2)],'Y','y'))
    # saia de placas + couraça inclinada pra frente
    t.parte(poly([(30,38),(44,38),(47,48),(28,48)],'A','a','I'))
    t.parte(poly([(30,20),(46,18),(48,32),(43,40),(32,40),(29,32)],'A','a','I'))
    t.parte(poly([(36,23),(42,22),(39,33)],'Y','y')); px(t,[(39,26)],'O')
    px(t,[(32,26),(34,30),(45,25),(44,29)],'a')
    # ombreiras recortadas com borda dourada
    t.parte(poly([(26,20),(30,13),(38,16),(36,24),(28,25)],'A','a','I')); px(t,[(27,19),(29,15),(31,14)],'Y')
    t.parte(poly([(54,21),(51,13),(43,16),(45,24),(52,25)],'A','a','I')); px(t,[(52,18),(53,20)],'Y')
    # braço livre para trás
    t.parte(linha([(28,24),(22,30),(16,30)],5,'A','a','I'))
    # braço da espada estendido à frente + espadão na horizontal
    t.parte(linha([(50,24),(58,28),(64,28)],5,'A','a','I'))
    t.parte(el(65.5,28,2.6,2.4,'A','a','I'))
    t.parte(linha([(61,28),(64,28)],2.2,'N','n')); px(t,[(60,28)],'Y')
    t.parte(poly([(67,24),(70,24),(70,32),(67,32)],'Y','y'))
    t.parte(poly([(70,26),(96,26),(101,28),(96,30),(70,30)],'L','l','W'))
    px(t,[(73,28),(76,28),(79,28),(82,28),(85,28),(88,28),(91,28),(94,28)],'l')
    # elmo: chifres, crista, fenda com olhos acesos
    t.ox+=8
    t.parte(poly([(28,6),(33,1),(38,1),(43,6),(43,14),(38,20),(33,20),(28,14)],'A','a','I'))
    t.parte(poly([(26,6),(22,0),(30,4)],'A','a')); t.parte(poly([(45,6),(49,0),(41,4)],'A','a'))
    px(t,[(29,10),(30,10),(31,11),(32,11),(33,11),(34,11),(35,11),(36,11),(37,11),(38,11),(39,11),(40,10),(41,10)],'K')
    px(t,[(30,10),(31,11),(39,11),(40,10)],'O')
    px(t,[(35,13),(35,14),(35,15),(35,16),(34,17),(36,17)],'a'); px(t,[(33,3),(34,2),(35,2),(36,2),(37,2)],'Y')
    t.ox-=8
    return t
PAL={'K':'#100408','A':'#4e0c16','a':'#22040a','I':'#9a1c2a','R':'#e02a34','r':'#7a0e16','Q':'#ff6a6a','O':'#fff0a0',
     'Y':'#e8b84a','y':'#8a6420','N':'#2a1a1a','n':'#140a0a','L':'#d8dce8','l':'#7a8098','W':'#ffffff'}
salvar('igris_evo',build(),PAL,'#ff3a4a')
