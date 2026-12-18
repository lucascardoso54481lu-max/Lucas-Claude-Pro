from kit import *
# SANJI (ref.: anime — cabelo LOIRO cobrindo o olho esquerdo, sobrancelha em ESPIRAL, cavanhaque, cigarro, terno PRETO, camisa azul,
# gravata, sapatos sociais). Pose: chute alto com a perna em chamas (Diable Jambe), apoiado numa perna, mãos no bolso. ~58px.
def build():
    t=Tela(80,64,ox=4,oy=4)
    t.parte(linha([(24,36),(23,46),(22,55)],[6,5],'P','p','Q')); bota(t,22,53,9,3,1,('B','b','V'))
    # perna do chute: alta, em chamas
    t.parte(linha([(29,34),(40,26),(52,16)],[6,5],'P','p','Q')); t.parte(poly([(51,13),(58,11),(59,15),(53,18)],'B','b','V'))
    for (a,b) in [((46,21),(48,14)),((50,18),(54,10)),((53,15),(59,9))]:
        t.parte(linha([a,b],1.8,'F','f','I'))
    px(t,[(44,22),(47,19),(50,16)],'I')
    t.parte(poly([(17,16),(32,16),(33,36),(16,36)],'P','p','Q'))
    t.parte(poly([(22,16),(27,16),(25,26)],'C','c')); t.parte(linha([(24,17),(24,25)],1.4,'K'))
    # braços: mãos no bolso
    t.parte(linha([(18,19),(14,26),(17,32)],4.4,'P','p','Q')); t.parte(linha([(31,19),(35,26),(32,32)],4.4,'P','p','Q'))
    px(t,[(16,31),(17,31),(32,31),(33,31)],'p'); px(t,[(20,17),(29,17)],'Q')
    t.parte(ret(22,12,27,16,'S','s'))
    rosto(t,24.5,8,6,6.8,olhos=(-2.5,3),oy=0,olho='E',boca=False)
    px(t,[(27,4),(28,3),(29,4),(28,5)],'h')
    px(t,[(24,14),(25,14)],'h'); px(t,[(26,13),(27,13),(28,13)],'W'); px(t,[(29,13)],'F'); px(t,[(30,11),(31,10)],'w')
    t.parte(poly([(17,6),(18,0),(23,-2),(29,-1),(32,3),(31,6),(28,3),(24,4),(22,9),(20,14),(18,11)],'H','h','M'))
    return t
PAL={'K':'#0a0a10','S':'#f2d0b0','s':'#c49a7a','T':'#ffe6d0','E':'#2a3a6a','Y':'#ffffff','m':'#8a4a3a','h':'#b08a10','H':'#ffd84a','M':'#fff2a0',
     'P':'#30303e','p':'#181820','Q':'#4c4c5e','C':'#5a8ad8','c':'#2a5aa8','B':'#2a2a30','b':'#121216','V':'#44444e',
     'F':'#ff7a1a','f':'#c03a0a','I':'#ffd23a','W':'#f4f4f4','w':'#b0b0b8'}
salvar('sanji',build(),PAL,'#ff9a3c')
