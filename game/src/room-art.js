// room-art.js — draws the keeper's study in one frame: window, painting,
// bookshelf, desk, clock, safe, rug and the three-lock door.
const W = 1280, H = 640;

function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.strokeStyle = stroke; ctx.lineWidth = width || 2;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function text(ctx, s, x, y, font, fill, align) {
  ctx.font = font; ctx.fillStyle = fill; ctx.textAlign = align || "center";
  ctx.fillText(s, x, y);
}

export function drawRoom(ctx, state, t) {
  // Wall and floor
  const wall = ctx.createLinearGradient(0, 0, 0, 470);
  wall.addColorStop(0, "#24365e"); wall.addColorStop(1, "#16233f");
  rect(ctx, 0, 0, W, 470, wall);
  const floor = ctx.createLinearGradient(0, 470, 0, H);
  floor.addColorStop(0, "#4a3220"); floor.addColorStop(1, "#2c1c10");
  rect(ctx, 0, 470, W, H - 470, floor);
  for (let i = 0; i < 9; i++) line(ctx, 0, 486 + i * 19, W, 486 + i * 19, "rgba(0,0,0,.28)", 2);
  for (let i = 0; i < 14; i++) line(ctx, i * 96 + 20, 470, i * 78 - 60, H, "rgba(0,0,0,.2)", 2);
  rect(ctx, 0, 462, W, 10, "#0e1730");
  // Wallpaper diamonds, faint
  ctx.fillStyle = "rgba(255,225,160,.05)";
  for (let x = 30; x < W; x += 64) for (let y = 26; y < 450; y += 64) {
    ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x + 9, y); ctx.lineTo(x, y + 9); ctx.lineTo(x - 9, y); ctx.fill();
  }
  drawWindow(ctx, t);
  drawPainting(ctx, t);
  drawBookshelf(ctx);
  drawClock(ctx, state);
  drawSafe(ctx, state);
  drawDesk(ctx, state, t);
  drawRug(ctx, state);
  drawDoor(ctx, state, t);
  drawLampGlow(ctx, t);
}

function drawWindow(ctx, t) {
  rect(ctx, 46, 54, 208, 286, "#0a1326");
  const sky = ctx.createLinearGradient(0, 60, 0, 340);
  sky.addColorStop(0, "#0d1e42"); sky.addColorStop(1, "#274a7d");
  rect(ctx, 56, 64, 188, 266, sky);
  // stars
  for (let i = 0; i < 46; i++) {
    const x = 62 + ((i * 67) % 176), y = 70 + ((i * 41) % 190);
    circle(ctx, x, y, (i % 3) * 0.7 + 0.8, "rgba(255,246,214,.85)");
  }
  // full moon — the dial's answer, in plain sight
  circle(ctx, 196, 116, 30, "#f7ead0");
  circle(ctx, 186, 106, 6, "#e3d2ab"); circle(ctx, 206, 128, 4.5, "#e3d2ab");
  // sea and a distant lighthouse beam sweeping
  rect(ctx, 56, 268, 188, 62, "#123258");
  for (let i = 0; i < 8; i++) line(ctx, 62 + i * 8, 282 + i * 6, 120 + i * 12, 282 + i * 6, "rgba(190,220,255,.35)", 2);
  const sweep = Math.sin(t / 1600) * 26;
  ctx.fillStyle = "rgba(255,233,168,.20)";
  ctx.beginPath(); ctx.moveTo(84, 252); ctx.lineTo(238, 210 + sweep); ctx.lineTo(238, 244 + sweep); ctx.fill();
  rect(ctx, 76, 238, 14, 40, "#d8d2c4"); rect(ctx, 76, 248, 14, 7, "#a33b32"); rect(ctx, 76, 262, 14, 7, "#a33b32");
  circle(ctx, 83, 240, 5, "#ffe9a8");
  // frame + curtains
  ctx.strokeStyle = "#5a4126"; ctx.lineWidth = 10; ctx.strokeRect(51, 59, 198, 276);
  line(ctx, 150, 64, 150, 330, "#5a4126", 6); line(ctx, 56, 196, 244, 196, "#5a4126", 6);
  rect(ctx, 40, 44, 34, 306, "#5e2430"); rect(ctx, 226, 44, 34, 306, "#5e2430");
  rect(ctx, 36, 38, 228, 16, "#3d2a16");
  text(ctx, "window", 150, 362, "italic 15px Georgia", "#93a5c4");
}

