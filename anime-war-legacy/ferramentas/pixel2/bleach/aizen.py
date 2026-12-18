import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# AIZEN (ref.: anime, Hueco Mundo — cabelo CASTANHO penteado pra trás com UMA mecha caindo na testa, olhos castanhos calmos e
# arrogantes, roupão BRANCO de arrancar com faixa roxa-escura na cintura e gola alta, KYOKA SUIGETSU na mão). Pose: relaxado e
# superior, a katana pendendo baixa numa mão, a outra mão erguida na altura do peito. ~58px.
def build():
    t=Tela(76,64,ox=6,oy=6)
    t.parte(poly([(19,34),(33,34),(38,54),(29,55),(26,44),(23,55),(14,54)],'W','w','Y'))
    bota(t,15,53,7,3,-1,('B','b','V')); bota(t,33,53,7,3,1,('B','b','V'))
    t.parte(poly([(18,16),(34,16),(35,37),(17,37)],'W','w','Y'))
    t.parte(poly([(21,14),(31,14),(30,20),(22,20)],'W','w','Y'))
    t.parte(linha([(26,20),(26,33)],1,'w'),contorno=False)
    t.parte(ret(17,32,35,35,'P','p','Q'))
    braco(t,(19,19),(13,27),(12,34),4.2,('W','w','Y'))
    espada(t,(11,33),(11,36),(8,56),1.3,('L','l','A'),('N','n'),('G','g'),2.2)
    braco(t,(33,19),(38,26),(32,25),4.2,('W','w','Y'))
    t.parte(ret(23,11,29,14,'S','s'))
    rosto(t,26,7,6.2,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False,sobr='H')
    px(t,[(25,12),(26,12),(27,12)],'m')
    t.parte(poly([(19,6),(19,0),(23,-3),(30,-3),(33,0),(33,6),(31,2),(26,1),(22,2)],'H','h','M'))
    t.parte(linha([(27,1),(28,4),(27,7)],1,'H'),contorno=False)
    return t
salvar('aizen',build(),pal(E='#6a4020',H='#6a3e1e',h='#3a200c',M='#9a6a3a',W='#f4f4f8',w='#a8a8b8',Y='#ffffff',P='#3a2a4a',p='#1a1020',Q='#5a4a6a',
     B='#2a2a34',b='#121218',V='#40404c',L='#d8dce6',l='#7a8090',A='#ffffff',N='#4a2a5a',n='#200a2a',G='#d8b040',g='#806010'),'#b48cff')
