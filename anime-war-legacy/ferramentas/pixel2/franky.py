from kit import *
# FRANKY (ref.: anime pós-timeskip — topete AZUL enorme, óculos escuros, nariz de metal, ANTEBRAÇOS GIGANTES de ciborgue com
# ESTRELAS azuis, camisa havaiana aberta, sunga, pernas finas, peito de metal). Pose: "SUPER!" — os dois antebraços gigantes
# juntos acima da cabeça formando a estrela. ~60px.
def build():
    t=Tela(72,76,ox=6,oy=18)
    t.parte(linha([(25,40),(22,48),(21,56)],[4,3.4],'S','s','T')); bota(t,21,54,7,3,-1,('B','b','V'))
    t.parte(linha([(32,40),(35,48),(36,56)],[4,3.4],'S','s','T')); bota(t,35,54,7,3,1,('B','b','V'))
    t.parte(poly([(23,36),(34,36),(35,42),(22,42)],'U','u','A'))
    t.parte(poly([(17,18),(40,18),(37,37),(20,37)],'L','l','X')); px(t,[(28,20),(28,24),(28,28),(28,32)],'l')
    t.parte(poly([(16,18),(23,18),(22,37),(19,37)],'R','r','P')); t.parte(poly([(34,18),(41,18),(38,37),(35,37)],'R','r','P'))
    px(t,[(18,22),(20,28),(37,24),(39,30)],'Y')
    for s in (-1,1):
        t.parte(linha([(28.5+s*10,20),(28.5+s*13,10),(28.5+s*8,2)],3.6,'S','s','T'))
    for s in (-1,1):
        x=28.5+s*7
        t.parte(poly([(x-s*1,-12),(x+s*9,-8),(x+s*8,6),(x-s*1,6)],'L','l','X'))
        t.parte(el(x+s*4,-3,3.4,3.6,'A','a'))
        px(t,[(int(x+s*4),-5),(int(x+s*4)-1,-3),(int(x+s*4)+1,-3),(int(x+s*4),-1)],'Y')
    for k in range(4): px(t,[(28,-10+k*4),(29,-10+k*4)],'l')
    t.parte(ret(25,13,32,18,'S','s'))
    rosto(t,28.5,8,6.6,7,olhos=(-2.5,3),oy=0,olho='K',boca=False)
    t.parte(ret(22,7,35,9,'K'),contorno=False); px(t,[(24,7),(31,7)],'A')
    t.parte(ret(27,10,30,12,'L','l')); px(t,[(26,14),(27,14),(28,14),(29,14),(30,14),(31,14)],'m')
    t.parte(poly([(20,6),(20,0),(24,-4),(36,-6),(40,-4),(37,0),(36,6),(33,2),(25,2)],'H','h','M'))
    return t
PAL={'K':'#0a0a10','S':'#f2c09a','s':'#c08a64','T':'#ffdcb8','Y':'#ffffff','m':'#7a2a2a','h':'#1a5ab0','H':'#3a9aff','M':'#9ad0ff',
     'L':'#a8b0c0','l':'#5a6274','X':'#e0e6f0','A':'#2a6ad8','a':'#163a8a','R':'#ff5a8a','r':'#b02a5a','P':'#ffa0c0',
     'U':'#1a3a8a','u':'#0a1a4a','B':'#2a2a30','b':'#121216','V':'#44444e'}
salvar('franky',build(),PAL,'#4ab4ff')
