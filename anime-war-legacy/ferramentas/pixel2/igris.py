from lib2 import *
# IGRIS (ref.: wiki — cavaleiro de armadura negra com bordas recortadas como chamas, PLUMA VERMELHA longa saindo do elmo e esvoaçando,
# elmo fechado com fenda e olhos brilhando, faixa/capa vermelha, espadão longo de lâmina larga). Pose característica: guarda de
# cavaleiro com o espadão empunhado nas DUAS mãos, lâmina em diagonal para cima/frente, base firme. Mais alto que o Sung (~76 px).
def build():
    t=Tela(76,82,ox=4,oy=4)
    # pluma vermelha esvoaçando para trás (atrás de tudo)
    t.parte(poly([(30,4),(22,2),(12,6),(4,14),(2,22),(8,18),(12,24),(16,14),(22,10),(28,10)],'R','r','Q'))
    # capa/faixa vermelha atrás
    t.parte(poly([(20,22),(34,22),(36,58),(26,62),(14,56)],'r','r'))
    # pernas blindadas: grevas com joelheira pontuda, base larga
    t.parte(linha([(24,46),(19,58),(17,70)],[7,6],'A','a','I'))
    t.parte(linha([(33,46),(38,58),(39,70)],[7,6],'A','a','I'))
    for x,l in ((19,-1),(38,1)): t.parte(poly([(x-3,56),(x+3,56),(x+l*1,61)],'A','a','I'))
    t.parte(poly([(11,69),(21,69),(21,74),(10,74)],'A','a','I')); t.parte(poly([(35,69),(45,69),(46,74),(35,74)],'A','a','I'))
    # saia de placas
    t.parte(poly([(19,40),(38,40),(41,50),(16,50)],'A','a','I')); px(t,[(28,41),(28,43),(28,45),(28,47),(28,49)],'a')
    # couraça com bordas em chama e detalhe vermelho no peito
    t.parte(poly([(18,20),(39,20),(38,34),(34,41),(23,41),(19,34)],'A','a','I'))
    t.parte(poly([(26,24),(31,24),(29,33)],'R','r'))
    px(t,[(20,26),(22,30),(37,26),(35,30)],'a')
    # ombreiras grandes recortadas
    t.parte(poly([(12,22),(16,16),(24,18),(22,26),(14,27)],'A','a','I')); px(t,[(12,18),(13,17)],'A')
    t.parte(poly([(45,22),(41,16),(33,18),(35,26),(43,27)],'A','a','I'))
    # braços: os dois vão à empunhadura do espadão, diante do corpo à direita
    t.parte(linha([(16,25),(20,34),(32,36)],5,'A','a','I'))
    t.parte(linha([(41,25),(42,32),(37,36)],5,'A','a','I'))
    # espadão: pomo, cabo longo, guarda larga, lâmina larga com sulco, em diagonal para cima/frente
    t.parte(linha([(30,41),(36,35)],2.4,'N','n')); px(t,[(29,42)],'Y')
    t.parte(el(34,37,2.6,2.4,'A','a','I'))
    t.parte(poly([(33,28),(36,27),(44,36),(41,39)],'Y','y')); px(t,[(38,32)],'R')
    t.parte(poly([(39,30),(62,4),(66,2),(64,7),(42,34)],'L','l','W'))
    px(t,[(44,28),(47,25),(50,21),(53,18),(56,14),(59,11)],'l')
    # elmo fechado com crista e chifres curtos, fenda com olhos acesos
    t.parte(poly([(22,6),(27,1),(32,1),(37,6),(37,14),(32,20),(27,20),(22,14)],'A','a','I'))
    t.parte(poly([(20,6),(17,1),(23,4)],'A','a')); t.parte(poly([(38,6),(41,1),(35,4)],'A','a'))
    px(t,[(23,10),(24,10),(25,11),(26,11),(27,11),(28,11),(29,11),(30,11),(31,11),(32,11),(33,10),(34,10)],'K')
    px(t,[(24,10),(25,11),(32,11),(33,10)],'O')
    px(t,[(29,13),(29,14),(29,15),(29,16),(28,17),(30,17)],'a'); px(t,[(27,3),(28,2),(29,2)],'I')
    return t
PAL={'K':'#08060c','A':'#2a2733','a':'#14121a','I':'#4e4a60','R':'#d3202b','r':'#7a1018','Q':'#ff5a5a','O':'#ff6a6a',
     'N':'#2a1a1a','n':'#140a0a','Y':'#b9a9cc','y':'#5e4e74','L':'#c8ccdc','l':'#6e7490','W':'#f4f6ff'}
salvar('igris',build(),PAL,'#e8283a')
