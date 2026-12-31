/*
 * New Year — Bangle.js 2 app
 * Fullscreen countdown to the next local Jan 1, then elapsed-time face.
 */
var running = true;
var updateInterval;
var boundaryTimeout;
var fireworksTimeout;
var lastSecond = -1;
var isElapsed = false;
var epoch;
var target;
var YEAR_MS = 365.2425 * 24 * 60 * 60 * 1000;
var W = g.getWidth(), H = g.getHeight();
var CX = Math.floor(W / 2);
var FIREWORK_FRAMES = 10;

function localJan1(year) {
  return new Date(year, 0, 1, 0, 0, 0, 0).getTime();
}

function initClock(now) {
  var d = new Date(now);
  var thisYear = localJan1(d.getFullYear());
  // A launch just after the boundary should show elapsed time, too.
  if (now >= thisYear && now - thisYear < 8000) {
    target = thisYear;
    epoch = thisYear;
    isElapsed = true;
    return;
  }
  target = thisYear;
  if (target <= now) target = localJan1(d.getFullYear() + 1);
}

function color(r, green, b) {
  g.setColor(r, green, b);
}

function format2(n) {
  return n < 10 ? "0" + n : "" + n;
}

function drawText(text, y, size, rgb) {
  g.setFont("6x8", size);
  g.setFontAlign(0, 0);
  color(rgb[0], rgb[1], rgb[2]);
  g.drawString(text, CX, y);
}

function drawLarge(value, y, preferredSize) {
  var text = "" + value;
  var size = Math.min(preferredSize, Math.floor((W - 12) / (text.length * 6)));
  if (size < 1) size = 1;
  g.setFont("6x8", size);
  g.setFontAlign(0, 0);
  color(1, 1, 1);
  g.drawString(text, CX, y);
}

function drawCountdown(now) {
  var remaining = Math.max(0, Math.ceil((target - now) / 1000));
  var seconds = remaining % 60;
  drawText("NEW YEAR", 13, 2, [1, 0.68, 0.20]);

  if (remaining >= 3600) {
    var hours = Math.floor(remaining / 3600);
    var minutes = Math.floor((remaining % 3600) / 60);
    drawText("" + hours + ":" + format2(minutes), 39, 3, [0.45, 0.78, 0.88]);
    drawText("HOURS : MINUTES", 57, 1, [0.45, 0.60, 0.67]);
    drawLarge(format2(seconds), Math.floor(H * 0.62), 8);
    drawText("SECONDS", Math.floor(H * 0.82), 1, [0.45, 0.60, 0.67]);
  } else if (remaining >= 60) {
    var mins = Math.floor(remaining / 60);
    drawText("" + mins, 39, 4, [0.45, 0.78, 0.88]);
    drawText("MINUTES", 58, 1, [0.45, 0.60, 0.67]);
    drawLarge(format2(seconds), Math.floor(H * 0.62), 8);
    drawText("SECONDS", Math.floor(H * 0.82), 1, [0.45, 0.60, 0.67]);
  } else {
    drawLarge(format2(seconds), Math.floor(H * 0.48), 10);
    drawText("SECONDS", Math.floor(H * 0.70), 1, [0.45, 0.60, 0.67]);
  }
}

function drawElapsed(now) {
  var elapsed = Math.max(0, now - epoch);
  var seconds = Math.floor(elapsed / 1000);
  var minutes = Math.floor(seconds / 60);
  var years = (Math.round((elapsed / YEAR_MS) * 100) / 100).toFixed(2);
  drawText("HAPPY NEW YEAR", 13, 2, [1, 0.68, 0.20]);
  drawText("MIN " + minutes, 38, 2, [0.45, 0.78, 0.88]);
  drawText("YEARS " + years, 57, 1, [0.45, 0.60, 0.67]);
  drawLarge(seconds, Math.floor(H * 0.62), 7);
  drawText("SECONDS ELAPSED", Math.floor(H * 0.82), 1, [0.45, 0.60, 0.67]);
}

function drawScene(now) {
  g.clear();
  if (isElapsed) drawElapsed(now);
  else drawCountdown(now);
}

function drawFireworks(frame) {
  var centers = [
    [Math.floor(W * 0.20), Math.floor(H * 0.28)],
    [Math.floor(W * 0.80), Math.floor(H * 0.28)]
  ];
  var colors = [[1, 0.68, 0.20], [0.20, 0.80, 1]];
  var radius = 2 + frame * 2;
  for (var c = 0; c < centers.length; c++) {
    color(colors[c][0], colors[c][1], colors[c][2]);
    for (var ray = 0; ray < 8; ray++) {
      var angle = ray * Math.PI / 4;
      g.drawLine(centers[c][0], centers[c][1],
        centers[c][0] + Math.cos(angle) * radius,
        centers[c][1] + Math.sin(angle) * radius);
    }
  }
}

function animateFireworks(frame) {
  if (!running || frame >= FIREWORK_FRAMES) {
    fireworksTimeout = undefined;
    return;
  }
  drawScene(Date.now());
  drawFireworks(frame);
  if (frame < FIREWORK_FRAMES - 1) {
    fireworksTimeout = setTimeout(function () { animateFireworks(frame + 1); }, 90);
  } else {
    fireworksTimeout = undefined;
  }
}

function beginFireworks() {
  if (fireworksTimeout) clearTimeout(fireworksTimeout);
  animateFireworks(0);
}

function update() {
  if (!running) return;
  var now = Date.now();
  if (!isElapsed && now >= target) {
    isElapsed = true;
    epoch = target;
    if (boundaryTimeout) clearTimeout(boundaryTimeout);
    boundaryTimeout = undefined;
    lastSecond = Math.floor(now / 1000);
    beginFireworks();
    return;
  }
  var mark = Math.floor(now / 1000);
  if (mark !== lastSecond) {
    lastSecond = mark;
    drawScene(now);
  }
}

function scheduleBoundaryCheck() {
  if (!running || isElapsed) return;
  var delay = Math.min(Math.max(0, target - Date.now()), 2147483000);
  boundaryTimeout = setTimeout(function () {
    boundaryTimeout = undefined;
    update();
    scheduleBoundaryCheck();
  }, delay);
}

function cleanup() {
  running = false;
  if (updateInterval) clearInterval(updateInterval);
  if (boundaryTimeout) clearTimeout(boundaryTimeout);
  if (fireworksTimeout) clearTimeout(fireworksTimeout);
  updateInterval = boundaryTimeout = fireworksTimeout = undefined;
}

initClock(Date.now());
Bangle.setUI({
  mode: "custom",
  btn: function () { Bangle.showLauncher(); },
  remove: cleanup
});
// Deliberately do not load or draw widgets: the face uses the full display.
update();
updateInterval = setInterval(update, 250);
scheduleBoundaryCheck();
if (isElapsed && Date.now() - epoch < 8000) beginFireworks();
