package com.novaizuki.mobile;

import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.PixelFormat;
import android.hardware.display.DisplayManager;
import android.hardware.display.VirtualDisplay;
import android.media.Image;
import android.media.ImageReader;
import android.media.projection.MediaProjection;
import android.media.projection.MediaProjectionManager;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.os.Looper;
import android.os.SystemClock;
import android.util.Base64;
import android.util.DisplayMetrics;
import java.io.ByteArrayOutputStream;

/**
 * One picture of the screen, then stop. Step 1 of Android live screen share.
 *
 * It is a foreground service of type mediaProjection, so Android shows its
 * "Sharing your screen" notification while the projection is open. The person
 * approves Android's own prompt first; nothing is captured before that. The
 * picture is a JPEG at most 720 px on its long side, sent back as base64.
 *
 * This is on purpose a one-shot: no frame is taken after the first, nothing
 * runs in the background, and the projection is released right after the
 * picture. Live mode (at most 1 frame/s) is step 2.
 */
public class IzukiScreenShareService extends Service {
  static final String CHANNEL = "izuki_screen_share";
  static final int NOTIFY = 0x5C22;
  static final String ACTION_STOP = "com.novaizuki.mobile.action.STOP_SCREEN_SHARE";
  private static final String EXTRA_RESULT = "resultCode";
  private static final String EXTRA_DATA = "data";
  private static final String EXTRA_HOLD = "holdMs";

  /** One result. error is "denied", "busy", "failed" or "stopped"; else null. */
  interface Shot {
    void done(String error, String image, int w, int h, long ms);
  }

  private static volatile Shot pending;
  private static volatile boolean running;

  /** True while a projection is open; a second request is refused, not queued. */
  static boolean busy() { return running; }

  static void capture(Context context, int resultCode, Intent data, long holdMs, Shot shot) {
    if (running) { shot.done("busy", null, 0, 0, 0); return; }
    running = true;
    pending = shot;
    Intent i = new Intent(context, IzukiScreenShareService.class);
    i.putExtra(EXTRA_RESULT, resultCode);
    i.putExtra(EXTRA_DATA, data);
    i.putExtra(EXTRA_HOLD, Math.max(0, holdMs));
    if (Build.VERSION.SDK_INT >= 26) context.startForegroundService(i);
    else context.startService(i);
  }

  private MediaProjection projection;
  private VirtualDisplay display;
  private ImageReader reader;
  private HandlerThread thread;
  private long startedAt;
  private long holdMs;
  private boolean finished;
  private final Object lock = new Object();

  @Override public int onStartCommand(Intent intent, int flags, int startId) {
    if (intent == null) { stopSelf(); return START_NOT_STICKY; }
    if (ACTION_STOP.equals(intent.getAction())) { finish("stopped", null, 0, 0, 0); return START_NOT_STICKY; }

    createChannel();
    startedAt = SystemClock.elapsedRealtime();
    holdMs = intent.getLongExtra(EXTRA_HOLD, 0);
    Notification notification = notification();
    if (Build.VERSION.SDK_INT >= 29) {
      startForeground(NOTIFY, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION);
    } else {
      startForeground(NOTIFY, notification);
    }

    int resultCode = intent.getIntExtra(EXTRA_RESULT, Activity.RESULT_CANCELED);
    Intent data = intent.getParcelableExtra(EXTRA_DATA);
    if (resultCode != Activity.RESULT_OK || data == null) {
      finish("denied", null, 0, 0, 0);
      return START_NOT_STICKY;
    }

    MediaProjectionManager manager =
        (MediaProjectionManager) getSystemService(Context.MEDIA_PROJECTION_SERVICE);
    try {
      projection = manager == null ? null : manager.getMediaProjection(resultCode, data);
    } catch (Exception e) {
      projection = null;
    }
    if (projection == null) {
      finish("failed", null, 0, 0, 0);
      return START_NOT_STICKY;
    }

    DisplayMetrics dm = getResources().getDisplayMetrics();
    int screenW = Math.max(1, dm.widthPixels);
    int screenH = Math.max(1, dm.heightPixels);
    float scale = Math.min(1f, 720f / Math.max(screenW, screenH));
    int w = Math.max(1, Math.round(screenW * scale));
    int h = Math.max(1, Math.round(screenH * scale));

    thread = new HandlerThread("izuki-screen");
    thread.start();
    Handler handler = new Handler(thread.getLooper());
    reader = ImageReader.newInstance(w, h, PixelFormat.RGBA_8888, 2);
    reader.setOnImageAvailableListener(this::grab, handler);
    projection.registerCallback(new MediaProjection.Callback() {
      @Override public void onStop() { finish("stopped", null, 0, 0, 0); }
    }, handler);
    try {
      display = projection.createVirtualDisplay(
          "izuki-screen", w, h, dm.densityDpi,
          DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR, reader.getSurface(), null, handler);
    } catch (RuntimeException e) {
      display = null;
    }
    // No display, no frame: end now so the notice and the ask don't hang.
    if (display == null) finish("failed", null, 0, 0, 0);
    return START_NOT_STICKY;
  }

