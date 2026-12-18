from _rzbase import *
# WILHELM — o Demônio da Espada, velho mordomo: cabelo grisalho penteado pra trás, bigode, olhos azuis afiados, terno preto de
# mordomo com colete e gravata, espada longa desembainhada. Pose: postura de corte baixa, espada na diagonal. Silhueta: espada longa.
def build():
    t=Tela(52,46,oy=4)
    pernas(t,'P','B'); tronco(t,'P',0,{**ret(20,18,25,31,'W','w'),**ret(21,19,24,21,'R','r'),(22,24):'P',(22,27):'P'})
    braco(t,[(15,20),(12,26),(14,29)],'P'); braco(t,[(30,20),(34,25),(36,27)],'P')
    t.parte(linha([(37,28),(48,6)],1.6,'L','l')); t.parte(ret(34,26,39,27,'Y','y'))
    def cab(c): c.update(massa([el(22,7,9,4.5,'H'),poly([(15,9),(29,9),(29,10),(15,10)],'H')],'H','h','M'))
    h=cabeca(t,'S',cab,boca=False); tira(h,[(19,17),(20,17),(21,17),(22,17),(23,17),(24,17)],'H'); t.parte(h)
    return t
PAL={'K':'#121216',**SK,'H':'#d8d8dc','h':'#8a8a94','M':'#ffffff','P':'#1c1c24','p':'#0c0c10','W':'#f2f2f6','w':'#a8a8b4','R':'#8a1a2a',
     'r':'#4a0a14','B':'#141418','b':'#08080a','L':'#e8eef8','l':'#8a94a8','Y':'#c8a040','y':'#8a6a1a','E':'#3a7ad0'}
salvar('wilhelm',build(),PAL)
