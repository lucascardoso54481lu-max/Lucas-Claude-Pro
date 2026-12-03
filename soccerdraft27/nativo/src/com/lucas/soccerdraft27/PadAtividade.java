package com.lucas.soccerdraft27;

import android.hardware.input.InputManager;
import android.os.Bundle;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;

/*
 * 14.2 · Controles físicos (Bluetooth e cabo) direto do Android para o jogo.
 * O WebView do Android não oferece a Gamepad API, então o jogo não "via" o controle: os analógicos não chegavam
 * e os botões chegavam como teclas sem identificação. Esta Activity (filha da MainActivity do Capacitor) recebe
 * os eventos de qualquer controle (Xbox, PlayStation, genéricos como o BSP-D3) e repassa para o jogo, que monta
 * um controle virtual padrão (window.padNativo, em recursos.js).
 */
public class PadAtividade extends MainActivity implements InputManager.InputDeviceListener {
    private WebView wv;
    private final float[] ult = new float[10];
    private InputManager im;

    /* 15.0: quando o controle desliga, dorme ou perde o Bluetooth, o Android não manda "soltei o botão" nem
       "analógico no centro". O jogo ficava com o último estado preso (analógico empurrado, botão apertado) e o foco
       andava e confirmava sozinho, abrindo telas que ninguém escolheu. Agora o jogo é avisado e zera tudo. */
    @Override
    public void onCreate(Bundle b) {
        super.onCreate(b);
        try { im = (InputManager) getSystemService(INPUT_SERVICE); if (im != null) im.registerInputDeviceListener(this, null); } catch (Throwable t) { im = null; }
    }

    @Override
    public void onDestroy() {
        try { if (im != null) im.unregisterInputDeviceListener(this); } catch (Throwable t) { }
        super.onDestroy();
    }

    // app indo para o fundo: nada fica apertado
    @Override
    public void onPause() {
        java.util.Arrays.fill(ult, 0f);
        js("window.padNativo&&padNativo('r',0,0,'',0)");
        super.onPause();
    }

    @Override public void onInputDeviceAdded(int id) { }
    @Override public void onInputDeviceChanged(int id) { }
    @Override
    public void onInputDeviceRemoved(int id) {
        java.util.Arrays.fill(ult, 0f);
        js("window.padNativo&&padNativo('x',0,0,''," + id + ")");
    }

    private WebView web() {
        if (wv == null) wv = acha(getWindow().getDecorView());
        return wv;
    }

    private static WebView acha(View v) {
        if (v instanceof WebView) return (WebView) v;
        if (v instanceof ViewGroup) {
            ViewGroup g = (ViewGroup) v;
            for (int i = 0; i < g.getChildCount(); i++) {
                WebView w = acha(g.getChildAt(i));
                if (w != null) return w;
            }
        }
        return null;
    }

    private static boolean ehControle(int src) {
        return (src & InputDevice.SOURCE_GAMEPAD) == InputDevice.SOURCE_GAMEPAD
            || (src & InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK;
    }

    private static String nome(InputDevice d) {
        if (d == null) return "Controle";
        String n = d.getName() == null ? "Controle" : d.getName();
        n = n.replace("\\", "").replace("'", "").replace("\n", " ");
        return n + " (Vendor: " + Integer.toHexString(d.getVendorId()) + " Product: " + Integer.toHexString(d.getProductId()) + ")";
    }

    private void js(String c) {
        WebView w = web();
        if (w != null) w.evaluateJavascript(c, null);
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        int src = e.getSource(), kc = e.getKeyCode();
        boolean pad = ehControle(src) || KeyEvent.isGamepadButton(kc);
        // direcional de controle também vem como tecla (DPAD); o do teclado/TV continua normal
        if (!pad && (src & InputDevice.SOURCE_DPAD) == InputDevice.SOURCE_DPAD && e.getDevice() != null && ehControle(e.getDevice().getSources())) pad = true;
        if (!pad) return super.dispatchKeyEvent(e);
        if (e.getRepeatCount() == 0 && (e.getAction() == KeyEvent.ACTION_DOWN || e.getAction() == KeyEvent.ACTION_UP)) {
            InputDevice d = e.getDevice();
            js("window.padNativo&&padNativo('k'," + kc + "," + (e.getAction() == KeyEvent.ACTION_DOWN ? 1 : 0) + ",'" + nome(d) + "'," + (d == null ? 0 : d.getId()) + ")");
        }
        return true;
    }

    @Override
    public boolean dispatchGenericMotionEvent(MotionEvent e) {
        if (!ehControle(e.getSource()) || e.getAction() != MotionEvent.ACTION_MOVE) return super.dispatchGenericMotionEvent(e);
        float[] v = new float[] {
            e.getAxisValue(MotionEvent.AXIS_X), e.getAxisValue(MotionEvent.AXIS_Y),
            e.getAxisValue(MotionEvent.AXIS_Z), e.getAxisValue(MotionEvent.AXIS_RZ),
            Math.max(e.getAxisValue(MotionEvent.AXIS_LTRIGGER), e.getAxisValue(MotionEvent.AXIS_BRAKE)),
            Math.max(e.getAxisValue(MotionEvent.AXIS_RTRIGGER), e.getAxisValue(MotionEvent.AXIS_GAS)),
            e.getAxisValue(MotionEvent.AXIS_HAT_X), e.getAxisValue(MotionEvent.AXIS_HAT_Y),
            e.getAxisValue(MotionEvent.AXIS_RX), e.getAxisValue(MotionEvent.AXIS_RY)
        };
        boolean mudou = false;
        for (int i = 0; i < v.length; i++) if (Math.abs(v[i] - ult[i]) > 0.015f) { mudou = true; ult[i] = v[i]; }
        if (mudou) {
            StringBuilder sb = new StringBuilder("window.padNativo&&padNativo('m',[");
            for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(Math.round(v[i] * 1000) / 1000f); }
            InputDevice d = e.getDevice();
            sb.append("],0,'").append(nome(d)).append("',").append(d == null ? 0 : d.getId()).append(")");
            js(sb.toString());
        }
        return true;
    }
}
