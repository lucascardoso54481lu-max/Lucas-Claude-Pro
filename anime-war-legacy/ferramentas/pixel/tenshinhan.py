from lib import *
# TENSHINHAN — alto, careca, TRÊS olhos, regata verde, faixa vermelha, calça clara larga, botas marrons/amarelas.
# Pose: mãos juntas formando o triângulo do Kikoho na frente do peito, base firme.
def build():
    t=Tela(42,48,oy=1)
    t.parte({**poly([(12,30),(20,30),(19,40),(11,40)],'T','t','U'),**poly([(22,30),(30,30),(31,40),(23,40)],'T','t','U')})
    t.parte({**ret(10,40,18,43,'N','n'),**ret(23,40,32,43,'N','n')})
    tr=poly([(12,20),(30,20),(30,30),(12,30)],'G','g','F'); tr.update(ret(12,28,30,30,'R','r'))
    t.parte(tr)
    # braços musculosos indo ao centro
    t.parte({**linha([(12,21),(10,25),(17,26)],3.8,'S','s')}); t.parte(t.esp(linha([(12,21),(10,25),(17,26)],3.8,'S','s')) if False else linha([(30,21),(32,25),(25,26)],3.8,'S','s'))
    # mãos em triângulo
    t.parte({**poly([(16,27),(26,27),(21,22)],'S','s')})
    t.parte(poly([(19,26),(23,26),(21,24)],'E'))
    cab=el(21,10,8.4,8.5,'S','s','L')
    tira(cab,[(20,4),(21,4),(20,5)],'K'); tira(cab,[(21,5)],'E')   # terceiro olho
    tira(cab,[(16,9),(17,9),(18,9),(23,9),(24,9),(25,9)],'K')
    olhos(cab,[(16,10),(24,10)],'K','W',2,2)
    tira(cab,[(19,15),(20,15),(21,15),(22,15)],'M')
    cab.update({(12,10):'S',(12,11):'s',(29,10):'S',(29,11):'s'})
    t.parte(cab)
    return t
PAL={'K':'#1a1018',**SK,'L':'#ffe8d8','G':'#2f8a3a','g':'#1b5a24','F':'#4fb05a','R':'#d8343e','r':'#8e1a26','T':'#efe6cf','t':'#bcae8c','U':'#ffffff',
     'N':'#c49a2a','n':'#7a5a10','E':'#ffffff','W':'#ffffff','M':'#8a4a3a'}
salvar('tenshinhan',build(),PAL)
