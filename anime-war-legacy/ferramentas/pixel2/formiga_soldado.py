from kit import *
# FORMIGA SOLDADO (ref.: arco da Ilha de Jeju — formigas gigantes humanoides, exoesqueleto preto-azulado brilhante, cabeça grande
# com mandíbulas serrilhadas, olhos compostos azuis, 4 braços com garras, andam curvadas). Pose: avançando curvada, braços abertos.
def build():
    t=Tela(56,52,ox=3,oy=4)
    for l,dx in ((-1,0),(1,2)):
        x=24+l*4
        t.parte(linha([(x,30),(x+l*8,38),(x+l*6,46)],[3.4,3],'X','x','Z'))
    t.parte(el(22,34,7,5,'X','x','Z')); px(t,[(18,33),(22,34),(26,33)],'x')
    t.parte(poly([(20,18),(32,16),(34,28),(24,32),(18,28)],'X','x','Z')); px(t,[(25,20),(26,24),(27,28)],'x')
    for (a,b,c) in (((22,20),(12,18),(8,26)),((24,24),(14,28),(10,34)),((30,19),(40,20),(44,14)),((31,24),(41,28),(46,26))):
        t.parte(linha([a,b,c],[3,2.6],'X','x','Z')); t.parte(poly([(c[0]-1,c[1]-1),(c[0]+2,c[1]-3),(c[0]+1,c[1]+1)],'W','w'))
    t.parte(el(36,12,8,7,'X','x','Z'))
    px(t,[(37,9),(38,9),(39,10),(40,10),(38,10),(39,11)],'O'); px(t,[(37,9)],'I')
    t.parte(linha([(40,16),(46,18),(44,22)],2,'X','x','Z')); t.parte(linha([(36,18),(40,22),(37,24)],2,'X','x','Z'))
    px(t,[(45,19),(42,22)],'W')
    for pts in [[(34,6),(30,0),(24,-2)],[(39,6),(42,0),(48,-1)]]: t.parte(linha(pts,1.2,'X'))
    return t
PAL={'K':'#060610','X':'#20223a','x':'#0e0f1e','Z':'#44507a','O':'#4ab4ff','I':'#e0f4ff','W':'#c8ccd8','w':'#7a8094'}
salvar('formiga_soldado',build(),PAL)
