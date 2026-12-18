import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# VEGETTO ★ (ref.: Super — VEGETTO BLUE: cabelo AZUL-ciano espetado com a mecha, olhos azuis, mesma roupa (gi azul, camiseta laranja,
# luvas brancas, Potaras), a ESPADA DE ENERGIA azul saindo da mão). Pose: investida cortando com a lâmina de luz pra frente, o outro braço
# atrás, aura azul. ~62px.
def build():
    t=Tela(96,72,ox=8,oy=14)
    t.parte(el(26,26,22,32,'C'),contorno=False)
    perna(t,(22,36),(14,44),(10,54),(6,5),('U','u','J'),('W','w','Y'),-1)
    perna(t,(29,36),(36,44),(40,54),(6,5),('U','u','J'),('W','w','Y'),1)
    t.parte(poly([(17,16),(34,16),(34,37),(18,37)],'O','o','Q'))
    t.parte(poly([(17,16),(24,16),(25,37),(18,37)],'U','u','J')); t.parte(poly([(28,16),(34,16),(34,37),(27,37)],'U','u','J'))
    t.parte(ret(18,32,34,35,'G','g'))
    braco(t,(18,19),(10,22),(4,26),4.2,('O','o','Q'),2.6,('W','w','Y'))
    braco(t,(33,19),(42,20),(48,18),4.2,('O','o','Q'),2.6,('W','w','Y'))
    lamina(t,(50,18),(86,10),2.6,('B','b','A'),5)
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='b',boca=False,sobr='h')
    for x in (19,33): t.parte(el(x,11,1.4,1.4,'G','g'))
    t.parte(poly([(19,9),(17,3),(14,-3),(15,-9),(19,-7),(19,-14),(24,-10),(27,-18),(30,-11),(35,-14),(35,-7),(39,-4),(36,2),(34,9),(32,4),(28,3),(26,6),(24,3),(20,4)],'H','h','M'))
    t.parte(linha([(25,2),(24,6),(25,9)],1.4,'H','h'))
    return t
salvar('vegetto_evo',build(),pal(E='#1a1a2a',H='#3ad8f0',h='#1a7ab0',M='#b0f8ff',U='#2a3a8a',u='#161e5a',J='#4a5ab8',O='#ff8a1f',o='#c75e0a',Q='#ffb060',
     W='#f4f4f8',w='#a8a8b8',Y='#ffffff',G='#ffd23a',g='#a08010',C='#c8f4ff',B='#5ad8ff',b='#1a8ad8',A='#ffffff'),'#5ad8ff')
