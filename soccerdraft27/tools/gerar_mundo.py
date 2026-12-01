#!/usr/bin/env python3
"""Gera www/dados/mundo.json (países, ligas, copas e clubes) a partir de clubes_fonte.json.
A coluna de inspiração NÃO vai para o jogo. Escudos e uniformes saem de uma semente fixa,
então todo jogador vê os mesmos escudos. Uso: python3 tools/gerar_mundo.py"""
import json, os, random
AQUI = os.path.dirname(os.path.abspath(__file__))
FONTE = json.load(open(os.path.join(AQUI, 'clubes_fonte.json')))
PAISES = [('ENG','Inglaterra','🏴󠁧󠁢󠁥󠁮󠁧󠁿','EUR'),('ESP','Espanha','🇪🇸','EUR'),('GER','Alemanha','🇩🇪','EUR'),('FRA','França','🇫🇷','EUR'),
          ('POR','Portugal','🇵🇹','EUR'),('TUR','Turquia','🇹🇷','EUR'),('BRA','Brasil','🇧🇷','SUL'),('ARG','Argentina','🇦🇷','SUL'),
          ('URU','Uruguai','🇺🇾','SUL'),('COL','Colômbia','🇨🇴','SUL')]
ORD = ['ENG1','ENG2','ENG3','ENG4','ESP1','ESP2','GER1','GER2','FRA1','FRA2','POR1','TUR1','BRA1','BRA2','ARG1','URU1','COL1']
ligas = []
for lg in ORD:
    p, n = lg[:3], int(lg[3])
    nome = dict((a, b) for a, b, *_ in PAISES)[p]
    ligas.append({'id': lg, 'pais': p, 'nivel': n, 'nome': f'{nome} · {n}ª Divisão' if (p + '2') in FONTE else {'POR': 'Liga de Portugal', 'TUR': 'Liga da Turquia', 'ARG': 'Liga da Argentina', 'URU': 'Liga do Uruguai', 'COL': 'Liga da Colômbia'}[p],
                  'curto': f'{p} {n}ª' if (p + '2') in FONTE else p,
                  'acima': f'{p}{n-1}' if n > 1 else None, 'abaixo': f'{p}{n+1}' if (p + str(n + 1)) in FONTE else None,
                  'trocas': 2 if lg in ('ENG3', 'ENG4') else 3})
copas = [
 {'id': 'CAE', 'nome': 'Copa Áurea Europeia', 'curto': 'Copa Áurea', 'cont': 'EUR', 'tipo': 'principal', 'icone': '🏆', 'vagas': {'ENG1': 4, 'ESP1': 4, 'GER1': 3, 'FRA1': 2, 'POR1': 2, 'TUR1': 1}, 'premio': {'vit': 1.2, 'fase': 4, 'camp': 45}},
 {'id': 'TCE', 'nome': 'Taça Continental Europeia', 'curto': 'Taça Continental', 'cont': 'EUR', 'tipo': 'secundaria', 'icone': '🥈', 'vagas': {'ENG1': 3, 'ESP1': 3, 'GER1': 3, 'FRA1': 3, 'POR1': 2, 'TUR1': 2}, 'premio': {'vit': .6, 'fase': 2, 'camp': 20}},
 {'id': 'CGA', 'nome': 'Copa Glória da América', 'curto': 'Copa Glória', 'cont': 'SUL', 'tipo': 'principal', 'icone': '🏆', 'vagas': {'BRA1': 6, 'ARG1': 5, 'COL1': 3, 'URU1': 2}, 'premio': {'vit': 1.2, 'fase': 4, 'camp': 45}},
 {'id': 'CDS', 'nome': 'Copa do Sul', 'curto': 'Copa do Sul', 'cont': 'SUL', 'tipo': 'secundaria', 'icone': '🥈', 'vagas': {'BRA1': 5, 'ARG1': 4, 'COL1': 4, 'URU1': 3}, 'premio': {'vit': .6, 'fase': 2, 'camp': 20}}]
mundial = {'id': 'SGL', 'nome': 'Supertaça Global', 'icone': '🌍', 'premio': {'camp': 70, 'vice': 20}}
# recompensas do Manager por nível de divisão (R$ mi): acesso, cartinhas do acesso, título, cartinhas do título, prêmio do campeão, receita por rodada
premios = {'1': {'acesso': 0, 'cAcesso': 0, 'titulo': 30, 'cTitulo': 5, 'premio': 30, 'receita': 2.0},
           '2': {'acesso': 12, 'cAcesso': 3, 'titulo': 18, 'cTitulo': 4, 'premio': 16, 'receita': 1.2},
           '3': {'acesso': 6, 'cAcesso': 2, 'titulo': 9, 'cTitulo': 3, 'premio': 10, 'receita': .8},
           '4': {'acesso': 3, 'cAcesso': 1, 'titulo': 5, 'cTitulo': 2, 'premio': 6, 'receita': .5}}
rng = random.Random(2712)
lum = lambda h: (int(h[1:3], 16) * .299 + int(h[3:5], 16) * .587 + int(h[5:7], 16) * .114) / 255
clubes = []
for lg in ORD:
    for nome, sig, cid, c1, c2, forca, _insp in FONTE[lg]:
        c1, c2 = c1.lower(), c2.lower()
        if c1 == c2: c2 = '#ffffff' if lum(c1) < .5 else '#111111'
        ac = next(a for a in ['#facc15', '#ffffff', '#111111', '#d4a017', '#38bdf8', '#dc2626'] if a not in (c1, c2) and abs(lum(a) - lum(c1)) > .25) if True else None
        pad = 'listras' if any(w in nome for w in ('Stripes', 'Rayas', 'Franjas')) else rng.choice(['liso'] * 7 + ['faixa', 'diagonal', 'faixas'])
        clubes.append({'id': len(clubes), 'nome': nome, 'sigla': sig, 'cidade': cid, 'liga': lg, 'forca': forca, 'cores': [c1, c2, ac], 'padrao': pad,
                       'escudo': {'forma': rng.randrange(6), 'div': rng.randrange(7), 'simb': rng.choice([0, 1, 2, 3, 4, 5, 6, 6, 7, 8, 9])}})
out = {'versao': 1, 'paises': [{'id': a, 'nome': b, 'bandeira': c, 'cont': d} for a, b, c, d in PAISES], 'ligas': ligas, 'copas': copas, 'mundial': mundial, 'premios': premios, 'clubes': clubes}
dst = os.path.join(AQUI, '..', 'www', 'dados', 'mundo.json')
json.dump(out, open(dst, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(clubes), 'clubes ·', len(ligas), 'ligas ·', os.path.getsize(dst), 'bytes')
for l in ligas: print(l['id'], l['nome'], '|', l['curto'], l['acima'], l['abaixo'])
