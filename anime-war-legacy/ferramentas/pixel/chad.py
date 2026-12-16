from lib import *
# CHAD — enorme, pele morena, cabelo castanho ondulado cobrindo os olhos, camisa havaiana/colete, calça.
# Braço direito com a armadura Brazo Derecho de Gigante (preta com listras brancas e vermelhas). Pose: soco El Directo à frente.
def build():
    t=Tela(50,48,oy=4)
    t.parte({**poly([(13,31),(21,31),(20,40),(12,40)],'U','u','V'),**poly([(23,31),(31,31),(33,40),(24,40)],'U','u','V')})
    t.parte({**ret(11,40,21,43,'N','n'),**ret(23,40,34,43,'N','n')})
    tr=poly([(13,19),(31,19),(32,32),(12,32)],'P','p','Q'); tr.update(poly([(19,19),(25,19),(22,24)],'S','s'))
    for x,y in [(15,23),(27,22),(16,28),(28,28),(21,27)]: tr.update({(x,y):'Y',(x+1,y):'Y',(x,y+1):'Y'})
    t.parte(tr)
    t.parte(massa([poly([(30,20),(40,20),(46,16),(49,22),(46,28),(40,25),(31,26)],'X')],'X','x','Z'))
    t.parte({**linha([(36,21),(36,25)],0.6,'C'),**linha([(41,20),(41,25)],0.6,'R'),**ret(45,19,47,25,'C','c')},contorno=False)
    t.parte({**linha([(13,21),(9,26),(10,31)],4,'S','s','L'),**el(10,32,2.4,2.2,'S','s')})
    cab=massa([el(22,9,9.5,7.5,'H')]+[el(x,y,2.6,2.6,'H') for x,y in [(13,8),(31,8),(16,3),(22,1),(28,3),(13,13),(31,13)]],'H','h','I')
    face=ret(15,9,29,18,'S','s'); face.update(ret(16,19,28,19,'S','s')); cab.update(face)
    cab.update(massa([poly([(14,8),(30,8),(30,13),(26,12),(22,14),(18,12),(14,13)],'H')],'H','h','I'))
    tira(cab,[(19,17),(20,17),(21,17),(22,17),(23,17),(24,17),(25,17)],'M')
    tira(cab,[(17,15),(27,15)],'s')
    t.parte(cab)
    return t
PAL={'K':'#160e10','S':'#b87a50','s':'#7e4e2e','L':'#d8a070','H':'#5a3a24','h':'#321e10','I':'#8a6040','U':'#3a3a5a','u':'#1e1e34','V':'#56567a',
     'N':'#2a2018','n':'#14100a','P':'#e05a3a','p':'#9a2e1a','Q':'#ff8a6a','Y':'#ffd23a','X':'#1c1a24','x':'#0c0b10','Z':'#3a3c55','C':'#f6f6f2','c':'#b8bcc4','R':'#e0202a','M':'#4a2a1a'}
salvar('chad',build(),PAL)
