import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# GARFIEL (ref.: anime — baixo e forte, cabelo LOIRO curto espetado, CICATRIZ grande na testa, olhos verdes de tigre, presas,
# camisa aberta sem mangas e calça larga, dois ESCUDOS de metal presos nos antebraços). Pose: agachado de brigador, os dois escudos
# erguidos como garras prontos pra atacar, rugindo. ~52px.
def build():
    t=Tela(76,60,ox=8,oy=8)
    perna(t,(19,32),(12,40),(10,49),(6,5),('J','j','L'),('B','b','V'),-1)
    perna(t,(27,32),(34,40),(36,49),(6,5),('J','j','L'),('B','b','V'),1)
    t.parte(poly([(15,15),(31,15),(32,34),(14,34)],'S','s','T'))
    t.parte(poly([(14,15),(20,15),(19,32),(14,32)],'W','w','Y')); t.parte(poly([(26,15),(32,15),(32,32),(27,32)],'W','w','Y'))
    braco(t,(16,18),(8,22),(6,14),4.4)
    t.parte(poly([(0,8),(10,6),(12,14),(4,18)],'G','g','A'))
    braco(t,(30,18),(38,20),(42,12),4.4)
    t.parte(poly([(36,6),(46,4),(48,12),(40,16)],'G','g','A'))
    t.parte(ret(20,11,26,15,'S','s'))
    rosto(t,23,7,6.2,6.6,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='K',larg=3)
    px(t,[(19,3),(20,2),(21,1),(22,1),(23,2),(24,2),(25,1)],'s')
    t.parte(ret(21,11,26,12,'K')); px(t,[(21,12),(25,12)],'Y')
    t.parte(poly([(16,5),(15,-1),(18,-4),(20,-8),(23,-4),(26,-8),(28,-3),(31,-2),(30,5),(27,1),(19,1)],'H','h','M'))
    return t
salvar('garfiel',build(),pal(E='#3aa84a',H='#ffe04a',h='#c89a10',M='#fff8b0',W='#f0ead8',w='#a8a090',Y='#ffffff',J='#5a5a3a',j='#34341e',L='#7a7a58',
     B='#3a2a1e',b='#1e140e',V='#5a4a3a',G='#8a8a96',g='#4a4a56',A='#c8ccd8'),'#ffe04a')
