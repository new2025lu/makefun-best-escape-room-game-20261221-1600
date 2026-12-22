// main.js — game flow: hotspots, zoom panels (keypad, clock dial, moon
// dial, logbook), inventory, hints, timer and the escape ending.
import { drawRoom, HOTSPOTS } from "./room-art.js";
import { sfx } from "./audio.js";
import {
  ITEMS, freshState, SAFE_CODE, CLOCK_TARGET, MOON_PHASES, MOON_TARGET,
  objectiveFor, hintFor, locksOpen, addItem, has,
} from "./puzzles.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
const msgEl = document.getElementById("message");
const objEl = document.getElementById("objective");
const invEl = document.getElementById("inventory");
const zoomEl = document.getElementById("zoom");
const toastEl = document.getElementById("toast");
const timerEl = document.getElementById("timer");
const locksEl = document.getElementById("locks");

let s = freshState();
let hover = null;

function say(text) { msgEl.textContent = text; }
function toast(text) {
  toastEl.textContent = text; toastEl.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => { toastEl.hidden = true; }, 2600);
}

function renderInventory() {
  invEl.innerHTML = '<span class="inv-label">Inventory</span>';
  if (!s.inventory.length) {
    invEl.innerHTML += '<span class="inv-empty">empty — search the room</span>';
  }
  for (const id of s.inventory) {
    const b = document.createElement("button");
    b.className = "inv-item" + (s.selected === id ? " selected" : "");
    b.innerHTML = `<span class="glyph">${ITEMS[id].glyph}</span>${ITEMS[id].name}`;
    b.title = ITEMS[id].blurb;
    b.onclick = () => {
      s.selected = s.selected === id ? null : id;
      say(`${ITEMS[id].name} — ${ITEMS[id].blurb}` +
        (s.selected ? " Now click where to use it." : ""));
      sfx.click(); renderInventory();
    };
    invEl.appendChild(b);
  }
}

function refresh() {
  objEl.textContent = objectiveFor(s);
  locksEl.textContent = `Locks ${locksOpen(s)} / 3`;
  renderInventory();
}

