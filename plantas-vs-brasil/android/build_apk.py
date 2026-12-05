#!/usr/bin/env python3
"""Gera o APK assinado de Plantas versus Brasil, sem Gradle (só as build-tools do Android SDK).

Uso:
    python3 android/build_apk.py --chave /caminho/PlantasVsBrasil_chave_assinatura.md

Antes de cada atualização, aumente versionCode (e versionName) em android/versao.json.
O APK sai em releases/PlantasVsBrasil_<versão>.apk.

Com --experimental gera um APK SEPARADO da amostra da arte nova (experimental/arte-nova.html):
outro aplicativo (com.lucas.plantasvsbrasil.artenova, nome "Arte Nova (teste)"), que instala
ao lado do jogo sem tocar nele nem no progresso salvo. Sai em experimental/.
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile

AQUI = os.path.dirname(os.path.abspath(__file__))
PROJETO = os.path.dirname(AQUI)
BUILD = os.path.join(AQUI, 'build')
MIN_SDK = 24
ALVO_SDK = 35


def achar_sdk():
    for c in (os.environ.get('ANDROID_HOME'), os.environ.get('ANDROID_SDK_ROOT'), '/opt/android-sdk'):
        if c and os.path.isdir(os.path.join(c, 'build-tools')):
            return c
    sys.exit('Android SDK não encontrado (defina ANDROID_HOME).')


def rodar(*cmd, **kw):
    print('  $', ' '.join(os.path.basename(c) if i == 0 else c for i, c in enumerate(cmd))[:160])
    subprocess.run(cmd, check=True, **kw)


def ler_chave(caminho, pasta):
    """Aceita o .md com os blocos PEM (chave + certificado) ou um .pem com os dois."""
    texto = open(caminho, encoding='utf-8').read()
    chave = re.search(r'-----BEGIN (?:RSA )?PRIVATE KEY-----.+?-----END (?:RSA )?PRIVATE KEY-----', texto, re.S)
    cert = re.search(r'-----BEGIN CERTIFICATE-----.+?-----END CERTIFICATE-----', texto, re.S)
    if not chave or not cert:
        sys.exit('O arquivo da chave precisa ter a chave privada e o certificado em PEM.')
    pem = os.path.join(pasta, 'chave.pem')
    crt = os.path.join(pasta, 'cert.pem')
    pk8 = os.path.join(pasta, 'chave.pk8')
    with open(pem, 'w') as f:
        f.write(chave.group(0) + '\n')
    with open(crt, 'w') as f:
        f.write(cert.group(0) + '\n')
    os.chmod(pem, 0o600)
    subprocess.run(['openssl', 'pkcs8', '-topk8', '-nocrypt', '-in', pem, '-outform', 'DER', '-out', pk8], check=True)
    impressao = subprocess.run(['openssl', 'x509', '-in', crt, '-noout', '-fingerprint', '-sha256'],
                               check=True, capture_output=True, text=True).stdout
    impressao = impressao.split('=', 1)[1].strip().replace(':', '').lower()
    return pk8, crt, impressao


def preparar_www(destino):
    """index.html com as fontes dentro do APK (funciona offline)."""
    rodar('node', os.path.join(PROJETO, 'build.js'))
    html = open(os.path.join(PROJETO, 'index.html'), encoding='utf-8').read()
    fontes_css = (
        '<style>\n'
        "@font-face { font-family: 'Chewy'; font-style: normal; font-weight: 400; font-display: swap;"
        " src: url(fontes/chewy.woff2) format('woff2'); }\n"
        "@font-face { font-family: 'Lilita One'; font-style: normal; font-weight: 400; font-display: swap;"
        " src: url(fontes/lilita-one.woff2) format('woff2'); }\n"
        "@font-face { font-family: 'Nunito'; font-style: normal; font-weight: 200 1000; font-display: swap;"
        " src: url(fontes/nunito.woff2) format('woff2'); }\n"
        '</style>'
    )
    novo, n = re.subn(r'<link rel="preconnect"[^>]*>\s*<link rel="preconnect"[^>]*>\s*<link href="https://fonts\.googleapis\.com[^>]*>',
                      fontes_css, html)
    if n != 1:
        sys.exit('Não achei o <link> das Google Fonts no index.html.')
    os.makedirs(os.path.join(destino, 'fontes'), exist_ok=True)
    with open(os.path.join(destino, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(novo)
    for nome in os.listdir(os.path.join(AQUI, 'fontes')):
        shutil.copy(os.path.join(AQUI, 'fontes', nome), os.path.join(destino, 'fontes', nome))


def preparar_www_experimental(destino):
    """A amostra da arte nova já é um arquivo só, com as fontes dentro."""
    rodar('node', os.path.join(PROJETO, 'experimental', 'build.js'))
    os.makedirs(destino, exist_ok=True)
    shutil.copy(os.path.join(PROJETO, 'experimental', 'arte-nova.html'), os.path.join(destino, 'index.html'))


def res_experimental():
    """Cópia dos recursos com outro nome de aplicativo."""
    res = os.path.join(BUILD, 'res_exp')
    shutil.copytree(os.path.join(AQUI, 'res'), res)
    arq = os.path.join(res, 'values', 'strings.xml')
    texto = open(arq, encoding='utf-8').read().replace('>Plantas vs Brasil<', '>Arte Nova (teste)<')
    open(arq, 'w', encoding='utf-8').write(texto)
    return res


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--chave', default=os.environ.get('PVB_CHAVE'), help='arquivo .md da chave de assinatura')
    ap.add_argument('--saida', default=os.path.join(PROJETO, 'releases'))
    ap.add_argument('--sobrescrever', action='store_true', help='permite refazer um APK de versão já gerada')
    ap.add_argument('--experimental', action='store_true', help='APK separado da amostra da arte nova')
    args = ap.parse_args()
    if not args.chave or not os.path.isfile(args.chave):
        sys.exit('Informe o arquivo da chave: --chave PlantasVsBrasil_chave_assinatura.md')

    versao = json.load(open(os.path.join(AQUI, 'versao.json')))
    codigo, nome = int(versao['versionCode']), str(versao['versionName'])
    apk_final = os.path.join(args.saida, f'PlantasVsBrasil_{nome}.apk')
    if args.experimental:
        codigo, nome = 1, 'arte-nova-teste'
        args.saida = os.path.join(PROJETO, 'experimental')
        apk_final = os.path.join(args.saida, 'PlantasVsBrasil_ArteNova_teste.apk')
        args.sobrescrever = True
    if os.path.exists(apk_final) and not args.sobrescrever:
        sys.exit(f'{os.path.basename(apk_final)} já existe. Aumente a versão em android/versao.json.')

    sdk = achar_sdk()
    bt = os.path.join(sdk, 'build-tools', sorted(os.listdir(os.path.join(sdk, 'build-tools')))[-1])
    android_jar = os.path.join(sdk, 'platforms', f'android-{ALVO_SDK}', 'android.jar')
    if not os.path.isfile(android_jar):
        sys.exit(f'Falta a plataforma android-{ALVO_SDK} no SDK.')

    shutil.rmtree(BUILD, ignore_errors=True)
    os.makedirs(BUILD)
    segredo = tempfile.mkdtemp(prefix='pvb-chave-')
    try:
        pk8, crt, impressao = ler_chave(args.chave, segredo)
        esperado = open(os.path.join(AQUI, 'certificado-sha256.txt')).read().strip().lower()
        if impressao != esperado:
            sys.exit('Esta chave NÃO é a do jogo (impressão digital diferente). '
                     'Um APK assinado com ela não instalaria por cima da versão atual.')

        print(f'Plantas versus Brasil {nome} (versionCode {codigo})')
        assets = os.path.join(BUILD, 'assets', 'www')
        if args.experimental:
            preparar_www_experimental(assets)
        else:
            preparar_www(assets)

        res_zip = os.path.join(BUILD, 'res.zip')
        rodar(os.path.join(bt, 'aapt2'), 'compile', '--dir', res_experimental() if args.experimental else os.path.join(AQUI, 'res'), '-o', res_zip)
        gen = os.path.join(BUILD, 'gen')
        base = os.path.join(BUILD, 'base.apk')
        rodar(os.path.join(bt, 'aapt2'), 'link', '-o', base, '-I', android_jar,
              '--manifest', os.path.join(AQUI, 'AndroidManifest.xml'),
              '-A', os.path.join(BUILD, 'assets'),
              '--min-sdk-version', str(MIN_SDK), '--target-sdk-version', str(ALVO_SDK),
              '--version-code', str(codigo), '--version-name', nome,
              '--java', gen, res_zip,
              *(['--rename-manifest-package', 'com.lucas.plantasvsbrasil.artenova'] if args.experimental else []))

        classes = os.path.join(BUILD, 'classes')
        fontes = [os.path.join(r, f) for d in (os.path.join(AQUI, 'java'), gen)
                  for r, _, fs in os.walk(d) for f in fs if f.endswith('.java')]
        rodar('javac', '-nowarn', '-source', '11', '-target', '11', '-encoding', 'UTF-8',
              '-classpath', android_jar, '-d', classes, *fontes,
              stderr=subprocess.DEVNULL)
        dex = os.path.join(BUILD, 'dex')
        os.makedirs(dex)
        arquivos_class = [os.path.join(r, f) for r, _, fs in os.walk(classes) for f in fs if f.endswith('.class')]
        rodar(os.path.join(bt, 'd8'), '--release', '--min-api', str(MIN_SDK), '--lib', android_jar,
              '--output', dex, *arquivos_class)

        with zipfile.ZipFile(base, 'a', zipfile.ZIP_DEFLATED) as z:
            z.write(os.path.join(dex, 'classes.dex'), 'classes.dex')
        alinhado = os.path.join(BUILD, 'alinhado.apk')
        rodar(os.path.join(bt, 'zipalign'), '-p', '-f', '4', base, alinhado)

        os.makedirs(args.saida, exist_ok=True)
        rodar(os.path.join(bt, 'apksigner'), 'sign', '--key', pk8, '--cert', crt,
              '--min-sdk-version', str(MIN_SDK), '--out', apk_final, alinhado)
        rodar(os.path.join(bt, 'apksigner'), 'verify', '--min-sdk-version', str(MIN_SDK), apk_final)
        idsig = apk_final + '.idsig'
        if os.path.exists(idsig):
            os.remove(idsig)
    finally:
        shutil.rmtree(segredo, ignore_errors=True)
    print(f'\nPronto: {apk_final} ({os.path.getsize(apk_final) // 1024} KB)')


if __name__ == '__main__':
    main()
