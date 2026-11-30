# O banco e as configurações guardam o nome dos enums (ex.: GameSystem, BackgroundColor).
-keepclassmembers enum com.lucas.lpps3.** { *; }

# Motor libretro: o código nativo acessa classes, campos e métodos Java pelo nome (JNI).
-keep class com.swordfish.libretrodroid.** { *; }
