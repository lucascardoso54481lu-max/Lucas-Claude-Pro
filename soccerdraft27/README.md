# SoccerDraft 27

Jogo de futebol (Draft, Manager, Carreira, Amistoso e Arena) em HTML/JS dentro de um app Capacitor para Android.

- `www/`: o jogo (é o `assets/public` do APK). O motor da partida está em `www/js/campo.js`.
- `base/SoccerDraft27_Beta_10.2.apk`: APK base. O app nativo (Capacitor) é reaproveitado dele.
- `releases/`: APKs prontos de cada versão.
- `build_apk.py`: gera o APK de uma nova versão.

## Versões são ATUALIZAÇÕES

Quem já tem o jogo não pode perder o progresso. Toda versão nova:

- mantém o pacote `com.lucas.soccerdraft27`;
- é assinada com a **mesma chave** da Beta 7.2 em diante (a chave **não** fica no repositório);
- sobe o `versionCode` (Beta 10.2 = 24, Beta 10.3 = 25, Beta 11.0 = 26, Beta 11.1 = 27, Beta 11.2 = 28, Beta 11.3 = 29, ...);
- não renomeia nem apaga os saves do aparelho (chaves `sd27_*` no armazenamento do WebView). Se o formato de um
  save mudar, o dado antigo é convertido para o novo.

A numeração segue: 10.3, 11.0, 11.1, 11.2, 11.3, 12.0, ...

## Gerar o APK

```bash
openssl pkcs8 -topk8 -nocrypt -in chave.pem -outform DER -out chave.pk8
python3 build_apk.py --code 25 --name "Beta 10.3" --key chave.pk8 --cert cert.pem --out SoccerDraft27_Beta_10.3.apk
```

Antes, atualize `VERSAO` em `www/js/jogo.js` e as Novidades em `www/js/recursos.js`.
