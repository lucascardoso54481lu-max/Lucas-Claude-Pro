from lib2 import *
# BERU ★ (ref.: manhwa — o Beru evoluído: exoesqueleto mais forte, asas maiores abertas, olhos e veios roxos acesos, garras longas).
# Pose diferente da base: VOANDO em mergulho — corpo inclinado pra frente, as 4 asas grandes abertas para cima, garras das duas
# mãos esticadas à frente para o golpe, pernas recolhidas atrás. Silhueta larga pelas asas.
def build():
    t=Tela(96,84,ox=4,oy=4)
    # asas grandes abertas para cima/trás (2 pares), membrana roxa translúcida com nervuras
    for (a,b,c,d) in (((40,30),(12,0),(4,6),(30,34)),((44,30),(36,-2),(30,2),(38,34)),((40,36),(6,26),(4,34),(30,42)),((44,36),(26,52),(20,54),(34,42))):
        t.parte(poly([a,b,c,d],'A','a')); t.parte(linha([a,((a[0]+b[0])/2,(a[1]+b[1])/2+1),b],1,'a'),contorno=False)
    # pernas recolhidas atrás
    t.parte(linha([(46,50),(36,58),(28,60)],[4,3],'X','x','Z')); t.parte(linha([(50,52),(44,64),(34,68)],[4,3],'X','x','Z'))
    # abdômen e tórax inclinados pra frente
    t.parte(poly([(40,42),(52,40),(54,52),(44,56)],'X','x','Z'))
    t.parte(poly([(42,24),(60,20),(66,32),(56,42),(44,42)],'X','x','Z'))
    for (x,y) in ((50,28),(52,32),(54,36)): px(t,[(x,y),(x+1,y),(x+4,y-1),(x+5,y-1)],'x')
    t.parte(linha([(52,24),(56,38)],1,'V'),contorno=False)
    # braços estendidos à frente com garras longas
    t.parte(linha([(58,24),(70,22),(80,18)],[5,4],'X','x','Z')); t.parte(linha([(60,34),(72,34),(82,32)],[5,4],'X','x','Z'))
    for (x,y) in ((80,18),(82,32)):
        for dy in (-3,0,3): t.parte(linha([(x,y),(x+8,y+dy-1)],1.6,'W','w'))
    # cabeça de formiga à frente: olhos em fenda acesos, mandíbulas, antenas para trás
    t.parte(poly([(60,12),(64,6),(68,9),(72,6),(76,10),(76,18),(70,24),(64,22),(60,18)],'X','x','Z'))
    px(t,[(64,13),(65,13),(66,14),(67,14)],'O'); px(t,[(71,13),(72,13),(70,14),(73,13)],'O'); px(t,[(64,12),(72,12)],'I')
    t.parte(linha([(66,22),(68,27),(72,27)],2,'X','x','Z')); t.parte(linha([(72,22),(76,25),(78,22)],2,'X','x','Z'))
    for pts in [[(64,7),(58,0),(50,-2)],[(70,7),(70,0),(62,-4)]]: t.parte(linha(pts,1.4,'X'))
    return t
PAL={'K':'#0a0612','X':'#2b2140','x':'#150f24','Z':'#5a4688','A':'#b88cff','a':'#6a3ad0','O':'#d89cff','I':'#ffffff',
     'V':'#c27bff','W':'#e2dcf2','w':'#8b84a2'}
salvar('beru_evo',build(),PAL,'#c27bff',ret=[50,0,30])
