import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# ROM (ref.: anime — velho GIGANTE (raça de gigantes) CARECA com BARBA branca grande, sobrancelhas grossas, colete e roupas simples de
# taverneiro, a enorme CLAVA de madeira com cravos). Pose: clava erguida no ombro pronto pra esmagar, a outra mão aberta pra frente. ~70px.
def build():
    t=Tela(90,84,ox=8,oy=14)
    perna(t,(26,46),(19,56),(16,66),(10,9),('J','j','L'),('B','b','V'),-1,11,5)
    perna(t,(40,46),(47,56),(50,66),(10,9),('J','j','L'),('B','b','V'),1,11,5)
    t.parte(poly([(16,16),(50,16),(48,48),(18,48)],'W','w','Y'))
    t.parte(poly([(16,16),(26,16),(25,46),(18,46)],'N','n','O')); t.parte(poly([(40,16),(50,16),(48,46),(41,46)],'N','n','O'))
    braco(t,(18,22),(8,32),(6,40),7,('S','s','T'),4)
    braco(t,(48,22),(56,14),(54,4),7,('S','s','T'),4)
    t.parte(poly([(48,8),(70,-16),(78,-10),(56,12)],'N','n','O'))
    for k in range(4): px(t,[(58+k*4,-2-k*4),(61+k*4,1-k*4)],'G')
    t.parte(ret(29,12,37,16,'S','s'))
    rosto(t,33,6,7.4,7.6,olhos=(-3,3),oy=0,olho='E',boca=False,sobr=None)
    t.parte(poly([(26,3),(31,2),(32,4),(27,5)],'M','m')); t.parte(poly([(35,2),(40,3),(39,5),(34,4)],'M','m'))
    t.parte(poly([(26,10),(40,10),(40,18),(36,28),(30,28),(26,18)],'M','m','Z'))
    return t
salvar('rom',build(),pal(E='#3a2a1a',M='#f0f0f4',m='#a8a8b8',Z='#ffffff',W='#e8dcc0',w='#a89c80',Y='#fff4dc',N='#7a4a20',n='#4a2a0a',O='#a87040',
     J='#5a4a3a',j='#342a20',L='#7a6a58',B='#3a2a1e',b='#1e140e',V='#5a4a3a',G='#c8ccd8'),'#ffb04a')
