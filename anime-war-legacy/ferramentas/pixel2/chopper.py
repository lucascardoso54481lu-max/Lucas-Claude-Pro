from kit import *
# CHOPPER (ref.: anime — rena pequena (Brain Point), CHAPÉU ROSA de copa alta com X branco, chifres marrons saindo do chapéu, nariz AZUL,
# pelo marrom, bermuda/short laranja, cascos). Pose: pulando animado com os cascos pra cima, olhos brilhando. ~38px (é pequeno).
def build():
    t=Tela(46,46,ox=4,oy=6)
    t.parte(linha([(16,30),(14,35)],[4,3.4],'F','f','G')); t.parte(el(14,36,2.6,1.6,'N','n'))
    t.parte(linha([(23,30),(25,35)],[4,3.4],'F','f','G')); t.parte(el(25,36,2.6,1.6,'N','n'))
    t.parte(el(19.5,26,7.4,6.6,'F','f','G')); t.parte(poly([(13,27),(26,27),(26,32),(13,32)],'O','o','Q'))
    t.parte(linha([(13,24),(8,20),(7,15)],3.4,'F','f','G')); t.parte(el(7,14,2.2,2,'N','n'))
    t.parte(linha([(26,24),(31,20),(32,15)],3.4,'F','f','G')); t.parte(el(32,14,2.2,2,'N','n'))
    t.parte(el(19.5,14,8,6.6,'F','f','G')); t.parte(el(19.5,17,4.6,3,'T','G'))
    px(t,[(15,13),(16,13),(15,14),(16,14)],'K'); px(t,[(23,13),(24,13),(23,14),(24,14)],'K'); px(t,[(15,13),(23,13)],'Y')
    t.parte(el(19.5,16,1.8,1.3,'B','b'),contorno=False); px(t,[(18,19),(19,20),(20,20),(21,19)],'m')
    for s in (-1,1):
        x0=19.5+s*6; t.parte(linha([(x0,6),(x0+s*4,1),(x0+s*8,-1)],1.6,'A','a')); t.parte(linha([(x0+s*4,1),(x0+s*4,-4)],1.4,'A','a'))
    t.parte(el(19.5,8,9,2.2,'P','p','R')); t.parte(ret(13,-1,26,8,'P','p','R')); t.parte(el(19.5,-1,6.5,1.6,'P','p','R'))
    t.parte(linha([(16,1),(23,6)],1,'W'),contorno=False); t.parte(linha([(23,1),(16,6)],1,'W'),contorno=False)
    return t
PAL={'K':'#100808','Y':'#ffffff','m':'#7a2a2a','F':'#9a5a2a','f':'#5a3010','G':'#c08a4a','T':'#f0d0a0','N':'#3a2010','n':'#1a0a04',
     'O':'#ff8a2a','o':'#b04a0a','Q':'#ffb060','A':'#c09060','a':'#7a5a30','B':'#3a7aff','b':'#1a4ab0',
     'P':'#ff70b0','p':'#c03a7a','R':'#ffa8d0','W':'#ffffff'}
salvar('chopper',build(),PAL,'#ffb8d8')
