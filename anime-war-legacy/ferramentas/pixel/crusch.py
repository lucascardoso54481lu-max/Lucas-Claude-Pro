from _rzbase import *
# CRUSCH — candidata a rainha de porte militar: cabelo VERDE-escuro longo e liso, olhos âmbar sérios, uniforme masculino de oficial
# azul-marinho com dragonas douradas, espada fina (sabre). Pose: sabre erguido soltando o corte de vento. Silhueta: cabelo longo + sabre.
def build():
    t=Tela(50,46,oy=5)
    pernas(t,'W','B'); tronco(t,'A',0,{**ret(21,18,23,31,'Y','y'),**ret(15,28,30,29,'Y','y')})
    t.parte({**ret(13,18,17,19,'Y','y'),**ret(28,18,32,19,'Y','y')})
    braco(t,[(15,20),(12,26),(14,29)],'A'); braco(t,[(30,20),(35,18),(37,14)],'A')
    t.parte(linha([(37,13),(45,0)],1.4,'L','l')); t.parte(ret(35,13,39,14,'Y','y'))
    for i in range(4): t.parte({(42+i,6+i*2):'V',(43+i,6+i*2):'V'},contorno=False)
    t.parte(cabeca(t,'S',cab_longo('H'),olho='O',boca=False))
    return t
PAL={'K':'#10141a',**SK,'H':'#2e6a4a','h':'#163a28','M':'#4e9a6a','O':'#e0a040','A':'#1e2a5a','a':'#0e1430','Y':'#e8c040','y':'#a8801a',
     'W':'#f0f0f4','w':'#a8aab8','B':'#2a2a34','b':'#121218','L':'#e8eef8','l':'#8a94a8','V':'#c8f0ff'}
salvar('crusch',build(),PAL)
