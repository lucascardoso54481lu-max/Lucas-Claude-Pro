import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# ROSWAAL (ref.: anime — mago alto e esguio de cabelo AZUL-índigo longo, maquiagem de PALHAÇO (rosto branco, estrela, lábios), olhos
# de cores diferentes (amarelo e azul), roupa extravagante de bobo da corte azul com detalhes dourados, babados). Pose: flutuando torto
# e teatral com um dedo erguido, quatro ORBES elementais (fogo, água, vento, terra) girando. ~62px.
def build():
    t=Tela(84,70,ox=10,oy=8)
    t.parte(poly([(16,8),(19,0),(26,-3),(33,0),(36,8),(38,30),(32,26),(20,26),(14,30)],'H','h','M'))
    perna(t,(22,38),(18,48),(16,58),(5,4.4),('R','r','Q'),('Y','y','G'),-1)
    perna(t,(29,38),(35,46),(38,52),(5,4.4),('R','r','Q'),('Y','y','G'),1)
    t.parte(poly([(17,16),(34,16),(38,42),(14,42)],'R','r','Q'))
    t.parte(linha([(17,17),(14,42)],1,'Y'),contorno=False); t.parte(linha([(34,17),(38,42)],1,'Y'),contorno=False)
    t.parte(poly([(20,14),(31,14),(30,19),(21,19)],'W','w'))
    braco(t,(18,19),(10,24),(4,22),3.8,('R','r','Q'))
    braco(t,(33,19),(38,12),(40,4),3.8,('R','r','Q'))
    px(t,[(40,1),(40,0)],'W')
    for (x,y,c) in ((48,2,'F'),(54,12,'A'),(48,22,'V'),(56,26,'O')): t.parte(el(x,y,2.6,2.6,c,'K'))
    t.parte(ret(23,12,29,16,'W','w'))
    t.parte(el(26,8,6.2,6.8,'W','w','Z'))
    px(t,[(23,8),(24,8)],'O'); px(t,[(28,8),(29,8)],'A'); px(t,[(22,6),(23,6),(24,6),(28,6),(29,6),(30,6)],'K')
    px(t,[(22,11),(30,11),(21,10)],'A'); px(t,[(25,12),(26,12),(27,12)],'F')
    t.parte(poly([(19,7),(19,1),(23,-2),(30,-2),(33,1),(33,7),(30,3),(22,3)],'H','h','M'))
    return t
salvar('roswaal',build(),pal(H='#2a2a7a',h='#14144a',M='#4a4ab0',R='#3a4aa8',r='#1e2a6a',Q='#6a7ad8',Y='#ffd23a',y='#a08010',G='#fff08a',
     W='#f4f4f8',w='#b8b8c8',Z='#ffffff',F='#ff6a2a',A='#3ab0ff',V='#6ad890',O='#e8b040'),'#8a8aff')
