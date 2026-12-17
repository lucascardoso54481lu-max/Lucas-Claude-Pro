import sys
from lib import *
# GON — cabelo preto espetado pra cima em pontas (verde-escuro nas pontas), olhos castanho-âmbar grandes, jaqueta verde de gola alta
# com detalhes laranja, short verde, botas; vara de pescar nas costas. Pose: punho fechado carregando o Jajanken (brilho amarelo).
# ASCENDIDO: Gon adulto — cabelo preto longuíssimo até os pés, corpo alto e musculoso, aura escura-roxa, punho gigante de nen.
# Monta do zero em ambas: base chibi de frente; adulto em pé mais alto, cabelo envolve o corpo.
evo=len(sys.argv)>1
def base():
    t=Tela(50,46,oy=3)
    t.parte(linha([(10,4),(16,40)],1.4,'B','b'))  # vara de pescar nas costas
    t.parte({**poly([(16,31),(21,31),(20,37),(15,37)],'G','g','V'),**poly([(23,31),(28,31),(29,37),(24,37)],'G','g','V')})
    t.parte({**ret(15,37,20,38,'S','s'),**ret(24,37,29,38,'S','s')})
    t.parte({**ret(13,39,21,42,'O','o'),**ret(23,39,31,42,'O','o')})
    tr=poly([(14,18),(30,18),(31,32),(13,32)],'G','g','V')
    tr.update(ret(21,19,23,31,'g')); tr.update(ret(13,29,31,30,'O','o'))
    t.parte(tr)
    t.parte({**poly([(15,15),(21,18),(21,21),(15,20)],'G','g','V'),**poly([(29,15),(23,18),(23,21),(29,20)],'G','g','V')})
    t.parte(linha([(14,20),(11,26),(13,30)],3.6,'G','g','V')); t.parte(el(13,30.5,2,1.8,'S','s'))
    t.parte(linha([(30,20),(35,23),(37,19)],3.6,'G','g','V'))
    t.parte(el(38,17,3.2,3,'S','s'))
    for x,y in [(41,13),(43,16),(41,20),(37,12),(44,10)]: t.parte({(x,y):'Y',(x+1,y):'L'},contorno=False)
    cab=el(22,10,8,7,'S','s'); cab.update(ret(15,10,29,16,'S','s'))
    cab.update(massa([el(22,6,9,4,'H'),poly([(13,8),(10,-2),(17,4)],'H'),poly([(17,4),(16,-4),(21,3)],'H'),poly([(21,3),(23,-5),(25,3)],'H'),
                      poly([(25,3),(29,-4),(28,4)],'H'),poly([(28,4),(35,-1),(31,8)],'H'),poly([(13,8),(17,7),(15,12)],'H'),poly([(31,8),(27,7),(29,12)],'H')],'H','h','I'))
    tira(cab,[(11,-1),(16,-3),(23,-4),(29,-3),(34,0)],'N')
    tira(cab,[(17,10),(18,10),(19,10),(25,10),(26,10),(27,10)],'K')
    olhos(cab,[(18,11),(25,11)],'E','W',2,3)
    tira(cab,[(21,16),(22,16),(23,16)],'s')
    t.parte(cab)
    return t
def adulto():
    t=Tela(60,62,oy=1)
    # aura
    t.parte(massa([el(28,34,22,28,'A')],'A','a'),contorno=False)
    # cabelo longuíssimo (atrás)
    t.parte(massa([poly([(14,8),(42,8),(48,52),(40,58),(30,46),(20,58),(10,52)],'H')],'H','h','I'))
    t.parte({**poly([(21,38),(27,38),(26,52),(20,52)],'G','g','V'),**poly([(29,38),(35,38),(36,52),(30,52)],'G','g','V')})
    t.parte({**ret(18,52,26,55,'O','o'),**ret(30,52,38,55,'O','o')})
    tr=poly([(18,22),(38,22),(36,38),(20,38)],'S','s','L')
    tira(tr,[(28,25),(28,26),(28,27),(28,28),(24,30),(32,30),(24,34),(32,34)],'s')
    tr.update(ret(19,35,37,37,'G','g'))
    t.parte(tr)
    t.parte(linha([(19,23),(14,30),(16,37)],5,'S','s','L')); t.parte(el(16,38,2.6,2.4,'S','s'))
    t.parte(linha([(37,23),(44,24),(48,18)],5,'S','s','L'))
    t.parte(el(50,15,5,4.6,'Y','y','L'))
    for x,y in [(56,8),(57,15),(55,21),(49,7)]: t.parte({(x,y):'L',(x+1,y):'Y'},contorno=False)
    cab=el(28,13,7,7,'S','s'); cab.update(ret(22,13,34,19,'S','s'))
    cab.update(massa([poly([(19,13),(22,3),(28,0),(35,3),(37,13),(33,8),(23,8)],'H')],'H','h','I'))
    tira(cab,[(23,12),(24,12),(25,12),(31,12),(32,12),(33,12)],'K')
    olhos(cab,[(23,13),(31,13)],'K','E',2,2)
    tira(cab,[(26,18),(27,18),(28,18),(29,18),(30,18)],'s')
    t.parte(cab)
    return t
PAL={'K':'#120c10',**SK,'L':'#ffe0c8','H':'#1a1a22','h':'#0a0a10','I':'#3a3a4a','N':'#1d5a2a','G':'#2f9a3e','g':'#1c6628','V':'#58c45e',
     'O':'#e08a2a','o':'#9a5414','B':'#8a6a3a','b':'#5a4020','E':'#b06a18','W':'#ffffff','Y':'#ffe23a','y':'#c49a10','A':'#3a1a4a','a':'#24102e'}
salvar('gon_evo' if evo else 'gon',adulto() if evo else base(),PAL)
