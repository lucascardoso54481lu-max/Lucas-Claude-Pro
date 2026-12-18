import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# ESTAROSSA ★ (ref.: o despertar como o ARCANJO MAEL — cabelo PRATEADO-claro, quatro ASAS brancas grandes, roupa clara dourada,
# a marca do SOL nas costas e um halo, a Graça "Sunshine" dourada). Pose: flutuando de braços abertos com uma esfera solar na mão,
# asas abertas. ~66px.
def build():
    t=Tela(104,74,ox=10,oy=10)
    for s in (-1,1):
        for k in (0,1): t.parte(poly([(36+s*6,20+k*8),(36+s*(28-k*4),4+k*16),(36+s*(34-k*6),14+k*16),(36+s*(22-k*4),26+k*10)],'W','w','Y'))
    t.parte(el(36,-6,8,2,'G','g'),contorno=False)
    perna(t,(32,42),(28,52),(28,62),(5.4,4.6),('W','w','Y'),('G','g','O'),-1)
    perna(t,(40,42),(44,52),(44,62),(5.4,4.6),('W','w','Y'),('G','g','O'),1)
    t.parte(poly([(27,16),(45,16),(46,44),(26,44)],'W','w','Y'))
    t.parte(linha([(36,17),(36,42)],1,'G'),contorno=False); t.parte(ret(26,38,46,41,'G','g'))
    braco(t,(28,19),(18,24),(10,22),4,('W','w','Y'))
    braco(t,(44,19),(54,24),(62,20),4,('W','w','Y'))
    t.parte(el(68,18,5,5,'O','G'),contorno=False); t.parte(el(68,18,2.6,2.6,'Y'),contorno=False)
    t.parte(ret(33,12,39,16,'S','s'))
    rosto(t,36,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='G',boca=False,sobr='l')
    t.parte(poly([(29,10),(26,4),(28,-2),(32,-5),(39,-6),(45,-3),(47,2),(45,9),(43,4),(39,2),(36,7),(33,3),(31,6)],'L','l','Z'))
    return t
salvar('estarossa_evo',build(),pal(L='#e0e4ee',l='#9aa0b4',Z='#ffffff',W='#f4f4f8',w='#a8a8b8',Y='#fffbe0',G='#ffc02a',g='#b07a0a',O='#fff08a'),'#ffd23a')
