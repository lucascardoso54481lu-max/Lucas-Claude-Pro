import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# GON ★ (ref.: transformação ADULTA contra Pitou — homem alto e musculoso com cabelo PRETO enorme e espetado descendo até as pernas, olhos
# vazios de fúria, roupa verde rasgada só no quadril, aura escura e dourada). Pose: punho erguido carregando o JAJANKEN final, curvado
# pra frente, a cabeleira formando uma silhueta enorme. ~72px.
def build():
    t=Tela(96,86,ox=8,oy=10)
    t.parte(poly([(26,10),(16,8),(10,20),(6,40),(8,62),(14,70),(18,54),(22,40),(46,40),(50,54),(54,70),(60,62),(62,40),(58,20),(52,8),(42,10)],'H','h','M'))
    perna(t,(28,46),(22,58),(20,70),(8,7),('S','s','T'),('S','s','T'),-1,9,4)
    perna(t,(40,46),(46,58),(48,70),(8,7),('S','s','T'),('S','s','T'),1,9,4)
    t.parte(poly([(22,18),(46,18),(44,46),(24,46)],'S','s','T'))
    px(t,[(29,24),(30,25),(39,24),(38,25),(33,30),(35,30),(33,35),(35,35)],'s')
    t.parte(poly([(23,40),(45,40),(46,48),(22,48)],'G','g','V'))
    braco(t,(24,22),(18,32),(22,40),6,('S','s','T'),3.4)
    braco(t,(44,21),(54,14),(58,4),6,('S','s','T'),3.6)
    t.parte(el(59,0,7,7,'L'),contorno=False); t.parte(el(58,2,3.8,3.6,'S','s','T'))
    t.parte(ret(30,14,38,18,'S','s'))
    rosto(t,34,9,6.6,7,olhos=(-3,3),oy=0,olho='K',boca=False,sobr='K',brilho=False)
    t.parte(poly([(26,8),(24,-2),(28,-6),(30,-14),(34,-8),(38,-16),(40,-6),(44,-4),(42,8),(40,3),(34,2),(28,4)],'H','h','M'))
    return t
salvar('gon_evo',build(),pal(H='#16141e',h='#000000',M='#3a3448',G='#2a8a3a',g='#165a22',V='#4ab85a',L='#ffe080'),'#ffe04a')
