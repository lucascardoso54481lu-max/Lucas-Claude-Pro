from kit import *
# NEJI (ref.: anime — cabelo castanho-escuro LONGO e liso preso baixo nas costas, olhos BYAKUGAN brancos-perolados sem pupila com
# veias saltando, bandana com o selo, túnica/kimono branco-bege de manga larga, calça escura). Pose: Punho Gentil (Jūken) — palma
# da frente estendida baixa, palma de trás erguida junto ao rosto, pernas abertas e joelhos dobrados.
def build():
    t=Tela(62,62,ox=3,oy=3)
    t.parte(linha([(18,10),(12,22),(10,34)],[5,4,3],'H','h','M'))
    t.parte(linha([(20,36),(13,44),(10,51)],[5.6,5],'P','p','Q')); bota(t,10,49,8,4,-1)
    t.parte(linha([(27,36),(35,43),(37,51)],[5.6,5],'P','p','Q')); bota(t,34,49,8,4,1)
    t.parte(poly([(16,17),(31,17),(34,40),(13,40)],'W','w','Z')); t.parte(linha([(20,17),(27,30)],1,'w'),contorno=False)
    t.parte(ret(15,29,32,31,'N','n'))
    t.parte(linha([(17,20),(11,24),(13,16)],5,'W','w','Z')); mao(t,13,14)
    t.parte(linha([(30,20),(38,26),(45,30)],5,'W','w','Z')); mao(t,47,30.5)
    t.parte(el(49,30,3,3,'A','a','I'),contorno=False); mao(t,47,30.5)
    t.parte(ret(21,13,26,17,'S','s'))
    rosto(t,23.5,8,5.8,6.6,olhos=(-2.5,3),oy=1,olho='E')
    px(t,[(19,8),(18,9),(30,8),(31,9),(20,7),(29,7)],'s')
    t.parte(poly([(17,3),(30,4),(30,6),(17,5)],'N','n')); t.parte(ret(21,3,26,5,'L','l'))
    hair=[(17,12),(16,4),(19,0),(24,-1),(29,0),(31,4),(31,12),(29,6),(26,5),(22,6),(19,7)]
    t.parte(poly(hair,'H','h','M'))
    return t
PAL={'K':'#0e0a0a','S':'#f2d6c2','s':'#c4a08a','T':'#ffece0','E':'#e6e2f0','Y':'#ffffff','m':'#9c5c52','h':'#2a1a14',
     'H':'#4a3428','M':'#7a5a48','W':'#eee6d4','w':'#b0a48c','Z':'#ffffff','N':'#2a4a8a','n':'#14284a','L':'#c8ccd8','l':'#7a8094',
     'P':'#3a3442','p':'#1e1a22','Q':'#5a5466','B':'#2a2a30','b':'#141418','V':'#4a4a56','A':'#9ad8ff','a':'#4a98e0','I':'#ffffff'}
salvar('neji',build(),PAL,'#9ad8ff')
