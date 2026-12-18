from kit import *
# GOBLIN DO GATE (ref.: anime ep.1 — goblin baixinho de pele verde, orelhas pontudas longas, nariz adunco, olhos amarelos,
# dentes à mostra, tanga de couro, porrete de madeira). Pose: correndo agachado, porrete erguido atrás da cabeça. Pequeno (~40px).
def build():
    t=Tela(44,44,ox=2,oy=2)
    t.parte(linha([(16,28),(11,34),(8,38)],[4,3.4],'S','s','T')); bota(t,8,37,6,3,-1,('S','s','T'))
    t.parte(linha([(21,28),(26,33),(27,38)],[4,3.4],'S','s','T')); bota(t,25,37,6,3,1,('S','s','T'))
    t.parte(poly([(13,25),(25,25),(26,31),(12,31)],'N','n','L')); px(t,[(15,31),(19,31),(23,31)],'n')
    t.parte(poly([(13,15),(25,14),(26,26),(12,26)],'S','s','T')); px(t,[(18,19),(19,21),(17,22)],'s')
    t.parte(linha([(14,17),(9,22),(13,26)],3.4,'S','s','T')); mao(t,14,26,2)
    t.parte(linha([(24,16),(28,10),(25,6)],3.4,'S','s','T')); mao(t,25,6,2)
    t.parte(linha([(25,7),(18,-1)],2.4,'W','w')); t.parte(el(16.5,-2,3,3,'W','w','V'))
    t.parte(el(21,9,6.6,6,'S','s','T'))
    t.parte(poly([(14,7),(3,2),(6,6),(14,11)],'S','s','T')); t.parte(poly([(28,7),(38,2),(35,6),(28,11)],'S','s','T'))
    px(t,[(17,8),(18,8),(23,8),(24,8)],'K'); px(t,[(17,9),(18,9),(23,9),(24,9)],'E'); px(t,[(18,9),(24,9)],'K')
    t.parte(poly([(20,10),(23,10),(24,13),(21,12)],'S','s'))
    px(t,[(18,13),(19,13),(20,14),(21,14),(22,14),(23,13)],'K'); px(t,[(19,14),(22,14)],'Y')
    return t
PAL={'K':'#0e0c06','S':'#6aa83a','s':'#3a6a1c','T':'#9ad064','E':'#ffd23a','Y':'#ffffff','N':'#7a4e2a','n':'#4a2c14','L':'#a07040',
     'W':'#8a5a30','w':'#4e3018','V':'#b07a44'}
salvar('goblin_gate',build(),PAL)
