import sys
from lib import *
# KURAPIKA — cabelo loiro em chanel liso com franja, olhos que viram escarlate, brinco vermelho; túnica tribal Kurta azul com
# bordas e símbolo dourado, tabardo comprido. Pose: mão direita erguida com as correntes de nen (Chain Jail) penduradas nos dedos.
# Silhueta: túnica longa até a canela, chibi mais sério. Desenho próprio.
evo=len(sys.argv)>1
def build():
    t=Tela(50,46,oy=4)
    t.parte({**ret(16,36,20,40,'B','b'),**ret(24,36,28,40,'B','b')})
    t.parte({**ret(14,40,21,42,'X','x'),**ret(23,40,30,42,'X','x')})
    tr=poly([(14,18),(30,18),(32,37),(12,37)],'W','w','L')
    tr.update(poly([(18,18),(26,18),(27,37),(17,37)],'A','a','Z'))
    tr.update(ret(18,22,26,23,'Y','y')); tr.update(ret(17,34,27,35,'Y','y'))
    tira(tr,[(22,26),(21,27),(22,27),(23,27),(22,28),(22,29)],'Y')
    t.parte(tr)
    t.parte(linha([(14,20),(11,26),(13,30)],3.4,'W','w')); t.parte(el(13,30.5,2,1.8,'S','s'))
    t.parte(linha([(30,20),(35,19),(37,14)],3.4,'W','w')); t.parte(el(37,13,2,1.8,'S','s'))
    for i,(x2,y2) in enumerate([(36,30),(41,28),(46,24)]):
        n=8
        for k in range(1,n+1):
            px=round(37+(x2-37)*k/n); py=round(13+(y2-13)*k/n)
            t.parte({(px,py):'C' if k%2 else 'c'},contorno=False)
        t.parte(el(x2,y2+1,1.4,1.4,'GOE'[i]))
    cab=el(22,10,8,7,'S','s'); cab.update(ret(15,10,29,16,'S','s'))
    cab.update(massa([el(22,7,9,5,'H'),poly([(13,7),(12,17),(16,17),(16,10)],'H'),poly([(31,7),(32,17),(28,17),(28,10)],'H'),
                      ret(15,8,29,10,'H')],'H','h','M'))
    tira(cab,[(18,12),(19,12),(25,12),(26,12)],'K')
    olhos(cab,[(18,13),(25,13)],'E' if not evo else 'R','W',2,2)
    tira(cab,[(21,16),(22,16)],'s'); cab[(29,15)]='R'
    t.parte(cab)
    return t
PAL={'K':'#120e14',**SK,'H':'#f0d060','h':'#b08a28','M':'#fff2a0','W':'#f4f2ec','w':'#bcb8ac','L':'#ffffff','A':'#2a58b0','a':'#183672',
     'Z':'#4a80e0','Y':'#e8b830','y':'#9a7010','B':'#3a3048','b':'#221c2c','X':'#4a3a2a','x':'#281c12','E':'#8a5a2a','R':'#e8203a',
     'C':'#c8ccd8','c':'#7a8090','M2':'#fff','G':'#e8e8f0','O':'#e8b830','E2':'#fff'}
PAL.pop('M2');PAL.pop('E2')
salvar('kurapika',build(),PAL)
