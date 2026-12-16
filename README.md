# Catch My Echo

An offline portrait Android game. Record a short run, then play alongside the echo of your dot. Meet a moving echo to borrow its velocity. A fast echo launches you across gaps. A stationary echo can hold a pressure plate.

## Play the campaign

Download the `catch-my-echo-0.6.0-debug` artifact from the Android prototype workflow, extract the APK and install it on an Android 8.0 or newer device with an up-to-date Android System WebView. The prototype includes English and Czech. Switch language from the room menu. The 33 rooms unlock in order. Your current run, revealed hints and best times are stored on the device.

1. Tap **Record route**. In the first room, wait one second, then drag upwards to run toward the gap. Lift your thumb to brake on the near bank. Tap **Finish recording**.
2. Tap **Play with echo** and move immediately. Stop just short of the edge and let the ring catch you. The path on the left also reaches the exit.
3. In **Hold the Door**, record a wait on the diamond plate. In **Pulse Run**, record a brief wait, then follow the arrows up the wide right bank and turn left toward the beacon. The patrol stays clear of that bank. A well-timed echo jump through the middle is a shorter route.

Each room allows an initial attempt and three retries in a campaign run. A gap or hazard hit in either phase uses an attempt. On a playback retry you can keep the echo or record again. After a fourth failure you can watch a seven-second Horistum house ad to earn one more attempt in the same room, or explicitly restart at room 1. A further failure offers the same choice. The pilot plays the bundled Angler to Angler video offline. Closing the ad early, leaving the app or a playback error leaves the choice open. Earned attempts and records survive relaunch. Revisiting a room or relaunching the app keeps its retry count. Closing the app keeps your current room. Each room has three progressively more detailed hints per run. Open Hints, then explicitly reveal one. Reopening the sheet or rereading a hint is free.

Orange arrow pads launch in the indicated direction. Turquoise fields pull the dot even when you lift your thumb. In some rooms a small cross opens a cracked wall for the current recording or playback. Opening a menu freezes the room clock.

The dot has 50 silent cartoons lasting 1.5–2 seconds, split into 25 wins and 25 losses. Each pool plays in shuffled order and exhausts all 25 before starting a new cycle. The next cycle also avoids the most recent 12 cartoons in that pool. The device remembers both pools across app restarts and campaign resets. The score and next action are available immediately. Devices requesting reduced motion show the final pose.

## Local scores

Enter a nickname in the room menu to save future wins under that name. A guest can sign their most recent win from the result card or nickname screen. Multiple players can use the same phone and campaign. The local leaderboard adds each player's best score in each room. Earlier anonymous scores remain in device records.

Completing playback saves the most recent score, the personal best score and the fastest time for that room. The device total sums the best score in each room across all players, so replaying a room can improve its contribution. Existing time-only saves retain their times. New scores start with the first measured win.

Points = round(500 × shortest verified distance / actual distance + 500 × fastest verified time / actual time). A benchmark performance earns 1,000 points. Players can exceed that by finding a better route. Measure the live dot's swept distance to its exact exit contact and elapsed simulation time, including waits during the winning playback. Recording, hints and pauses are outside the measurement.

The route and time targets come from separate successful replays in each room. The offline search tests alternate walking corridors on a quarter-tile grid, the secret route, timed inputs and waypoint changes, using the same physics engine as the APK. These are best-known targets, with no claim of a global continuous optimum. Run `node scripts/score-routes.mjs` to reproduce them or add `--optimize` to search for improvements.

## Develop and verify

The Activity serves bundled HTML, CSS and JavaScript from local assets. The APK requires no network permission. The fixed-step engine and level layouts live in `app/src/main/assets`. [Part 1 · Dot, echo and room physics](docs/01-dot-and-room-physics.md)

- Run the simulation tests with `node --test` (Node 22+).
- To try the same controls in a browser, run `python3 -m http.server 8000 --directory app/src/main/assets` and open `http://localhost:8000`. A mouse drag or arrow keys also work.
- To build the APK, install JDK 17+, Android SDK Platform 35 and Build Tools 35.0.0. Set `ANDROID_HOME` and run `bash scripts/build-apk.sh` from the repository. The result is `build/catch-my-echo-0.6.0-debug.apk`.
- With an English-language emulator running and `adb` on PATH, run `node scripts/smoke-android.mjs` to install and exercise the APK. CI runs both test suites.
- Local debug builds reuse the SDK debug key. A fresh CI runner generates its own debug key. Android requires the same signer for an in-place update. Uninstalling a differently signed prototype clears local progress.