function frame(t) {
  drawRoom(ctx, s, t);
  if (hover && zoomEl.hidden && !s.escaped) {
    ctx.strokeStyle = "rgba(255,217,138,.85)"; ctx.lineWidth = 3;
    ctx.setLineDash([9, 6]); ctx.strokeRect(hover.x, hover.y, hover.w, hover.h);
    ctx.setLineDash([]);
    ctx.font = "italic 16px Georgia"; ctx.textAlign = "center";
    const label = hover.label;
    const w = ctx.measureText(label).width + 22;
    ctx.fillStyle = "rgba(8,13,26,.88)";
    ctx.fillRect(hover.x + hover.w / 2 - w / 2, hover.y - 30, w, 24);
    ctx.fillStyle = "#ffe9b8";
    ctx.fillText(label, hover.x + hover.w / 2, hover.y - 13);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

setInterval(() => {
  if (s.escaped) return;
  const sec = Math.floor((Date.now() - s.startedAt) / 1000);
  timerEl.textContent =
    String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");
}, 500);

// ---------- zoom panels ----------
function openZoom(html) {
  zoomEl.innerHTML = html + '<button class="close-btn" id="zoom-close">✕ back to the room</button>';
  zoomEl.hidden = false;
  document.getElementById("zoom-close").onclick = () => { zoomEl.hidden = true; sfx.click(); };
}
function closeZoom() { zoomEl.hidden = true; }

function zoomPainting() {
  const counts = [3, 1, 4, 2];
  const cards = counts.map((n, i) => `
    <div class="lighthouse-card">
      <div class="beam">${"✦".repeat(n)}</div>
      <div style="font-size:44px">🗼</div>
      <div class="cap">light ${["one", "two", "three", "four"][i]}<br>flashes ${n} time${n > 1 ? "s" : ""}</div>
    </div>`).join("");
  openZoom(`<h2>The painting — “Four Lights”</h2>
    <p>Four lighthouses over a black sea. Under each, the painter dotted its
    flashes in gold — a clue hidden in plain sight, counted left to right.</p>
    <div class="lighthouse-row">${cards}</div>
    <p><em>${has(s, "note") ? "Your torn note agrees: “The painting counts what the sea repeats.”"
      : "Something in this room counts the same way."}</em></p>`);
}

function zoomLogbook() {
  openZoom(`<h2>The keeper's logbook</h2>
    <div class="zoom-cols"><div class="note-paper">
      “11:47 — ninth bell, though the tower bell is cracked and silent.
      I have locked myself in with the answers, as agreed: brass in the safe,
      silver in the clock, and the moon itself for the third lock.
      Whoever reads this: set the clock to the hour I vanished, and it will
      give up its secret.”<br><br>— E. Vane, keeper
    </div>
    <div><p>The last entry is timed <strong>11:47</strong>.</p>
    <p>The wall clock is missing its minute hand — its hour hand still
    points near eleven.</p></div></div>`);
}

function zoomSafe() {
  if (s.safeOpen) {
    openZoom(`<h2>The keypad safe — open</h2>
      <p>Inside: a velvet tray, now empty. The brass key and the clock's
      minute hand were both in here, wrapped in oilcloth.</p>
      <p><em>The keypad still glows green: ${SAFE_CODE}.</em></p>`);
    return;
  }
  s.codeEntry = "";
  const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9, "⌫", 0, "↵"].map(k =>
    `<button data-key="${k}">${k}</button>`).join("");
  openZoom(`<h2>The keypad safe</h2>
    <div class="zoom-cols">
      <div><div class="code-display" id="code-display">····</div>
      <div class="keypad">${keys}</div></div>
      <div><p>A four-digit code. The keeper trusted pictures more than numbers.</p>
      <p><em>${has(s, "note") ? "“The painting counts what the sea repeats.”"
        : "Perhaps something on the wall counts for you."}</em></p>
      <p>Wrong codes cost nothing but pride.</p></div>
    </div>`);
  const disp = document.getElementById("code-display");
  zoomEl.querySelectorAll("[data-key]").forEach(btn => {
    btn.onclick = () => {
      const k = btn.dataset.key;
      if (k === "⌫") s.codeEntry = s.codeEntry.slice(0, -1);
      else if (k === "↵") return tryCode();
      else if (s.codeEntry.length < 4) { s.codeEntry += k; sfx.beep(Number(k)); }
      disp.textContent = (s.codeEntry + "····").slice(0, 4);
      if (s.codeEntry.length === 4) setTimeout(tryCode, 240);
    };
  });
  function tryCode() {
    if (s.codeEntry === SAFE_CODE) {
      s.safeOpen = true; addItem(s, "brassKey"); addItem(s, "clockHand");
      s.hasClockHand = true; sfx.safeOpen(); closeZoom(); refresh();
      say("The safe sighs open: a brass key stamped I, and — wrapped in oilcloth — the clock's missing minute hand.");
      toast("Safe open — brass key + minute hand");
    } else {
      sfx.denied(); s.codeEntry = "";
      disp.textContent = "····";
      say("The keypad buzzes red. Count again — left to right.");
    }
  }
}

function zoomClock() {
  const hh = String(s.clockHours).padStart(2, "0");
  const mm = String(s.clockMinutes).padStart(2, "0");
  if (s.clockSolved) {
    openZoom(`<h2>The wall clock — ticking</h2>
      <div class="big-clock">${hh}:${mm}</div>
      <p>At 11:47 the ninth bell struck inside the case and a drawer sprang
      open: the silver key, stamped II. The pendulum has not stopped since.</p>`);
    return;
  }
  if (!s.hasClockHand) {
    openZoom(`<h2>The wall clock</h2>
      <div class="big-clock">${hh}:——</div>
      <p>The minute hand is gone — snapped clean at the hub. The hour hand
      rests near eleven. Somewhere in this room, the hand is kept.</p>`);
    return;
  }
  openZoom(`<h2>The wall clock — minute hand fitted</h2>
    <div class="big-clock" id="clock-face">${hh}:${mm}</div>
    <div class="dial-row">
      <button id="h-minus">hour −</button><button id="h-plus">hour +</button>
      <button id="m-minus">minute −1</button><button id="m-plus">minute +1</button>
      <button id="m-plus10">minute +10</button>
    </div>
    <p>Turn the dials to the hour the keeper vanished. The logbook knows it.</p>`);
  const face = document.getElementById("clock-face");
  const show = () => {
    face.textContent = String(s.clockHours).padStart(2, "0") + ":" +
      String(s.clockMinutes).padStart(2, "0");
    if (s.clockHours === CLOCK_TARGET.h && s.clockMinutes === CLOCK_TARGET.m) {
      s.clockSolved = true; addItem(s, "silverKey");
      sfx.bell(3); closeZoom(); refresh();
      say("11:47. Deep in the case a bell strikes — once, twice, a ninth time — and a drawer springs open: the silver key, stamped II.");
      toast("Clock solved — silver key");
    }
  };
  const wire = (id, fn) => document.getElementById(id).onclick = () => { fn(); sfx.click(); show(); };
  wire("h-plus", () => s.clockHours = s.clockHours % 12 + 1);
  wire("h-minus", () => s.clockHours = (s.clockHours + 10) % 12 + 1);
  wire("m-plus", () => s.clockMinutes = (s.clockMinutes + 1) % 60);
  wire("m-plus10", () => s.clockMinutes = (s.clockMinutes + 10) % 60);
  wire("m-minus", () => s.clockMinutes = (s.clockMinutes + 59) % 60);
}

function zoomDoor() {
  if (s.escaped) return zoomEscaped();
  const row = (open, label, how) =>
    `<li class="${open ? "open" : "shut"}">${open ? "✓" : "🔒"} ${label} — ${open ? "open" : how}</li>`;
  openZoom(`<h2>The three-lock door</h2>
    <ul class="lock-list">
      ${row(s.lock1, "Lock I · brass", has(s, "brassKey") ? "your brass key fits" : "needs a brass key")}
      ${row(s.lock2, "Lock II · silver", has(s, "silverKey") ? "your silver key fits" : "needs a silver key")}
      ${row(s.lock3, "Lock III · moon dial", "turn the dial to tonight's moon")}
    </ul>
    <div class="dial-row">
      <span class="moon-dial" id="moon-face">${MOON_PHASES[s.moonPhase]}</span>
      <button id="moon-turn">turn moon dial ▸</button>
      ${has(s, "brassKey") && !s.lock1 ? '<button id="use-brass">turn brass key</button>' : ""}
      ${has(s, "silverKey") && !s.lock2 ? '<button id="use-silver">turn silver key</button>' : ""}
      ${locksOpen(s) === 3 ? '<button id="push-door">push the door open</button>' : ""}
    </div>
    <p><em>The window shows tonight's moon. The dial must agree with it.</em></p>`);
  document.getElementById("moon-turn").onclick = () => {
    s.moonPhase = (s.moonPhase + 1) % MOON_PHASES.length;
    sfx.click();
    if (s.moonPhase === MOON_TARGET && !s.lock3) {
      s.lock3 = true; sfx.keyTurn(); refresh();
      say("The dial clicks into the full moon — the same moon as the window. Lock III opens.");
      toast("Lock III open");
    }
    zoomDoor();
  };
  const brass = document.getElementById("use-brass");
  if (brass) brass.onclick = () => {
    s.lock1 = true; sfx.keyTurn(); refresh();
    say("The brass key turns with a deep, satisfied clunk. Lock I open."); zoomDoor();
  };
  const silver = document.getElementById("use-silver");
  if (silver) silver.onclick = () => {
    s.lock2 = true; sfx.keyTurn(); refresh();
    say("The silver key sings in the lock. Lock II open."); zoomDoor();
  };
  const push = document.getElementById("push-door");
  if (push) push.onclick = escapeNow;
}

function escapeNow() {
  s.escaped = true;
  s.escapeSeconds = Math.floor((Date.now() - s.startedAt) / 1000);
  sfx.creak(); setTimeout(() => sfx.escape(), 500);
  refresh(); zoomEscaped();
}

function zoomEscaped() {
  const mm = Math.floor(s.escapeSeconds / 60), ss = s.escapeSeconds % 60;
  openZoom(`<div class="escaped-banner">
    <div class="big">🌅 You escaped</div>
    <p>The door opens on dawn over the harbour. Behind you, the clock ticks,
    the safe glows green, and somewhere a ninth bell rings for no one.</p>
    <p><strong>Time ${mm}:${String(ss).padStart(2, "0")} · hints used ${s.hintsUsed} · clicks ${s.clicks}</strong></p>
    <p><button id="again">Play again</button></p></div>`);
  document.getElementById("again").onclick = restart;
}

// ---------- hotspot actions ----------
const ACTIONS = {
  window() {
    say("A full moon over the sea, and the real lighthouse sweeping its beam. Tonight's moon: full. Remember that for the door's dial.");
    sfx.click();
  },
  painting() { sfx.click(); zoomPainting(); },
  bookshelf() { sfx.click(); zoomLogbook(); },
  clock() { sfx.click(); zoomClock(); },
  safe() { sfx.click(); zoomSafe(); },
  desk() {
    if (s.drawerOpen) {
      say("The drawer stands open: oilcloth, spare wicks, and the torn note you already took.");
      return;
    }
    if (has(s, "ironKey")) {
      s.drawerOpen = true; addItem(s, "note"); addItem(s, "screwdriver");
      sfx.keyTurn(); refresh();
      say("The iron key opens the desk drawer: a torn note — “The painting counts what the sea repeats” — and a screwdriver.");
      toast("Drawer open — torn note found");
    } else {
      sfx.denied();
      say("The desk drawer is locked. A small iron key would fit. Where would a keeper hide one?");
    }
  },
  rug() {
    if (s.rugLifted) { say("Under the rug: floorboards, dust, and the clean outline where the iron key lay."); return; }
    s.rugLifted = true; addItem(s, "ironKey");
    sfx.pickup(); refresh();
    say("You lift the rug's corner — a small iron key, hidden where only a bare foot would find it.");
    toast("Found: iron key");
  },
  door() { sfx.click(); zoomDoor(); },
};

canvas.addEventListener("mousemove", e => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * 1280 / r.width;
  const y = (e.clientY - r.top) * 640 / r.height;
  hover = HOTSPOTS.find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
  canvas.style.cursor = hover ? "pointer" : "default";
});
canvas.addEventListener("click", () => {
  if (!hover || !zoomEl.hidden) return;
  s.clicks++;
  ACTIONS[hover.id]();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeZoom();
  if (e.key.toLowerCase() === "h") giveHint();
  // physical keyboard also drives an open keypad
  if (!zoomEl.hidden && /^[0-9]$/.test(e.key)) {
    const btn = zoomEl.querySelector(`[data-key="${e.key}"]`);
    if (btn) btn.click();
  }
  if (!zoomEl.hidden && e.key === "Backspace") {
    const btn = zoomEl.querySelector('[data-key="⌫"]');
    if (btn) btn.click();
  }
});

