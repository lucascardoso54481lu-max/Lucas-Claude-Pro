from lib2 import *
# HAWK — porco de verdade (não humanoide): corpo e cabeça numa massa só, redonda e rosa, sobre 4 patinhas curtas com cascos
# pequenos, FOCINHO cilíndrico enorme para a frente com disco e 2 narinas ovais, orelhas triangulares caídas para a frente sobre
# a testa, olhinho preto com brilho logo abaixo da orelha, bochecha rosada, rabinho enrolado. Vista 3/4 olhando para a direita.
def build():
    t=Tela(50,40,ox=2,oy=3)
    t.parte(linha([(6,17),(3,15),(3,12),(6,11),(7,14)],1.4,'R','r'))
    t.parte(ret(10,28,14,33,'r','r')); t.parte(ret(10,33,14,35,'H','h'))
    t.parte(massa([el(19,20,14,10.5,'R'),el(29,14,10,10,'R')],'R','r','L'))
    for x in (19,27):
        t.parte(ret(x,28,x+4,33,'R','r','L')); t.parte(ret(x,33,x+4,35,'H','h')); px(t,[(x+2,34),(x+2,35)],'h')
    # focinho
    t.parte(el(39,16,5,4.5,'R','r','L')); t.parte(el(43,16,3,4.2,'N','n','L'))
    px(t,[(42,14),(42,15),(44,14),(44,15),(42,17),(42,18),(44,17),(44,18)],'K')
    # orelhas grandes caídas: a de trás aparece atrás da cabeça, a da frente pende sobre o lado da cabeça
    t.parte(poly([(22,7),(24,3),(28,5),(27,9)],'r','r'))
    t.parte(poly([(25,6),(28,2),(32,4),(31,12),(28,13),(26,10)],'R','r','L')); px(t,[(29,5),(29,6),(29,7),(29,8),(29,9)],'r')
    # olho com brilho (entre a orelha e o focinho), bochecha e boca
    px(t,[(34,10),(35,10),(34,11),(35,11)],'K'); px(t,[(34,10)],'W'); px(t,[(34,8),(35,8),(36,8)],'r')
    px(t,[(30,17),(31,17),(31,18),(30,18)],'B')
    px(t,[(37,21),(38,22),(39,22)],'r')
    return t
PAL={'K':'#2a1016','R':'#f6b0b8','r':'#d47c8a','L':'#ffd8dc','N':'#f8c2c8','n':'#d98896','H':'#a0566a','h':'#6a2e3c','W':'#ffffff','B':'#ff7a8e'}
salvar('hawk',build(),PAL,'#ff9db0',ret=[22,0,24])
