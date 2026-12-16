from lib import *
# GUERREIRO DO PILAR — gigante antigo musculoso, pele bronzeada, tiara/elmo com chifres pequenos, cabelo preso, cinto e
# tanga de pano roxo, tiras de couro no peito. Pose: braços enormes abertos, avança como muralha (tanque).
def build():
    t=Tela(50,48,oy=6)
    t.parte({**poly([(14,30),(21,30),(20,40),(13,40)],'S','s'),**poly([(24,30),(31,30),(32,40),(25,40)],'S','s')})
    t.parte({**ret(12,40,20,42,'B','b'),**ret(25,40,33,42,'B','b')})
    tr=massa([poly([(11,16),(34,16),(31,31),(14,31)],'S')],'S','s','T'); tr.update(ret(14,28,31,31,'V','v'))
    tr.update(linha([(13,17),(31,28)],1,'B','b')); tr.update(linha([(32,17),(14,28)],1,'B','b')); tr.update(ret(21,29,24,30,'Y','y')); t.parte(tr)
    t.parte({**linha([(11,18),(5,24),(7,30)],5,'S','s','T'),**el(7,31,2.6,2.4,'S','s')})
    t.parte({**linha([(34,18),(41,23),(40,30)],5,'S','s','T'),**el(40,31,2.6,2.4,'S','s')})
    cab=massa([el(22.5,9,7,6.5,'S')],'S','s','T'); cab.update(massa([ret(15,3,30,5,'Y'),poly([(16,3),(14,-2),(19,2)],'Y'),poly([(29,3),(31,-2),(26,2)],'Y')],'Y','y','O'))
    cab.update({(22,4):'R',(23,4):'R'}); cab.update(massa([linha([(29,8),(33,14),(32,20)],2.4,'H')],'H','h'))
    tira(cab,[(18,8),(19,8),(26,8),(27,8)],'K'); olhos(cab,[(19,9),(25,9)],'E',None,2,1); cab.update({(21,13):'s',(22,13):'s',(23,13):'s'}); t.parte(cab)
    return t
PAL={'K':'#120a08','S':'#c88a5a','s':'#8a5430','T':'#e8b080','V':'#6a2a8a','v':'#3a1250','B':'#5a3a20','b':'#2e1c0e','Y':'#e8c040','y':'#9a7010','O':'#fff090',
     'R':'#30c0a0','H':'#2a1e18','h':'#140e0a','E':'#2a1a10'}
salvar('guerreiro_pilar',build(),PAL)
