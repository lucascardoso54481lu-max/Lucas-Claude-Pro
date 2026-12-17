from lib import *
# FORMIGA QUIMERA (soldado comum) — formiga humanoide marrom-avermelhada, cabeça de inseto com mandíbulas e antenas longas,
# olhos compostos amarelos, carapaça segmentada no tronco, quatro braços finos, pernas com garras. Pose: mandíbulas abertas, braços
# erguidos pra atacar. Desenho próprio (não usa as formigas do Solo Leveling).
def build():
    t=Tela(46,44,oy=4)
    t.parte({**linha([(18,28),(15,34),(14,40)],2.6,'C','c','D'),**linha([(26,28),(29,34),(31,40)],2.6,'C','c','D')})
    t.parte(massa([el(22,34,6,5,'C')],'C','c','D'))
    tr=el(22,23,7,6,'C','c','D'); tira(tr,[(16,21),(17,21),(18,21),(26,21),(27,21),(28,21),(16,25),(17,25),(27,25),(28,25)],'c'); t.parte(tr)
    for a in [[(16,20),(10,16),(8,10)],[(28,20),(34,16),(36,10)],[(16,24),(9,26),(6,22)],[(28,24),(35,26),(38,22)]]:
        t.parte(linha(a,2,'C','c','D'))
    cab=el(22,11,7,6,'C','c','D'); olhos(cab,[(17,10),(25,10)],'Y','W',3,3); t.parte(cab)
    t.parte({**poly([(18,15),(15,19),(20,17)],'M','m'),**poly([(26,15),(29,19),(24,17)],'M','m')})
    t.parte({**linha([(19,6),(15,0),(11,-2)],1,'C','c'),**linha([(25,6),(29,0),(33,-2)],1,'C','c')})
    return t
PAL={'K':'#120808','C':'#8a3a24','c':'#5a2214','D':'#b8603e','Y':'#ffd030','W':'#fff8c0','M':'#e8d8b0','m':'#9a8a68'}
salvar('formiga_quimera',build(),PAL)
