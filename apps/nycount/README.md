# New Year Countdown — Bangle.js 2

A fullscreen Bangle.js 2 countdown face targeting the next January 1 at local midnight. The face emphasizes a large seconds readout: while at least one hour remains, the upper line shows hours and minutes; below an hour it shows minutes; below a minute only the large seconds remain. At midnight it switches to elapsed time, showing cumulative seconds, minutes, and decimal years from the boundary, with ten fireworks frames (up to 900 ms). The app does not draw widgets so the face can use the complete display. Press the button to open the launcher.

## App Loader packaging

`metadata.json` is for the BangleApps App Loader; its storage entry installs `app.js` as `nycount.app.js`. `app.png` is the app-list icon. Replace the `author` placeholder with the submitting GitHub username before publishing. This package intentionally has no app-specific module dependencies.

## Runtime/API compatibility

The layout follows the restrained, full-screen clock-face approach of BW Clock. The APIs were checked against the [Bangle.js 2 Software Reference](https://www.espruino.com/ReferenceBANGLEJS2) and App Loader examples. The app uses `Date`, `setInterval`, `setTimeout`, `clearInterval`, `clearTimeout`, graphics methods (`getWidth`, `getHeight`, `clear`, `setColor`, `setFont`, `setFontAlign`, `drawString`, `drawLine`), and Bangle methods `setUI` and `showLauncher`. It avoids widgets, vibration, unsupported Bangle.js 1 buttons, app-specific libraries, and storage writes.

## Time and animation behavior

- Targets the next upcoming local January 1 at 00:00:00. When left running across the target, it switches at the boundary and counts elapsed time from that exact midnight.
- Launching within eight seconds after January 1 midnight starts in elapsed mode and plays the brief celebration. Launching later on January 1 targets the following January 1.
- Elapsed seconds and minutes are cumulative; years are elapsed milliseconds divided by 365.2425 days and shown to two decimal places. The elapsed origin is not persisted across app restarts.
- Fireworks consist of at most ten frames.