  /** The first frame is the picture; later frames are ignored. */
  private void grab(ImageReader source) {
    Image image = null;
    Bitmap padded = null;
    try {
      image = source.acquireLatestImage();
      if (image == null) return;
      Image.Plane plane = image.getPlanes()[0];
      int pixelStride = plane.getPixelStride();
      int rowStride = plane.getRowStride();
      int w = image.getWidth();
      int h = image.getHeight();
      int rowPadding = rowStride - pixelStride * w;
      int wide = w + Math.max(0, rowPadding / pixelStride);
      padded = Bitmap.createBitmap(wide, h, Bitmap.Config.ARGB_8888);
      padded.copyPixelsFromBuffer(plane.getBuffer());
      Bitmap cut = wide == w ? padded : Bitmap.createBitmap(padded, 0, 0, w, h);
      ByteArrayOutputStream out = new ByteArrayOutputStream();
      cut.compress(Bitmap.CompressFormat.JPEG, 80, out);
      if (cut != padded) cut.recycle();
      String base64 = Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
      finish(null, base64, w, h, SystemClock.elapsedRealtime() - startedAt);
    } catch (Exception e) {
      finish("failed", null, 0, 0, 0);
    } finally {
      if (image != null) image.close();
      if (padded != null) padded.recycle();
    }
  }

  private void finish(String error, String image, int w, int h, long ms) {
    Shot shot;
    synchronized (lock) {
      if (finished) return;
      finished = true;
      shot = pending;
      pending = null;
    }
    final Shot answer = shot;
    final String why = error;
    Handler main = new Handler(Looper.getMainLooper());
    main.post(() -> { if (answer != null) answer.done(why, image, w, h, ms); });
    main.postDelayed(this::shutdown, error == null ? holdMs : 0);
  }

  private void shutdown() {
    try { if (display != null) display.release(); } catch (Exception ignored) { }
    display = null;
    try { if (projection != null) projection.stop(); } catch (Exception ignored) { }
    projection = null;
    try { if (reader != null) reader.close(); } catch (Exception ignored) { }
    reader = null;
    if (thread != null) { thread.quitSafely(); thread = null; }
    try { stopForeground(true); } catch (Exception ignored) { }
    running = false;
    stopSelf();
  }

  private void createChannel() {
    if (Build.VERSION.SDK_INT < 26) return;
    NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
    if (nm == null) return;
    NotificationChannel channel =
        new NotificationChannel(CHANNEL, "Screen pictures", NotificationManager.IMPORTANCE_LOW);
    channel.setDescription("Shows while Izuki looks at one picture of your screen.");
    channel.setShowBadge(false);
    channel.setSound(null, null);
    channel.enableVibration(false);
    nm.createNotificationChannel(channel);
  }

  private Notification notification() {
    Intent stop = new Intent(this, IzukiScreenShareService.class).setAction(ACTION_STOP);
    int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
    PendingIntent pendingStop = PendingIntent.getService(this, 1, stop, flags);
    Notification.Builder b = Build.VERSION.SDK_INT >= 26
        ? new Notification.Builder(this, CHANNEL)
        : new Notification.Builder(this);
    return b.setSmallIcon(android.R.drawable.ic_menu_view)
        .setContentTitle("Sharing your screen")
        .setContentText("Izuki is looking once, then stops.")
        .setOngoing(true)
        .setCategory(Notification.CATEGORY_SERVICE)
        .addAction(new Notification.Action.Builder(null, "Stop sharing", pendingStop).build())
        .build();
  }

  @Override public void onDestroy() {
    if (!finished) finish("stopped", null, 0, 0, 0);
    running = false;
    super.onDestroy();
  }

  @Override public IBinder onBind(Intent intent) { return null; }
}