function giveHint() {
  s.hintsUsed++;
  say(hintFor(s) + `  (hint ${s.hintsUsed})`);
  sfx.click();
}
function restart() {
  s = freshState(); closeZoom(); refresh();
  say("The door has three locks. The room must hold three answers.");
  toast("A new night in the keeper's study");
}
document.getElementById("hint-btn").onclick = giveHint;
document.getElementById("restart-btn").onclick = restart;
document.getElementById("sound-btn").onclick = e => {
  e.target.textContent = sfx.toggle() ? "Sound on" : "Sound off";
};

// ---------- screenshot scenes (?shot=cover|safe|clock|door) ----------
const shot = new URLSearchParams(location.search).get("shot");
if (shot === "cover") {
  s.rugLifted = true; s.drawerOpen = true;
  addItem(s, "ironKey"); addItem(s, "note"); addItem(s, "screwdriver");
  say("The painting counts what the sea repeats. The keypad safe is waiting.");
  refresh();
} else if (shot === "safe") {
  s.rugLifted = true; s.drawerOpen = true;
  addItem(s, "ironKey"); addItem(s, "note");
  say("Four lights, counted left to right: 3 · 1 · 4 · 2.");
  refresh(); zoomSafe();
  s.codeEntry = "314";
  document.getElementById("code-display").textContent = "314·";
} else if (shot === "clock") {
  s.rugLifted = true; s.drawerOpen = true; s.safeOpen = true;
  addItem(s, "ironKey"); addItem(s, "note"); addItem(s, "brassKey"); addItem(s, "clockHand");
  s.hasClockHand = true; s.clockHours = 11; s.clockMinutes = 40;
  say("The logbook's last entry: 11:47. Turn the dials.");
  refresh(); zoomClock();
} else if (shot === "door") {
  s.rugLifted = true; s.drawerOpen = true; s.safeOpen = true; s.clockSolved = true;
  addItem(s, "brassKey"); addItem(s, "silverKey"); addItem(s, "note");
  s.lock1 = true; s.lock2 = true; s.moonPhase = 3;
  say("Brass and silver turned. One lock left: the moon dial.");
  refresh(); zoomDoor();
} else {
  refresh();
}
