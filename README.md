# Catch My Echo

An offline portrait Android game. Record a short run, then play alongside the echo of your dot. Meet a moving echo to borrow its velocity. A fast echo launches you across gaps. A stationary echo can hold a pressure plate.

## Play the campaign

Download the `catch-my-echo-0.2.0-debug` artifact from the Android prototype workflow, extract the APK and install it on an Android 8.0 or newer device with an up-to-date Android System WebView. The prototype includes English and Czech. Switch language from the room menu. The 33 rooms unlock in order. Your current run, revealed hints and best times are stored on the device.

1. Tap **Record route**. In the first room, wait one second, then drag upwards to run toward the gap. Lift your thumb to brake on the near bank. Tap **Finish recording**.
2. Tap **Play with echo** and move immediately. Stop just short of the edge and let the ring catch you. The path on the left also reaches the exit.
3. In **Hold the Door**, record a wait on the diamond plate. In **Pulse Run**, combine a jump with a timed crossing past the moving hazard.

A gap or hazard hit during recording or playback restarts the campaign in room 1. Best times survive and previously visited rooms must be unlocked again. Closing the app keeps your current room. Each room has three progressively more detailed hints per run. Open Hints, then explicitly reveal one. Reopening the sheet or rereading a hint is free.

Orange arrow pads launch in the indicated direction. Turquoise fields pull the dot even when you lift your thumb. In some rooms a small cross opens a cracked wall for the current recording or playback. Opening a menu freezes the room clock.

## Develop and verify

The Activity serves bundled HTML, CSS and JavaScript from local assets. The APK requires no network permission. The fixed-step engine and level layouts live in `app/src/main/assets`. [Part 1 · Dot, echo and room physics](docs/01-dot-and-room-physics.md)

- Run the simulation tests with `node --test` (Node 22+).
- To try the same controls in a browser, run `python3 -m http.server 8000 --directory app/src/main/assets` and open `http://localhost:8000`. A mouse drag or arrow keys also work.
- To build the APK, install JDK 17+, Android SDK Platform 35 and Build Tools 35.0.0. Set `ANDROID_HOME` and run `bash scripts/build-apk.sh` from the repository. The result is `build/catch-my-echo-0.2.0-debug.apk`.
- With an English-language emulator running and `adb` on PATH, run `node scripts/smoke-android.mjs` to install and exercise the APK. CI runs both test suites.
- Local debug builds reuse the SDK debug key. A fresh CI runner generates its own debug key. Android requires the same signer for an in-place update. Uninstalling a differently signed prototype clears local progress.
