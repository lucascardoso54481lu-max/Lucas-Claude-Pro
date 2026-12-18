from lib2 import *
# TUSK ★ (ref.: anime/manhwa — o xamã em pleno feitiço: manto negro com recortes, rosto vermelho com presas, colar de contas,
# cajado erguido e um GRANDE orbe/círculo de magia roxa; névoa e raios roxos). Pose diferente da base: os dois braços erguem o
# cajado acima da cabeça e um orbe enorme de magia gira sobre ele; manto aberto pelo vento. Silhueta alta.
def build():
    t=Tela(84,100,ox=4,oy=4)
    # orbe de magia grande acima
    t.parte(el(40,12,13,12,'F','f','O'))
    t.parte(el(40,12,8,7.5,'O','F'),contorno=False); t.parte(el(40,12,3.5,3.4,'Y'),contorno=False)
    for (x,y) in ((24,4),(56,4),(22,20),(58,20),(40,-4)): t.parte(el(x,y,1.6,1.6,'O','F'))
    # manto em sino aberto, barra recortada
    t.parte(poly([(28,34),(52,34),(62,60),(68,90),(60,86),(54,92),(47,86),(40,93),(33,86),(26,92),(20,86),(12,90),(18,60)],'C','c','D'))
    for pts in [[(32,50),(28,70),(24,88)],[(48,50),(52,70),(56,88)],[(40,56),(40,90)]]: t.parte(linha(pts,1,'c'),contorno=False)
    # colar
    for (x,y) in ((29,48),(32,51),(36,53),(40,54),(44,53),(48,51),(51,48)): t.parte(el(x,y,1.9,1.9,'W','w'))
    # braços erguidos (mangas largas) até o cajado
    t.parte(linha([(26,40),(18,32),(20,24)],[9,7],'C','c','D')); t.parte(linha([(54,40),(62,32),(60,24)],[9,7],'C','c','D'))
    t.parte(el(20,23,3.4,3.2,'S','s','T')); t.parte(el(60,23,3.4,3.2,'S','s','T'))
    # cajado na horizontal sobre as mãos
    t.parte(linha([(10,24),(70,24)],2.6,'N','n')); t.parte(linha([(70,24),(74,20),(76,24)],2.2,'N','n'))
    # rosto vermelho no capuz, presas, olhos acesos
    t.parte(el(40,40,8.4,7.6,'S','s','T'))
    px(t,[(35,38),(36,38),(37,38),(43,38),(44,38),(45,38)],'K'); px(t,[(36,39),(37,39),(43,39),(44,39)],'E')
    px(t,[(40,36),(40,37),(39,35),(41,35)],'k')
    t.parte(poly([(34,41),(37,45),(37,48),(35,47)],'W','w')); t.parte(poly([(46,41),(43,45),(43,48),(45,47)],'W','w'))
    px(t,[(38,44),(39,44),(40,44),(41,44),(42,44)],'k')
    # capuz pontudo com recortes
    t.parte(poly([(28,46),(26,34),(30,27),(38,22),(46,23),(54,28),(56,38),(54,48),(50,40),(48,34),(41,32),(34,34),(31,40)],'C','c','D'))
    px(t,[(35,33),(36,33),(37,33),(38,33),(39,33),(40,33),(41,33),(42,33),(43,33),(44,33),(45,33)],'c')
    return t
PAL={'K':'#0a0608','S':'#c8342e','s':'#7e1a18','T':'#ee6a5a','k':'#4a0a0c','E':'#c8a0ff','W':'#ece8dc','w':'#9a9482',
     'C':'#1e1a2a','c':'#0c0a14','D':'#3a3450','N':'#4a3424','n':'#241810','F':'#a24dff','f':'#5c1fc4','O':'#e0b8ff','Y':'#ffffff'}
salvar('tusk_evo',build(),PAL,'#a24dff')
