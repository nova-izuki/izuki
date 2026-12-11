package com.novaizuki.mobile;

import android.app.Activity;
import android.content.Intent;
import android.media.projection.MediaProjectionManager;
import android.os.Bundle;
import android.util.Base64;
import java.io.File;
import java.io.FileOutputStream;

/**
 * Debug builds only: a test opens this activity to prove the real capture
 * path. It asks Android for the screen, uses the same service as the app, and
 * writes the result to its files folder for the instrumentation test.
 *
 * It is not exported, so another app cannot start it. It ships in the preview
 * APK because that is a debug build, but nothing in the app starts it.
 */
public class ScreenCheckActivity extends Activity {
  private static final int REQ = 8801;
  private long holdMs = 0;

  @Override protected void onCreate(Bundle saved) {
    super.onCreate(saved);
    holdMs = getIntent().getLongExtra("holdMs", 0);
    MediaProjectionManager manager =
        (MediaProjectionManager) getSystemService(MEDIA_PROJECTION_SERVICE);
    startActivityForResult(manager.createScreenCaptureIntent(), REQ);
  }

  @Override protected void onActivityResult(int request, int result, Intent data) {
    if (request != REQ) return;
    if (result != RESULT_OK || data == null) {
      write("{\"ok\":false,\"error\":\"denied\"}", null);
      finish();
      return;
    }
    IzukiScreenShareService.capture(this, result, data, holdMs, (error, image, w, h, ms) -> {
      if (error != null) {
        write("{\"ok\":false,\"error\":\"" + error + "\"}", null);
      } else {
        byte[] jpeg = Base64.decode(image, Base64.DEFAULT);
        write("{\"ok\":true,\"w\":" + w + ",\"h\":" + h + ",\"ms\":" + ms
            + ",\"bytes\":" + jpeg.length + "}", jpeg);
      }
      finish();
    });
  }

  private void write(String json, byte[] jpeg) {
    try {
      File dir = getFilesDir();
      if (jpeg != null) {
        try (FileOutputStream out = new FileOutputStream(new File(dir, "screen-check.jpg"))) {
          out.write(jpeg);
        }
      }
      try (FileOutputStream out = new FileOutputStream(new File(dir, "screen-check.json"))) {
        out.write(json.getBytes("UTF-8"));
      }
    } catch (Exception ignored) { }
  }
}
