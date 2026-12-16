from lib import *
# VANILLA ICE — cabelo longo azul-esverdeado liso até as costas, tiara dourada com coração na testa, top roxo colado,
# corrente de corações dourados cruzando o peito, braços fortes, olhar vazio. Pose: braço erguido abrindo o vazio (Cream).
def build():
    t=Tela(50,50,oy=8)
    t.parte({**poly([(15,30),(21,30),(20,40),(14,40)],'V','v','U'),**poly([(23,30),(29,30),(30,40),(24,40)],'V','v','U')})
    t.parte({**ret(13,40,20,42,'X','x'),**ret(24,40,31,42,'X','x')})
    t.parte(massa([poly([(13,8),(31,8),(33,28),(11,28)],'H')],'H','h','I'))
    tr=poly([(14,17),(30,17),(30,31),(14,31)],'V','v','U'); tr.update(linha([(16,17),(28,29)],1.4,'Y','y')); tr.update(el(25,24,2,2,'Y','y'))
    tr.update(ret(14,29,30,30,'G','g')); t.parte(tr)
    t.parte({**linha([(14,19),(11,25),(13,29)],3.6,'S','s'),**el(13,29.5,1.8,1.8,'S','s')})
    t.parte({**linha([(30,19),(35,15),(36,8)],3.6,'S','s'),**el(36,7,2,2,'S','s')})
    t.parte(el(38,2,4,4,'B','b'),contorno=True)
    cab=massa([el(22,9,8,7,'H')],'H','h','I'); cab.update(ret(15,8,28,16,'S','s'))
    cab.update(ret(14,6,29,7,'Y','y')); cab.update({(21,7):'R',(22,7):'R',(21,8):'R'})
    olhos(cab,[(18,11),(24,11)],'E',None,2,1); cab.update({(21,15):'s',(22,15):'s'}); t.parte(cab)
    return t
PAL={'K':'#0e0a14',**SK,'H':'#3a9aa0','h':'#1e5a60','I':'#7ad0d0','V':'#5a3a8a','v':'#30185a','U':'#7a5ab0','Y':'#ffcc33','y':'#a07010',
     'G':'#2a6a3a','g':'#14381e','X':'#2a2030','x':'#140e18','R':'#ff6a8a','E':'#2a2a3a','B':'#0a0610','b':'#000000'}
salvar('vanilla_ice',build(),PAL)