function drawPainting(ctx, t) {
  // The clue in plain sight: four lighthouses, flashes 3 · 1 · 4 · 2
  rect(ctx, 308, 66, 330, 196, "#6b4d24");
  rect(ctx, 318, 76, 310, 176, "#c9a45c");
  const sea = ctx.createLinearGradient(0, 84, 0, 244);
  sea.addColorStop(0, "#13294f"); sea.addColorStop(0.62, "#1d4470"); sea.addColorStop(1, "#0f2c4e");
  rect(ctx, 326, 84, 294, 160, sea);
  circle(ctx, 586, 112, 15, "#f7ead0");
  const counts = [3, 1, 4, 2];
  counts.forEach((n, i) => {
    const x = 366 + i * 72, base = 216;
    rect(ctx, x - 11, base - 74, 22, 74, "#e8e0cc");
    rect(ctx, x - 11, base - 58, 22, 11, "#a33b32");
    rect(ctx, x - 11, base - 34, 22, 11, "#a33b32");
    rect(ctx, x - 14, base - 86, 28, 13, "#2a2a33");
    const glow = 0.55 + 0.45 * Math.sin(t / 420 + i * 1.7);
    circle(ctx, x, base - 80, 7, `rgba(255,233,168,${glow})`);
    for (let k = 0; k < n; k++) {
      const a = -0.9 + k * 0.55;
      line(ctx, x, base - 80, x + Math.cos(a) * 30, base - 80 + Math.sin(a) * 30,
        `rgba(255,233,168,${0.35 + glow * 0.5})`, 3);
    }
    for (let k = 0; k < n; k++) circle(ctx, x - (n - 1) * 8 + k * 16, 234, 4.2, "#ffd98a");
  });
  for (let i = 0; i < 6; i++) line(ctx, 334 + i * 12, 226 + (i % 3) * 6, 392 + i * 40, 226 + (i % 3) * 6, "rgba(190,220,255,.3)", 2);
  text(ctx, "“Four lights, counted left to right.”", 473, 284, "italic 16px Georgia", "#cdbd97");
}

function drawBookshelf(ctx) {
  rect(ctx, 676, 78, 172, 330, "#3d2a16");
  rect(ctx, 686, 88, 152, 310, "#241708");
  const cols = ["#7a2e2e", "#2e5a7a", "#3f6b3a", "#8a6a2a", "#5a3a6e", "#94502c", "#2a6e6a"];
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 176 + shelf * 104;
    rect(ctx, 686, y, 152, 9, "#4a341c");
    let x = 692;
    for (let i = 0; i < 9 && x < 824; i++) {
      const w = 11 + ((i * 7 + shelf * 5) % 9), h = 62 + ((i * 11 + shelf * 7) % 22);
      rect(ctx, x, y - h, w, h, cols[(i + shelf * 3) % cols.length]);
      rect(ctx, x + 2, y - h + 7, w - 4, 3, "rgba(255,233,184,.65)");
      x += w + 3;
    }
  }
  // the logbook, pulled out a little
  rect(ctx, 742, 286, 26, 82, "#8a2f2f");
  text(ctx, "LOG", 755, 330, "bold 12px Georgia", "#ffe9b8");
  text(ctx, "bookshelf", 762, 430, "italic 15px Georgia", "#93a5c4");
}

function drawClock(ctx, state) {
  const x = 914, y = 132;
  rect(ctx, x - 52, y - 76, 104, 196, "#4a341c");
  rect(ctx, x - 44, y - 68, 88, 180, "#5d4225");
  circle(ctx, x, y, 44, "#efe0bc");
  ctx.strokeStyle = "#8a6a2a"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, y, 44, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(ctx, x + Math.sin(a) * 36, y - Math.cos(a) * 36, x + Math.sin(a) * 41, y - Math.cos(a) * 41, "#3a2c14", 3);
  }
  const mins = state.clockMinutes, hrs = state.clockHours % 12;
  const ma = mins / 60 * Math.PI * 2, ha = (hrs + mins / 60) / 12 * Math.PI * 2;
  line(ctx, x, y, x + Math.sin(ha) * 24, y - Math.cos(ha) * 24, "#22222c", 6);
  if (state.hasClockHand || state.clockSolved) line(ctx, x, y, x + Math.sin(ma) * 36, y - Math.cos(ma) * 36, "#22222c", 4);
  else text(ctx, "no minute hand", x, y + 62, "italic 12px Georgia", "#e8c9a0");
  circle(ctx, x, y, 5, "#8a2f2f");
  // pendulum window
  rect(ctx, x - 26, y + 58, 52, 52, "#1c1206");
  const swing = state.clockSolved ? Math.sin(Date.now() / 380) * 16 : 0;
  line(ctx, x, y + 58, x + swing, y + 100, "#c9a45c", 3);
  circle(ctx, x + swing, y + 102, 9, "#ffd98a");
  text(ctx, "wall clock", x, y + 138, "italic 15px Georgia", "#93a5c4");
}

