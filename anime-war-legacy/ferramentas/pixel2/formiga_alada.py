from kit import *
# FORMIGA ALADA (ref.: Ilha de Jeju — as formigas voadoras: corpo fino preto-azulado, 2 pares de asas transparentes azuladas,
# abdômen pontudo como ferrão, olhos compostos azuis, mandíbulas). Pose: voando de lado em mergulho, ferrão para trás/baixo.
def build():
    t=Tela(60,44,ox=2,oy=2)
    for (a,b,c,d) in (((24,16),(8,0),(4,4),(20,18)),((28,16),(24,-2),(18,0),(26,18)),((24,20),(6,22),(6,26),(22,22))):
        t.parte(poly([a,b,c,d],'A','a')); t.parte(linha([a,b],1,'a'),contorno=False)
    t.parte(poly([(14,24),(24,20),(26,26),(18,32),(8,36),(10,30)],'X','x','Z')); px(t,[(14,28),(18,27),(12,32)],'x')
    t.parte(poly([(8,36),(10,32),(3,40)],'W','w'))
    t.parte(el(31,20,6,4,'X','x','Z'))
    for (a,b) in (((28,24),(26,32)),((32,24),(34,32)),((35,22),(40,28))): t.parte(linha([a,b],1.6,'X','x'))
    t.parte(el(42,15,6,5,'X','x','Z'))
    px(t,[(43,13),(44,13),(45,14),(44,14)],'O'); px(t,[(43,13)],'I')
    t.parte(linha([(46,18),(50,20),(48,22)],1.6,'X','x')); px(t,[(49,21)],'W')
    for pts in [[(40,10),(38,4),(32,2)],[(44,10),(47,4),(52,3)]]: t.parte(linha(pts,1.2,'X'))
    return t
PAL={'K':'#060610','X':'#20223a','x':'#0e0f1e','Z':'#44507a','A':'#c8e8ff','a':'#6aa0d8','O':'#4ab4ff','I':'#e0f4ff','W':'#c8ccd8','w':'#7a8094'}
salvar('formiga_alada',build(),PAL)
