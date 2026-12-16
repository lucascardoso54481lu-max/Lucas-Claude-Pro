from lib import *
# JOSEPH (jovem) — cabelo castanho bagunçado com faixa azul-clara na testa, cachecol listrado vinho/branco, regata vinho,
# luvas sem dedo, calça escura. Pose: girando as clackers (duas bolas de aço) acima da cabeça, sorriso confiante; faíscas de Hamon.
def build():
    t=Tela(50,50,oy=10)
    t.parte({**poly([(15,30),(21,30),(20,39),(14,39)],'C','c','D'),**poly([(23,30),(29,30),(30,39),(24,39)],'C','c','D')})
    t.parte({**ret(13,39,20,41,'X','x'),**ret(24,39,31,41,'X','x')})
    tr=poly([(14,17),(30,17),(30,31),(14,31)],'M','m','N'); tr.update(ret(14,29,30,30,'B','b')); t.parte(tr)
    sc=poly([(14,16),(30,16),(30,19),(14,19)],'R','r'); sc.update(poly([(26,18),(29,18),(31,26),(27,26)],'R','r'))
    for (x,y) in list(sc):
        if (x+y)%3==0: sc[(x,y)]='W'
    t.parte(sc)
    t.parte({**linha([(14,19),(10,24),(13,28)],3.6,'S','s'),**el(13,28.5,1.8,1.8,'G','g')})
    t.parte({**linha([(30,19),(35,13),(36,6)],3.6,'S','s'),**el(36,5,2,2,'G','g')})
    t.parte({**linha([(36,4),(30,-6)],0.8,'B','b'),**linha([(36,4),(43,-4)],0.8,'B','b')})
    t.parte({**el(30,-7,2.2,2.2,'A','a','L'),**el(44,-5,2.2,2.2,'A','a','L')})
    cab=massa([el(22,9,8,7,'H'),poly([(13,9),(12,2),(16,4),(18,-1),(22,3),(26,-1),(28,4),(32,3),(30,10)],'H')],'H','h','I')
    cab.update(ret(15,9,28,16,'S','s')); cab.update(ret(14,7,29,8,'T','t'))
    olhos(cab,[(18,11),(24,11)],'E','W',2,2); cab.update({(20,15):'s',(21,15):'W',(22,15):'W',(23,15):'s'}); t.parte(cab)
    for (x,y) in [(9,20),(40,10),(26,-4)]: t.parte({(x,y):'Y',(x+1,y+1):'O'},contorno=False)
    return t
PAL={'K':'#120c10',**SK,'H':'#6a3a20','h':'#3a1e10','I':'#9a6038','M':'#8a2a4a','m':'#501428','N':'#b04a6a','R':'#8a1e3a','r':'#4a0e1e','W':'#f4eef0',
     'B':'#2a2026','b':'#140e12','C':'#2a2438','c':'#141020','D':'#44405a','X':'#3a2a20','x':'#1e140e','G':'#5a3a6a','g':'#2a1a3a',
     'A':'#c8d0e0','a':'#6a7490','L':'#ffffff','T':'#6ad0f0','t':'#2a8ab0','E':'#2a6a8a','Y':'#ffe14a','O':'#ff9a2a'}
salvar('joseph',build(),PAL)
