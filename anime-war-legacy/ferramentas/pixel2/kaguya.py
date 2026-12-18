from kit import *
# KAGUYA ŌTSUTSUKI (ref.: anime — cabelo BRANCO-lilás longuíssimo até o chão, dois CHIFRES curtos saindo da cabeça, BYAKUGAN
# e o terceiro olho Rinne-Sharingan vermelho na testa, quimono BRANCO de mangas enormes com gola alta e tomoe/magatama).
# Pose: flutuando serena, manga do braço da frente erguida apontando, a outra caída; pés escondidos pelo quimono. ~64px.
def build():
    t=Tela(66,70,ox=4,oy=3)
    t.parte(poly([(16,8),(10,24),(8,44),(10,62),(18,60),(14,40),(18,22)],'H','h','M'))
    t.parte(poly([(32,8),(38,24),(40,44),(38,62),(30,60),(34,40),(30,22)],'H','h','M'))
    t.parte(poly([(16,18),(32,18),(38,56),(30,62),(18,62),(10,56)],'W','w','Z'))
    t.parte(linha([(24,20),(24,60)],1,'w'),contorno=False); t.parte(ret(16,30,32,32,'V','v'))
    for (x,y) in ((20,44),(28,48),(18,54)): t.parte(el(x,y,1.6,1.6,'K'),contorno=False)
    t.parte(poly([(14,20),(8,28),(4,40),(12,42),(16,30)],'W','w','Z'))
    t.parte(poly([(31,20),(40,16),(50,10),(54,16),(44,24),(34,28)],'W','w','Z')); mao(t,55,11,2)
    t.parte(poly([(19,16),(29,16),(30,20),(18,20)],'W','w','Z'))
    t.parte(ret(22,13,26,17,'S','s'))
    rosto(t,24,8,5.6,6.4,olhos=(-2.5,2.5),oy=1,olho='E',sobr=None)
    px(t,[(24,5),(24,6)],'R'); px(t,[(23,5),(25,5)],'r')
    hair=[(17,14),(16,4),(19,0),(24,-1),(29,0),(32,4),(31,14),(29,6),(24,3),(19,6)]
    t.parte(poly(hair,'H','h','M'))
    t.parte(poly([(19,1),(17,-5),(21,0)],'Z','w')); t.parte(poly([(29,1),(31,-5),(27,0)],'Z','w'))
    return t
PAL={'K':'#14101a','S':'#f6e6e0','s':'#c8b0a8','T':'#ffffff','E':'#e8e4f4','Y':'#ffffff','m':'#b06070','R':'#e01a2a','r':'#8a0a14',
     'H':'#e6e0f2','h':'#a49cc0','M':'#ffffff','W':'#f2f0f6','w':'#b0acc0','Z':'#ffffff','V':'#7a6aa8','v':'#4a3e74'}
salvar('kaguya',build(),PAL,'#c8b8ff')
