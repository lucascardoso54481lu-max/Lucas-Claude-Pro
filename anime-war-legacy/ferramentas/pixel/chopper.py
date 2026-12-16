from lib import *
# CHOPPER — pequenino, chapéu rosa enorme com X branco, chifres marrons saindo do chapéu, focinho azul, pelo marrom,
# bermuda laranja/camisa listrada. Pose: Heavy Point? (não: forma pequena) pulando com os cascos erguidos, Rumble Ball na mão.
def build():
    t=Tela(40,44,oy=8)
    t.parte({**ret(14,29,17,33,'F','f'),**ret(22,29,25,33,'F','f')})
    t.parte({**ret(13,33,18,35,'N','n'),**ret(21,33,26,35,'N','n')})
    tr=poly([(13,22),(26,22),(27,30),(12,30)],'Y','y','A'); tira(tr,[(16,23),(16,24),(16,25),(19,23),(19,24),(19,25),(22,23),(22,24),(22,25)],'C')
    tr.update(ret(12,27,27,30,'O','o'))
    t.parte(tr)
    t.parte({**linha([(13,23),(9,20),(8,17)],2.8,'F','f'),**ret(7,15,9,16,'N','n')})
    t.parte({**linha([(26,23),(30,20),(31,17)],2.8,'F','f'),**ret(30,15,32,16,'N','n')})
    t.parte(el(31,13,1.8,1.8,'Y','y','A'))
    t.parte(massa([poly([(11,6),(4,-2),(7,-4),(9,0),(10,-5),(13,-1),(13,5)],'N'),poly([(28,6),(35,-2),(32,-4),(30,0),(29,-5),(26,-1),(26,5)],'N')],'N','n','L'))
    cab=massa([el(19.5,15,8,6,'F')],'F','f','G')
    cab.update(ret(13,13,26,20,'F','f'))
    tira(cab,[(15,15),(16,15),(23,15),(24,15)],'K')
    olhos(cab,[(15,16),(23,16)],'K','W',2,2)
    cab.update(el(19.5,19,2,1.2,'B','b'))
    t.parte(cab)
    t.parte(massa([el(19.5,8,10,6.5,'P'),ret(9,9,30,12,'P')],'P','p','Q'))
    t.parte({(17+i,5+i):'C' for i in range(5)}|{(21-i,5+i):'C' for i in range(5)},contorno=False)
    return t
PAL={'K':'#160e10','F':'#a8683a','f':'#6a3e1e','G':'#d09060','N':'#8a5a2b','n':'#5a3815','L':'#c08a50','Y':'#f2c232','y':'#b88a14','A':'#fff0a0',
     'C':'#ffffff','O':'#ff8a1f','o':'#c75e0a','B':'#3a68c8','b':'#22408a','P':'#ff9ab8','p':'#c8607e','Q':'#ffd0dc','W':'#ffffff'}
salvar('chopper',build(),PAL)
