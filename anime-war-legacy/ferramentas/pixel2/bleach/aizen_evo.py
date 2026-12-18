import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from corpo import *
# AIZEN ★ (ref.: fusão com o HOGYOKU — corpo BRANCO de crisálida com placas, cabelo CASTANHO agora LONGO até as costas, o HOGYOKU
# roxo brilhando no peito em losango, olhos roxos, asas/fitas brancas saindo das costas). Pose: braços abertos, flutuando, superior. ~62px.
def build():
    t=Tela(90,70,ox=8,oy=6)
    for s in (-1,1):
        t.parte(poly([(37+s*6,22),(37+s*24,10),(37+s*34,18),(37+s*28,30),(37+s*20,26),(37+s*10,30)],'W','w','Y'))
    t.parte(poly([(28,6),(30,-1),(37,-4),(44,-1),(46,6),(48,28),(43,24),(31,24),(26,28)],'H','h','M'))
    t.parte(poly([(30,36),(44,36),(46,50),(40,62),(37,56),(34,62),(28,50)],'W','w','Y'))
    t.parte(poly([(28,17),(46,17),(47,38),(27,38)],'W','w','Y'))
    for y in (22,27,32): t.parte(linha([(30,y),(44,y)],1,'w'),contorno=False)
    t.parte(poly([(37,21),(41,26),(37,31),(33,26)],'P','p','Q')); px(t,[(36,24),(37,23)],'Y')
    braco(t,(29,20),(20,24),(12,22),4.2,('W','w','Y'))
    braco(t,(45,20),(54,24),(62,22),4.2,('W','w','Y'))
    t.parte(ret(34,12,40,17,'W','w'))
    rosto(t,37,8,6.2,6.8,olhos=(-2.5,3),oy=0,olho='P',boca=False,sobr='H')
    px(t,[(34,12),(35,13),(39,13),(40,12)],'w')
    t.parte(poly([(30,6),(30,0),(34,-3),(41,-3),(44,0),(44,6),(42,2),(37,1),(33,2)],'H','h','M'))
    return t
salvar('aizen_evo',build(),pal(E='#7a3ab0',H='#6a3e1e',h='#3a200c',M='#9a6a3a',W='#f0eef6',w='#a8a4bc',Y='#ffffff',P='#a040ff',p='#5a10a0',Q='#e0b0ff'),'#c070ff')
