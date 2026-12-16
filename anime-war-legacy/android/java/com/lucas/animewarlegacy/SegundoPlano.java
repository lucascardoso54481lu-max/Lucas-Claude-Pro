package com.lucas.animewarlegacy;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

/**
 * Segundo plano: enquanto o jogo está fora da tela, este serviço fica em primeiro plano
 * (com uma notificação) para o Android não congelar nem fechar o app, e a partida continua.
 * Liga quando o jogo sai da tela e desliga quando ele volta.
 */
public class SegundoPlano extends Service {
    private static final String CANAL = "segundo_plano";
    private static final int ID = 7;
    private PowerManager.WakeLock trava;

    static void ligar(Context c) {
        Intent i = new Intent(c, SegundoPlano.class);
        try {
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i);
            else c.startService(i);
        } catch (Exception e) { /* o sistema não deixou: o jogo só pausa, como antes */ }
    }

    static void desligar(Context c) {
        try { c.stopService(new Intent(c, SegundoPlano.class)); } catch (Exception e) { /* */ }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            NotificationChannel canal = new NotificationChannel(CANAL, "Jogo em segundo plano", NotificationManager.IMPORTANCE_LOW);
            canal.setShowBadge(false);
            nm.createNotificationChannel(canal);
            b = new Notification.Builder(this, CANAL);
        } else {
            b = new Notification.Builder(this);
        }
        Intent abrir = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(this, 0, abrir,
            PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0));
        Notification n = b.setContentTitle("Anime War Legacy")
            .setContentText("O jogo continua rodando. Toque para voltar.")
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentIntent(pi)
            .setOngoing(true)
            .build();
        try {
            if (Build.VERSION.SDK_INT >= 34) startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
            else startForeground(ID, n);
        } catch (Exception e) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if (trava == null) {
            PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
            trava = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "awl:segundoplano");
            trava.acquire(3 * 60 * 60 * 1000L); // no máximo 3 h seguidas
        }
        return START_NOT_STICKY;
    }

    @Override
    public void onDestroy() {
        if (trava != null && trava.isHeld()) trava.release();
        trava = null;
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}
