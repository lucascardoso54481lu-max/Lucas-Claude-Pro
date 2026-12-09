#!/usr/bin/env python3
"""Gera, para Windows 10/11 (64 bits):
  releases/PlantasVsBrasil_Instalador_<versão>.exe  instalador (instala, atualiza por cima, desinstala)
  releases/PlantasVsBrasil_<versão>.exe             o mesmo jogo num .exe avulso, sem instalar

Uso: python3 windows/build_exe.py
Precisa de Go (compila para Windows daqui mesmo), do NSIS (makensis) para o instalador e de
Pillow para o ícone. O jogo, com as fontes, vai dentro do .exe; a versão vem de android/versao.json
e entra no programa, que a compara com a do GitHub para avisar de atualização. Por isso, toda
versão nova publicada precisa do instalador dela em releases/ (é dali que o jogo baixa).
"""
import json
import os
import shutil
import subprocess
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
PROJETO = os.path.dirname(AQUI)
sys.path.insert(0, os.path.join(PROJETO, 'android'))
import build_apk  # noqa: E402  (reaproveita o index.html com as fontes offline)


def main():
    v = json.load(open(os.path.join(PROJETO, 'android', 'versao.json')))
    versao, codigo = v['versionName'], int(v['versionCode'])
    www = os.path.join(AQUI, 'www')
    shutil.rmtree(www, ignore_errors=True)
    build_apk.preparar_www(www)
    # ícone do .exe (o mesmo do APK); sem ele o .exe funciona igual
    try:
        from PIL import Image
        Image.open(os.path.join(PROJETO, 'android', 'icone-512.png')).save(
            os.path.join(AQUI, 'icone.ico'), sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
        subprocess.run(['go', 'run', 'github.com/akavel/rsrc@v0.10.2', '-ico', 'icone.ico', '-arch', 'amd64',
                        '-o', 'rsrc_windows_amd64.syso'], cwd=AQUI, check=True)
    except Exception as e:
        print('aviso: .exe sem ícone (' + str(e) + ')')
    rel = os.path.join(PROJETO, 'releases')
    os.makedirs(rel, exist_ok=True)
    dist = os.path.join(AQUI, 'dist')
    os.makedirs(dist, exist_ok=True)
    exe = os.path.join(dist, 'PlantasVsBrasil.exe')
    env = dict(os.environ, GOOS='windows', GOARCH='amd64', CGO_ENABLED='0')
    # -H windowsgui: aplicativo de janela, sem aquela janela preta de console
    ld = '-s -w -H windowsgui -X main.versaoCodigo=' + str(codigo) + ' -X main.versaoNome=' + versao
    subprocess.run(['go', 'build', '-trimpath', '-ldflags', ld, '-o', exe, '.'], cwd=AQUI, env=env, check=True)
    avulso = os.path.join(rel, 'PlantasVsBrasil_' + versao + '.exe')
    shutil.copy(exe, avulso)
    print('Pronto: ' + avulso + ' (' + str(os.path.getsize(avulso) // 1024) + ' KB)')
    partes = (versao.split('.') + ['0', '0', '0', '0'])[:4]
    instalador = os.path.join(rel, 'PlantasVsBrasil_Instalador_' + versao + '.exe')
    subprocess.run(['makensis', '-V2', '-DVERSAO=' + versao, '-DVERSAO4=' + '.'.join(partes), '-DCODIGO=' + str(codigo),
                    '-DEXE=' + exe, '-DICONE=' + os.path.join(AQUI, 'icone.ico'), '-DSAIDA=' + instalador,
                    os.path.join(AQUI, 'instalador.nsi')], check=True)
    print('Pronto: ' + instalador + ' (' + str(os.path.getsize(instalador) // 1024) + ' KB)')

if __name__ == '__main__':
    main()
