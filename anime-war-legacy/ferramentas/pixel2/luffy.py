from kit import *
# LUFFY (ref.: anime pós-timeskip — CHAPÉU DE PALHA amarelo com faixa vermelha, cabelo preto curto bagunçado, cicatriz sob o olho
# esquerdo, cicatriz em X no peito, colete VERMELHO aberto com faixa amarela na cintura, bermuda AZUL dobrada, sandálias). Pose: puxando o
# punho pra trás com o braço ESTICANDO (Gomu Gomu no Pistol), braço da frente em guarda, sorriso largo. ~56px.
def build():
    t=Tela(74,62,ox=4,oy=6)
    t.parte(linha([(24,36),(18,45),(15,52)],[6,5],'S','s','T')); bota(t,15,50,8,3,-1,('N','n','O'))
    t.parte(linha([(31,36),(37,44),(38,52)],[6,5],'S','s','T')); bota(t,35,50,8,3,1,('N','n','O'))
    t.parte(poly([(18,30),(35,30),(38,40),(15,40)],'B','b','D')); t.parte(ret(16,38,37,40,'Q','q'))
    t.parte(poly([(19,16),(34,16),(35,31),(18,31)],'S','s','T'))
    px(t,[(24,22),(25,23),(26,24),(27,25),(27,22),(26,23),(24,25)],'s')
    t.parte(poly([(18,16),(23,16),(22,31),(17,31)],'R','r','U')); t.parte(poly([(30,16),(35,16),(36,31),(31,31)],'R','r','U'))
    t.parte(ret(17,29,36,31,'Q','q'))
    # braço de trás ESTICANDO pra trás (borracha)
    t.parte(linha([(19,19),(8,22),(-2,24)],4.2,'S','s','T')); t.parte(el(-3.5,24,3.4,3.2,'S','s','T')); px(t,[(-5,23),(-5,25)],'s')
    for (x,y) in ((6,18),(2,19),(4,28),(-1,29)): px(t,[(x,y),(x+2,y)],'W')
    # braço da frente: punho em guarda
    t.parte(linha([(34,19),(41,24),(44,20)],4.4,'R','r','U')); t.parte(linha([(42,22),(45,19)],3.6,'S','s','T')); t.parte(el(46,18,3,2.8,'S','s','T')); px(t,[(45,17),(47,17)],'s')
    t.parte(ret(23,12,29,16,'S','s'))
    rosto(t,26,8,6.4,6.6,olhos=(-2.5,3),oy=0,olho='K',boca=False)
    px(t,[(22,11),(23,12)],'s')
    for x in range(22,31): px(t,[(x,13)],'m')
    for x in range(23,30): px(t,[(x,14)],'Y')
    t.parte(poly([(18,4),(19,0),(23,-1),(27,-2),(31,0),(34,3),(34,7),(32,5),(30,7),(27,5),(24,7),(21,5),(19,8)],'H','h','M'))
    t.parte(el(26,-1,12.5,2.6,'A','a','E')); t.parte(el(26,-4,7,4.4,'A','a','E')); t.parte(ret(19,-3,33,-1,'R','r'))
    return t
PAL={'K':'#0c0808','S':'#f2c49a','s':'#c08a60','T':'#ffdcb8','Y':'#ffffff','m':'#7a1a1a','h':'#000000','H':'#1a1a22','M':'#3a3a4a',
     'R':'#d8202a','r':'#8a1016','U':'#ff5a4a','Q':'#ffd23a','q':'#b08a10','B':'#2a5ac8','b':'#163a8a','D':'#5a8af0',
     'A':'#f2d26a','a':'#b0902a','E':'#fff0a0','N':'#8a5a2a','n':'#5a3a1a','O':'#b07a40','W':'#ffffff'}
salvar('luffy',build(),PAL,'#ffffff')
