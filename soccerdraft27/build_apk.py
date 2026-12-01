#!/usr/bin/env python3
"""Gera o APK de uma nova versão do SoccerDraft 27 a partir do APK base, como ATUALIZAÇÃO.

O app é um Capacitor: o jogo inteiro está em assets/public (a pasta www/ deste repositório). Para não perder
o progresso de quem já tem o jogo instalado, a atualização precisa manter:
  - o mesmo pacote (com.lucas.soccerdraft27);
  - a mesma chave de assinatura (a chave NÃO fica no repositório; passe os arquivos com --key/--cert);
  - um versionCode MAIOR que o instalado.
Os saves ficam no armazenamento do WebView (chaves sd27_*), que o Android mantém na atualização.

Uso:
  python3 build_apk.py --code 25 --name "Beta 10.3" --key chave.pk8 --cert cert.pem --out SoccerDraft27_Beta_10.3.apk

O nome da versão precisa ter o mesmo tamanho do nome no APK base ("Beta 10.2" = 9 caracteres), porque ele é
trocado no lugar dentro do AndroidManifest binário. Ex.: "Beta 10.3", "Beta 11.0", "Beta 12.0".
"""
import argparse, os, struct, subprocess, sys, tempfile, zipfile

AQUI = os.path.dirname(os.path.abspath(__file__))
BT = os.environ.get('BUILD_TOOLS', '/opt/android-sdk/build-tools/35.0.0')


