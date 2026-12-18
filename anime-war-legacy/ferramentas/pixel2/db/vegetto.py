import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# VEGETTO (ref.: Majin Boo — cabelo PRETO espetado pra cima como o do Vegeta mas com UMA mecha caindo na testa, brincos POTARA
# amarelos, gi AZUL escuro sem mangas sobre camiseta LARANJA, faixa amarela, luvas e botas BRANCAS). Pose: confiante e debochado,
# uma mão estendida chamando o inimigo com o dedo, a outra no quadril. ~60px.
def build():
    t=Tela(76,70,ox=6,oy=14)
    perna(t,(22,36),(17,45),(14,54),(6,5),('U','u','J'),('W','w','Y'),-1)
    perna(t,(29,36),(34,45),(37,54),(6,5),('U','u','J'),('W','w','Y'),1)
    t.parte(poly([(17,16),(34,16),(34,37),(18,37)],'O','o','Q'))
    t.parte(poly([(17,16),(24,16),(25,37),(18,37)],'U','u','J')); t.parte(poly([(28,16),(34,16),(34,37),(27,37)],'U','u','J'))
    t.parte(ret(18,32,34,35,'G','g'))
    braco(t,(18,19),(14,27),(19,31),4.2,('O','o','Q'),2.6,('W','w','Y'))
    braco(t,(33,19),(42,18),(49,14),4.2,('O','o','Q'),2.6,('W','w','Y'))
    px(t,[(51,12),(52,11)],'W')
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='h')
    px(t,[(26,13),(27,13),(28,12)],'m')
    for x in (19,33): t.parte(el(x,11,1.4,1.4,'G','g'))
    t.parte(poly([(19,9),(17,3),(14,-3),(15,-9),(19,-7),(19,-14),(24,-10),(27,-18),(30,-11),(35,-14),(35,-7),(39,-4),(36,2),(34,9),(32,4),(28,3),(26,6),(24,3),(20,4)],'H','h','M'))
    t.parte(linha([(25,2),(24,6),(25,9)],1.4,'H','h'))
    return t
salvar('vegetto',build(),pal(E='#1a1a2a',H='#16141e',h='#000000',M='#3a3448',U='#2a3a8a',u='#161e5a',J='#4a5ab8',O='#ff8a1f',o='#c75e0a',Q='#ffb060',
     W='#f4f4f8',w='#a8a8b8',Y='#ffffff',G='#ffd23a',g='#a08010'),'#ffd23a')
