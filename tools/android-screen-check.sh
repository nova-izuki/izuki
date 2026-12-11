#!/usr/bin/env bash
# Step 1 screen capture, proven on a real Android system image:
#   1. The app and its instrumentation test install.
#   2. PROJECT_MEDIA is granted with adb, so Android's consent prompt needs no
#      person in CI (this is the same grant a person gives with "Start now").
#   3. The test takes one picture through the real MediaProjection service,
#      checks the JPEG is at most 720 px, sees "Sharing your screen" while the
#      projection is open, and sees it gone after the service stops.
#   4. Capture time is measured by the service and printed with the result.
# Usage: android-screen-check.sh <app.apk> <androidTest.apk>
set -u
apk="$1"
testapk="$2"
package=com.novaizuki.mobile
fail() { echo "SCREEN CHECK FAILED: $*" >&2; exit 1; }

adb install "$apk" || fail "the app did not install"
adb install "$testapk" || fail "the screen test did not install"

# Only for CI: a person sees Android's own "Start now?" prompt and taps it.
adb shell appops set "$package" PROJECT_MEDIA allow || fail "could not grant PROJECT_MEDIA"

out=$(adb shell am instrument -w \
  -e class com.novaizuki.mobile.ScreenCheckTest \
  "$package.test/androidx.test.runner.AndroidJUnitRunner")
echo "$out"
echo "$out" | grep -q "OK (1 test)" || fail "the screen capture test did not pass"
result=$(adb shell run-as "$package" cat files/screen-check.json 2>/dev/null | tr -d '')
echo "capture: $result"
ms=$(printf '%s' "$result" | grep -o '"ms":[0-9]*' | cut -d: -f2)
[ -n "$ms" ] || fail "the result has no capture time"
echo "OK: one JPEG at most 720p in ${ms} ms, with the sharing notification shown and then gone."
