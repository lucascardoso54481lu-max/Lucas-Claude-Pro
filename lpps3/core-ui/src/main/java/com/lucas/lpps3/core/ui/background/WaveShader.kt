package com.lucas.lpps3.core.ui.background

import android.graphics.RuntimeShader
import android.os.Build
import androidx.annotation.RequiresApi

/** Ondas em AGSL (Android 13+). */
@RequiresApi(Build.VERSION_CODES.TIRAMISU)
internal class WaveShader {
    val shader = RuntimeShader(SOURCE)

    fun update(width: Float, height: Float, time: Float, color: android.graphics.Color) {
        shader.setFloatUniform("size", width, height)
        shader.setFloatUniform("time", time)
        shader.setColorUniform("base", color)
    }

    private companion object {
        const val SOURCE = """
            uniform float2 size;
            uniform float time;
            layout(color) uniform half4 base;

            half4 main(float2 fragCoord) {
                float2 uv = fragCoord / size;
                half3 col = base.rgb * half(0.45 + 0.55 * (1.0 - uv.y));
                for (int i = 0; i < 3; i++) {
                    float fi = float(i);
                    float y = 0.52 + 0.09 * fi
                        + 0.045 * sin(uv.x * (4.0 + fi * 1.7) + time * (0.30 + 0.12 * fi) + fi * 2.1)
                        + 0.020 * sin(uv.x * (9.0 + fi) - time * 0.5);
                    float line = smoothstep(0.010, 0.0, abs(uv.y - y));
                    col += half3(line * 0.35);
                    col += half3(step(y, uv.y) * 0.035);
                }
                return half4(col, 1.0);
            }
        """
    }
}