function drawSafe(ctx, state) {
  const x = 300, y = 330;
  rect(ctx, x, y, 196, 140, "#232b38");
  rect(ctx, x + 10, y + 10, 176, 120, "#2e3949");
  ctx.strokeStyle = "#59687e"; ctx.lineWidth = 3; ctx.strokeRect(x + 10, y + 10, 176, 120);
  circle(ctx, x + 58, y + 70, 34, "#171e29");
  ctx.strokeStyle = "#8fa2bd"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + 58, y + 70, 34, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(ctx, x + 58 + Math.sin(a) * 27, y + 70 - Math.cos(a) * 27,
      x + 58 + Math.sin(a) * 32, y + 70 - Math.cos(a) * 32, "#c8d4e8", 2);
  }
  line(ctx, x + 58, y + 70, x + 58 + (state.safeOpen ? 22 : -14), y + 70 - 18, "#ffd98a", 5);
  // keypad
  rect(ctx, x + 116, y + 22, 62, 96, "#10161f");
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++)
    rect(ctx, x + 123 + c * 18, y + 30 + r * 22, 14, 16, state.safeOpen ? "#2e6b46" : "#3c4c66");
  text(ctx, state.safeOpen ? "OPEN" : "keypad safe", x + 98, y + 162, "italic 15px Georgia",
    state.safeOpen ? "#8ef0b3" : "#93a5c4");
}

function drawDesk(ctx, state, t) {
  rect(ctx, 540, 396, 330, 18, "#5d4225");
  rect(ctx, 556, 414, 298, 74, "#4a341c");
  rect(ctx, 572, 426, 122, 50, state.drawerOpen ? "#6e5230" : "#3d2a16");
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 2; ctx.strokeRect(572, 426, 122, 50);
  circle(ctx, 633, 451, 6, "#ffd98a");
  text(ctx, state.drawerOpen ? "drawer (open)" : "locked drawer", 633, 496, "italic 14px Georgia", "#93a5c4");
  rect(ctx, 716, 426, 138, 50, "#3d2a16");
  ctx.strokeStyle = "#7a5c33"; ctx.strokeRect(716, 426, 138, 50);
  // papers, ink, candle-lamp
  rect(ctx, 600, 378, 74, 18, "#efe0bc"); rect(ctx, 612, 372, 60, 10, "#e2d0a4");
  text(ctx, "11:47 — last entry", 637, 392, "italic 11px Georgia", "#5a4632");
  const flick = 0.8 + 0.2 * Math.sin(t / 130) * Math.sin(t / 71);
  circle(ctx, 800, 356, 34 * flick, "rgba(255,196,96,.20)");
  rect(ctx, 792, 366, 16, 30, "#e8e0cc");
  circle(ctx, 800, 358, 7 * flick, "#ffca6a"); circle(ctx, 800, 360, 3.5, "#fff3d0");
  // magnifier + compass props
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(742, 384, 13, 0, Math.PI * 2); ctx.stroke();
  line(ctx, 752, 394, 768, 404, "#c9a45c", 5);
  circle(ctx, 566, 384, 13, "#22335c"); text(ctx, "N", 566, 389, "bold 12px Georgia", "#ffd98a");
  text(ctx, "keeper's desk", 705, 522, "italic 15px Georgia", "#93a5c4");
}

function drawRug(ctx, state) {
  ctx.save();
  ctx.translate(430, 566);
  ctx.transform(1, 0, -0.18, 0.42, 0, 0);
  rect(ctx, -230, -78, 460, 156, "#5e2430");
  rect(ctx, -212, -62, 424, 124, "#74303e");
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 4; ctx.strokeRect(-196, -48, 392, 96);
  for (let i = -4; i <= 4; i++) {
    ctx.save(); ctx.translate(i * 44, 0); ctx.rotate(Math.PI / 4);
    rect(ctx, -13, -13, 26, 26, "rgba(255,217,138,.5)"); ctx.restore();
  }
  if (state.rugLifted) { rect(ctx, 96, -70, 120, 52, "#8a4450"); }
  ctx.restore();
  text(ctx, state.rugLifted ? "rug (corner lifted)" : "rug", 430, 624, "italic 15px Georgia", "#b9a888");
}

