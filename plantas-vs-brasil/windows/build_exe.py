#!/usr/bin/env python3
"""Gera releases/PlantasVsBrasil_<versão>.exe (Windows 10/11, 64 bits).

Uso: python3 windows/build_exe.py
Precisa de Go (compila para Windows daqui mesmo) e de Pillow para o ícone.
O jogo, com as fontes, vai dentro do .exe; a versão vem de android/versao.json.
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
    versao = json.load(open(os.path.join(PROJETO, 'android', 'versao.json')))['versionName']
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
    os.makedirs(os.path.join(PROJETO, 'releases'), exist_ok=True)
    saida = os.path.join(PROJETO, 'releases', 'PlantasVsBrasil_' + versao + '.exe')
    env = dict(os.environ, GOOS='windows', GOARCH='amd64', CGO_ENABLED='0')
    subprocess.run(['go', 'build', '-trimpath', '-ldflags', '-s -w', '-o', saida, '.'],
                   cwd=AQUI, env=env, check=True)
    print('Pronto: ' + saida + ' (' + str(os.path.getsize(saida) // 1024) + ' KB)')


if __name__ == '__main__':
    main()
