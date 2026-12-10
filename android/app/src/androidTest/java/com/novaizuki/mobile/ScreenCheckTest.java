package com.novaizuki.mobile;

import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import android.app.Notification;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.service.notification.StatusBarNotification;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import org.junit.Test;
import org.junit.runner.RunWith;

/**
 * Proves step 1 on a real Android system image: one JPEG frame at most 720 px,
 * the "Sharing your screen" notification while it is open, then gone.
 * The caller grants PROJECT_MEDIA with adb so Android's prompt needs no person.
 */
@RunWith(AndroidJUnit4.class)
public class ScreenCheckTest {
  private static final long HOLD = 8000;

  @Test public void onePictureAndAVisibleNotification() throws Exception {
    Context c = InstrumentationRegistry.getInstrumentation().getTargetContext();
    File json = new File(c.getFilesDir(), "screen-check.json");
    File jpg = new File(c.getFilesDir(), "screen-check.jpg");
    if (json.exists()) json.delete();
    if (jpg.exists()) jpg.delete();

    Intent i = new Intent(c, ScreenCheckActivity.class)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        .putExtra("holdMs", HOLD);
    InstrumentationRegistry.getInstrumentation().startActivitySync(i);

    long end = System.currentTimeMillis() + 25000;
    while (!json.exists() && System.currentTimeMillis() < end) Thread.sleep(250);
    assertTrue("the capture did not finish", json.exists());

    String text = read(json);
    assertTrue("no picture: " + text, text.contains("\"ok\":true"));
    int w = number(text, "w"), h = number(text, "h"), bytes = number(text, "bytes");
    assertTrue("empty JPEG: " + text, bytes > 1000);
    assertTrue("the picture is wider than 720: " + w, w > 0 && w <= 720);
    assertTrue("the picture is taller than 720: " + h, h > 0 && h <= 720);
    assertTrue("no capture time was measured: " + text, jsonContains(text, "ms"));
    assertTrue("the file is not a JPEG", isJpeg(jpg));

    NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
    Thread.sleep(600);
    assertTrue("no “Sharing your screen” notification", shows(nm));
    Thread.sleep(HOLD + 1500);
    assertFalse("the notification stayed after the picture", shows(nm));
  }

  private static boolean shows(NotificationManager nm) {
    for (StatusBarNotification sbn : nm.getActiveNotifications()) {
      Notification n = sbn.getNotification();
      CharSequence title = n.extras.getCharSequence(Notification.EXTRA_TITLE);
      if (title != null && "Sharing your screen".contentEquals(title)) return true;
    }
    return false;
  }

  private static boolean isJpeg(File f) throws IOException {
    if (!f.isFile() || f.length() < 4) return false;
    try (FileInputStream in = new FileInputStream(f)) {
      return in.read() == 0xFF && in.read() == 0xD8;
    }
  }

  private static String read(File f) throws IOException {
    try (FileInputStream in = new FileInputStream(f)) {
      ByteArrayOutputStream out = new ByteArrayOutputStream();
      byte[] buf = new byte[4096];
      int n;
      while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
      return out.toString("UTF-8");
    }
  }

  private static int number(String json, String key) {
    java.util.regex.Matcher m =
        java.util.regex.Pattern.compile("\"" + key + "\":(\\d+)").matcher(json);
    return m.find() ? Integer.parseInt(m.group(1)) : -1;
  }

  private static boolean jsonContains(String json, String key) {
    return json.contains("\"" + key + "\":");
  }
}