function drawDoor(ctx, state, t) {
  const x = 1010, y = 66, w = 216, h = 404;
  rect(ctx, x - 14, y - 14, w + 28, h + 14, "#33220f");
  if (state.escaped) {
    const dawn = ctx.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, "#f7c873"); dawn.addColorStop(0.6, "#e88a5a"); dawn.addColorStop(1, "#7a4a63");
    rect(ctx, x, y, w, h, dawn);
    circle(ctx, x + w / 2, y + 150, 42, "#fff3d0");
    rect(ctx, x, y + 300, w, h - 300, "#2c4a6e");
    for (let i = 0; i < 7; i++) line(ctx, x + 16 + i * 6, y + 322 + i * 12, x + 90 + i * 16, y + 322 + i * 12, "rgba(255,240,200,.55)", 3);
    text(ctx, "DAWN", x + w / 2, y + 52, "bold 30px Georgia", "#5a3418");
    return;
  }
  const wood = ctx.createLinearGradient(x, 0, x + w, 0);
  wood.addColorStop(0, "#4e3620"); wood.addColorStop(0.5, "#644628"); wood.addColorStop(1, "#453015");
  rect(ctx, x, y, w, h, wood);
  for (let i = 1; i < 5; i++) line(ctx, x + i * w / 5, y, x + i * w / 5, y + h, "rgba(0,0,0,.35)", 3);
  rect(ctx, x + 18, y + 26, w - 36, 120, "rgba(0,0,0,.16)");
  rect(ctx, x + 18, y + 238, w - 36, 128, "rgba(0,0,0,.16)");
  text(ctx, "THE DOOR", x + w / 2, y + 44, "bold 19px Georgia", "#ffd98a");
  text(ctx, "three locks, three answers", x + w / 2, y + 68, "italic 14px Georgia", "#e8d9b8");
  const locks = [
    { label: "I · brass lock", open: state.lock1, glyph: "⚿" },
    { label: "II · silver lock", open: state.lock2, glyph: "⚿" },
    { label: "III · moon dial", open: state.lock3, glyph: "☾" },
  ];
  locks.forEach((lk, i) => {
    const ly = y + 108 + i * 96;
    rect(ctx, x + 34, ly, w - 68, 74, lk.open ? "#22402e" : "#1c2434");
    ctx.strokeStyle = lk.open ? "#8ef0b3" : "#c9a45c"; ctx.lineWidth = 2.5;
    ctx.strokeRect(x + 34, ly, w - 68, 74);
    text(ctx, lk.glyph, x + 66, ly + 50, "34px Georgia", lk.open ? "#8ef0b3" : "#ffd98a");
    text(ctx, lk.label, x + 96, ly + 34, "15px Georgia", "#f2e7cf", "left");
    text(ctx, lk.open ? "OPEN ✓" : "LOCKED", x + 96, ly + 58, "bold 15px Georgia",
      lk.open ? "#8ef0b3" : "#ffb3a0", "left");
  });
  circle(ctx, x + w - 30, y + 212, 9, "#ffd98a");
}

function drawLampGlow(ctx, t) {
  const g = ctx.createRadialGradient(800, 356, 10, 800, 356, 430);
  g.addColorStop(0, "rgba(255,205,110,.16)"); g.addColorStop(1, "rgba(255,205,110,0)");
  rect(ctx, 370, 0, 860, 640, g);
  const v = ctx.createRadialGradient(640, 320, 340, 640, 320, 860);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.42)");
  rect(ctx, 0, 0, W, H, v);
}

export const HOTSPOTS = [
  { id: "window", x: 40, y: 44, w: 220, h: 306, label: "window" },
  { id: "painting", x: 308, y: 66, w: 330, h: 196, label: "painting of four lights" },
  { id: "bookshelf", x: 676, y: 78, w: 172, h: 330, label: "bookshelf and logbook" },
  { id: "clock", x: 862, y: 56, w: 104, h: 196, label: "wall clock" },
  { id: "safe", x: 300, y: 330, w: 196, h: 140, label: "keypad safe" },
  { id: "desk", x: 540, y: 360, w: 330, h: 140, label: "keeper's desk" },
  { id: "rug", x: 210, y: 512, w: 450, h: 112, label: "rug" },
  { id: "door", x: 996, y: 52, w: 244, h: 418, label: "three-lock door" },
];
