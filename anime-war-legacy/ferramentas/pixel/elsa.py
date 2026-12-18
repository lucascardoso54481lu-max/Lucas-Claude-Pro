from _rzbase import *
# ELSA — a Caçadora de Entranhas: cabelo preto longo trançado, olhos roxos, sorriso cruel, vestido preto justo com capa escura,
# faca kukri curva prateada em cada mão. Pose: lâminas abertas pros lados. Silhueta: duas facas curvas e trança.
def build():
    t=Tela(50,46,oy=4)
    t.parte(poly([(14,18),(31,18),(34,38),(11,38)],'C','c'))
    pernas(t,'P','B'); tronco(t,'P',0,{(22,20):'V',(22,22):'V'})
    braco(t,[(15,20),(10,24),(7,22)],'P'); t.parte(poly([(6,21),(2,14),(4,20)],'W','w'))
    braco(t,[(30,20),(35,24),(38,22)],'P'); t.parte(poly([(39,21),(43,14),(41,20)],'W','w'))
    h=cabeca(t,'S',cab_longo('H'),olho='V',boca=False); tira(h,[(20,17),(21,17),(22,17),(23,17)],'R'); t.parte(h)
    return t
PAL={'K':'#0e0a10',**SK,'H':'#1e1a24','h':'#0a080c','M':'#3e3848','V':'#9a4ad8','P':'#241e2a','p':'#0e0a12','C':'#3a2a3a','c':'#1a121a',
     'W':'#e0e4ec','w':'#8a90a0','B':'#141016','b':'#060408','R':'#c8203a'}
salvar('elsa',build(),PAL)
