import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# ROSWAAL ★ (ref.: luta séria no Santuário — sem maquiagem de palhaço, cabelo índigo longo solto, olhos heterocromáticos brilhando, a
# roupa de mago, e acima da mão um gigantesco feitiço AL GOA: sol de fogo, com os outros elementos girando). Pose: braço erguido sustentando
# a bola de fogo enorme, flutuando. ~68px.
def build():
    t=Tela(90,80,ox=10,oy=20)
    t.parte(el(44,-6,12,12,'F'),contorno=False); t.parte(el(44,-6,7,7,'G'),contorno=False)
    t.parte(poly([(16,8),(19,0),(26,-3),(33,0),(36,8),(38,34),(32,30),(20,30),(14,34)],'H','h','M'))
    perna(t,(22,38),(18,48),(16,58),(5,4.4),('R','r','Q'),('Y','y','G'),-1)
    perna(t,(29,38),(35,46),(38,52),(5,4.4),('R','r','Q'),('Y','y','G'),1)
    t.parte(poly([(17,16),(34,16),(38,42),(14,42)],'R','r','Q'))
    t.parte(linha([(17,17),(14,42)],1,'Y'),contorno=False); t.parte(linha([(34,17),(38,42)],1,'Y'),contorno=False)
    braco(t,(18,19),(10,24),(6,30),3.8,('R','r','Q'))
    braco(t,(33,19),(38,10),(40,2),3.8,('R','r','Q'))
    for (x,y,c) in ((60,10,'A'),(62,24,'V'),(4,10,'O')): t.parte(el(x,y,2.6,2.6,c,'K'))
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='A',boca=False,sobr='h')
    px(t,[(23,9),(24,9)],'O')
    t.parte(poly([(19,7),(19,1),(23,-2),(30,-2),(33,1),(33,7),(30,3),(22,3)],'H','h','M'))
    return t
salvar('roswaal_evo',build(),pal(H='#2a2a7a',h='#14144a',M='#4a4ab0',R='#3a4aa8',r='#1e2a6a',Q='#6a7ad8',Y='#ffd23a',y='#a08010',G='#fff08a',
     F='#ff6a2a',A='#3ab0ff',V='#6ad890',O='#e8b040'),'#ff8a3a')
