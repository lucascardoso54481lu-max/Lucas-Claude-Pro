from lib import *
# NAMI — cabelo laranja longo e ondulado, olhos castanhos, top branco/azul listrado (estilo clássico), saia/calça,
# tatuagem azul no ombro, Clima-Tact (bastão azul) erguido gerando nuvem com raio. Pose: bastão no alto girando, outra mão na cintura.
def build():
    t=Tela(44,48,oy=8)
    t.parte(massa([el(21,10,10,8,'H'),poly([(11,10),(8,26),(14,24)],'H'),poly([(31,10),(34,26),(28,24)],'H')],'H','h','I'))
    t.parte({**ret(14,29,19,36,'S','s'),**ret(23,29,28,36,'S','s')})
    t.parte({**ret(13,36,19,39,'N','n'),**ret(23,36,29,39,'N','n')})
    t.parte(poly([(13,24),(29,24),(31,31),(11,31)],'U','u','V'))
    tr=poly([(15,18),(27,18),(28,24),(14,24)],'S','s','L'); tr.update(ret(15,19,27,22,'C','c')); tira(tr,[(15,20),(17,20),(19,20),(21,20),(23,20),(25,20),(27,20)],'B')
    t.parte(tr)
    t.parte({**linha([(15,19),(11,22),(14,25)],3,'S','s','L'),**{(12,20):'B'}})
    t.parte({**linha([(27,19),(31,15),(32,10)],3,'S','s','L'),**el(32,9,1.8,1.8,'S','s')})
    t.parte(linha([(24,9),(40,9)],1.4,'B','b','A'))
    t.parte(massa([el(32,-1,6,3,'G'),el(28,0,3,2,'G'),el(36,0,3,2,'G')],'G','g','A'))
    t.parte(poly([(33,2),(30,6),(32,6),(30,9),(35,4),(33,4),(35,2)],'Y','y'))
    cab=ret(15,9,27,17,'S','s'); cab.update(ret(16,18,26,18,'S','s'))
    cab.update(massa([poly([(14,8),(28,8),(28,11),(24,10),(21,12),(18,10),(14,12)],'H')],'H','h','I'))
    olhos(cab,[(17,12),(23,12)],'E','W',3,2)
    tira(cab,[(17,11),(19,11),(23,11),(25,11)],'K')
    tira(cab,[(20,16),(21,16)],'M')
    t.parte(cab)
    return t
PAL={'K':'#160e10',**SK,'L':'#ffe8d8','H':'#ff8a2a','h':'#c0560a','I':'#ffc070','U':'#2a50a8','u':'#18306a','V':'#4a74d0','C':'#f6f6f2','c':'#c2c6cc',
     'B':'#3a86d8','b':'#1e4a8a','A':'#ffffff','N':'#a06a3a','n':'#6a4220','G':'#5a6a8a','g':'#323c52','Y':'#ffe14a','y':'#c89a10','E':'#8a4a1a','W':'#ffffff','M':'#c0506a'}
salvar('nami',build(),PAL)
