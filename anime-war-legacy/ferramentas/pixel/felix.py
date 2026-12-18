from _rzbase import *
# FELIX (Ferris) — cavaleiro curandeiro de cabelo castanho-claro com ORELHAS DE GATO, laço azul, olhos âmbar, sorriso de gato;
# uniforme branco/azul da guarda com capa curta e saia. Pose: mão erguida soltando brilho verde de cura. Silhueta: orelhas de gato no topo.
def build():
    t=Tela(48,46,oy=5)
    pernas(t,'W','B'); tronco(t,'W',0,{**ret(15,26,30,31,'A','a'),**ret(21,18,23,26,'A','a'),(22,19):'Y'})
    braco(t,[(15,20),(12,26),(14,29)],'W'); braco(t,[(30,20),(34,16),(36,12)],'W')
    for x,y in [(38,8),(41,11),(36,5)]: t.parte({(x,y):'C',(x-1,y):'c',(x+1,y):'c',(x,y-1):'c',(x,y+1):'c'},contorno=False)
    def cab(c):
        cab_longo('H')(c); c.update(massa([poly([(14,6),(14,-1),(19,3)],'H'),poly([(30,6),(30,-1),(25,3)],'H')],'H','h','M'))
        c.update({(15,2):'P',(29,2):'P',(26,4):'A',(27,4):'A',(27,5):'a'})
    t.parte(cabeca(t,'S',cab,olho='O'))
    return t
PAL={'K':'#16121a',**SK,'H':'#c8986a','h':'#8a5a34','M':'#ecc49a','P':'#f4a8b8','O':'#e8a030','W':'#f6f6fa','w':'#b4b8c8',
     'A':'#3a6ad8','a':'#1e3a8a','Y':'#e8c040','B':'#3a3a48','b':'#1c1c26','C':'#b8ffb0','c':'#4ad04a','r':'#d06a7a'}
salvar('felix',build(),PAL)
