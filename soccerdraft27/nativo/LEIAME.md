# Código nativo dos controles (14.2)

O WebView do Android não oferece a Gamepad API, então o jogo não via os controles físicos.
`PadAtividade` (filha da `MainActivity` do Capacitor) recebe os botões e analógicos de qualquer controle
e chama `window.padNativo(...)` no jogo (ver `www/js/recursos.js`).

O `build_apk.py` coloca `classes2.dex` no APK e troca a Activity de entrada no AndroidManifest
(`MainActivity` → `PadAtividade`, mesmo tamanho de nome).

Para recompilar o `classes2.dex`:

    javac -source 8 -target 8 -bootclasspath $ANDROID_SDK/platforms/android-35/android.jar -d out stub/com/lucas/soccerdraft27/MainActivity.java src/com/lucas/soccerdraft27/PadAtividade.java
    java -cp $ANDROID_SDK/build-tools/35.0.0/lib/d8.jar com.android.tools.r8.D8 --min-api 24 --lib $ANDROID_SDK/platforms/android-35/android.jar --classpath out --output dex out/com/lucas/soccerdraft27/PadAtividade.class
    cp dex/classes.dex classes2.dex

(o `stub/MainActivity.java` serve só para compilar; a de verdade já está no `classes.dex` do APK base.)

15.0: `PadAtividade` também implementa `InputManager.InputDeviceListener` (controle removido → `padNativo('x')`) e avisa o jogo em `onPause` (`padNativo('r')`). Continua uma classe só (sem classes internas), então o comando do d8 acima não muda.