def patch_manifest(data, code, nome):
    """Troca versionCode e versionName no AndroidManifest.xml binário (AXML)."""
    data = bytearray(data)
    # string pool logo depois do cabeçalho do arquivo (8 bytes)
    sp = 8
    t, hs, sz = struct.unpack_from('<HHI', data, sp)
    assert t == 0x0001, 'string pool não encontrado'
    n, ns, flags, s_off, st_off = struct.unpack_from('<IIIII', data, sp + 8)
    utf8 = bool(flags & 0x100)
    offs = struct.unpack_from('<%dI' % n, data, sp + hs)
    base = sp + s_off

    def ler(i):
        o = base + offs[i]
        if utf8:
            l1 = data[o]; o += 2 if l1 & 0x80 else 1
            l2 = data[o]; o2 = o + (2 if l2 & 0x80 else 1)
            if l2 & 0x80: l2 = ((l2 & 0x7f) << 8) | data[o + 1]
            return data[o2:o2 + l2].decode('utf8'), o2, l2, 'utf8'
        l = struct.unpack_from('<H', data, o)[0]; o += 2
        return data[o:o + l * 2].decode('utf-16le'), o, l, 'utf16'

    strs = [ler(i)[0] for i in range(n)]
    i_code, i_name = strs.index('versionCode'), strs.index('versionName')
    # percorre os elementos e acha o <manifest>
    p = sp + sz
    feito = set()
    while p < len(data):
        t, hs, sz = struct.unpack_from('<HHI', data, p)
        if t == 0x0102:  # START_ELEMENT
            nome_el = struct.unpack_from('<I', data, p + 20)[0]
            a_start, a_size, a_count = struct.unpack_from('<HHH', data, p + 24)
            if strs[nome_el] == 'manifest':
                for k in range(a_count):
                    a = p + 16 + a_start + k * a_size
                    _ns, an, raw, _s, _r, dtype, val = struct.unpack_from('<IIIHBBI', data, a)
                    if an == i_code:
                        assert dtype in (0x10, 0x11)
                        print('versionCode %d -> %d' % (val, code))
                        struct.pack_into('<I', data, a + 16, code); feito.add('code')
                    elif an == i_name:
                        idx = raw if raw != 0xFFFFFFFF else val
                        velho, o, l, enc = ler(idx)
                        novo = nome.encode('utf8' if enc == 'utf8' else 'utf-16le')
                        if len(nome) != l:
                            sys.exit('O nome da versão precisa ter %d caracteres (o base é "%s")' % (l, velho))
                        data[o:o + len(novo)] = novo
                        print('versionName "%s" -> "%s"' % (velho, nome)); feito.add('name')
                break
        p += sz
    assert feito == {'code', 'name'}, 'versionCode/versionName não encontrados'
    # 14.2: a Activity de entrada passa a ser a PadAtividade (filha da MainActivity, em nativo/classes2.dex),
    # que entrega os controles físicos ao jogo. Mesmo tamanho de nome: troca no lugar dentro do string pool.
    for i in range(n):
        txt, o, l, enc = ler(i)
        if txt == 'com.lucas.soccerdraft27.MainActivity':
            novo = 'com.lucas.soccerdraft27.PadAtividade'.encode('utf8' if enc == 'utf8' else 'utf-16le')
            data[o:o + len(novo)] = novo; print('Activity de entrada -> PadAtividade'); feito.add('act')
    assert 'act' in feito, 'MainActivity não encontrada no manifest'
    return bytes(data)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default=os.path.join(AQUI, 'base', 'SoccerDraft27_Beta_10.2.apk'))
    ap.add_argument('--www', default=os.path.join(AQUI, 'www'))
    ap.add_argument('--code', type=int, required=True)
    ap.add_argument('--name', required=True)
    ap.add_argument('--key', required=True, help='chave privada PKCS#8 (DER)')
    ap.add_argument('--cert', required=True, help='certificado X.509 (PEM ou DER)')
    ap.add_argument('--out', required=True)
    ap.add_argument('--res', default=os.path.join(AQUI, 'icone', 'res'), help='PNGs do ícone que substituem os de res/ (mesmo nome)')
    a = ap.parse_args()
    # 12.5: ícone do app (res/<nome>.png do APK base trocados pelos da pasta icone/res)
    icones = {}
    if a.res and os.path.isdir(a.res):
        for f in os.listdir(a.res):
            if f.endswith('.png'): icones['res/' + f] = os.path.join(a.res, f)

    www = {}
    for raiz, _, arqs in os.walk(a.www):
        for f in arqs:
            cam = os.path.join(raiz, f)
            www['assets/public/' + os.path.relpath(cam, a.www).replace(os.sep, '/')] = cam
    tmp = tempfile.mkdtemp()
    cru = os.path.join(tmp, 'cru.apk'); ali = os.path.join(tmp, 'alinhado.apk')
    with zipfile.ZipFile(a.base) as zi, zipfile.ZipFile(cru, 'w') as zo:
        nomes = set()
        for info in zi.infolist():
            nm = info.filename
            if nm.startswith('META-INF/') and nm.split('.')[-1] in ('SF', 'RSA', 'DSA', 'EC', 'MF'):
                continue   # assinatura v1 antiga (o base não tem, mas por garantia)
            if nm.startswith('assets/public/') and nm not in www:
                print('removido (não existe mais no www):', nm); continue
            dados = zi.read(nm)
            if nm == 'AndroidManifest.xml':
                dados = patch_manifest(dados, a.code, a.name)
            elif nm in www:
                dados = open(www[nm], 'rb').read()
            elif nm in icones:
                dados = open(icones[nm], 'rb').read(); print('ícone:', nm)
            novo = zipfile.ZipInfo(nm, date_time=info.date_time)
            novo.compress_type = info.compress_type; novo.external_attr = info.external_attr
            zo.writestr(novo, dados); nomes.add(nm)
        # 14.2: código nativo dos controles (classes2.dex)
        dex2 = os.path.join(AQUI, 'nativo', 'classes2.dex')
        if os.path.exists(dex2) and 'classes2.dex' not in nomes:
            zo.write(dex2, 'classes2.dex', compress_type=zipfile.ZIP_DEFLATED); print('novo arquivo: classes2.dex (controles)')
        for nm, cam in sorted(www.items()):
            if nm not in nomes:
                print('novo arquivo:', nm)
                zo.write(cam, nm, compress_type=zipfile.ZIP_DEFLATED)
    subprocess.check_call([os.path.join(BT, 'zipalign'), '-f', '-p', '4', cru, ali])
    subprocess.check_call([os.path.join(BT, 'apksigner'), 'sign', '--key', a.key, '--cert', a.cert,
                           '--v1-signing-enabled', 'false', '--v2-signing-enabled', 'true', '--v3-signing-enabled', 'false',
                           '--out', a.out, ali])
    subprocess.check_call([os.path.join(BT, 'apksigner'), 'verify', '--print-certs', a.out])
    print('OK:', a.out)


if __name__ == '__main__':
    main()
