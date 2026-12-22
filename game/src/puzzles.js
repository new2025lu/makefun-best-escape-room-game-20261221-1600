// puzzles.js — the chain: rug → drawer → painting → safe → clock → door.
// Every answer is earned from a clue the room shows you.
export const ITEMS = {
  ironKey: { name: "Iron key", glyph: "🗝", blurb: "Small, cold, smelling of wool and dust." },
  note: { name: "Torn note", glyph: "✉", blurb: "“The painting counts what the sea repeats.”" },
  screwdriver: { name: "Screwdriver", glyph: "🪛", blurb: "Flat-head. The safe's back plate, perhaps." },
  brassKey: { name: "Brass key", glyph: "🔑", blurb: "Heavy. Stamped I — the first lock." },
  clockHand: { name: "Minute hand", glyph: "🕐", blurb: "Blackened steel, snapped at the hub." },
  silverKey: { name: "Silver key", glyph: "🗝", blurb: "Bright as moonlight. Stamped II." },
};

export function freshState() {
  return {
    startedAt: Date.now(), escaped: false, escapeSeconds: 0,
    inventory: [], selected: null,
    rugLifted: false, drawerOpen: false, safeOpen: false,
    clockHours: 11, clockMinutes: 0, hasClockHand: false, clockSolved: false,
    moonPhase: 0, lock1: false, lock2: false, lock3: false,
    hintsUsed: 0, clicks: 0, codeEntry: "",
  };
}

export const SAFE_CODE = "3142";       // the painting's flashes, left to right
export const CLOCK_TARGET = { h: 11, m: 47 };  // the logbook's last entry
export const MOON_PHASES = ["🌑 new", "🌒 crescent", "🌓 half", "🌔 gibbous", "🌕 full"];
export const MOON_TARGET = 4;          // the window shows a full moon

export function objectiveFor(s) {
  if (s.escaped) return "You are out. Dawn over the harbour — you escaped!";
  if (s.lock1 && s.lock2 && s.lock3) return "All three locks open — push the door!";
  if (!s.inventory.includes("ironKey") && !s.drawerOpen) return "Objective: search the room. Something small is hidden.";
  if (!s.drawerOpen) return "Objective: the iron key fits something in this room.";
  if (!s.safeOpen) return "Objective: read the painting, then open the keypad safe.";
  if (!s.clockSolved) return "Objective: mend the clock and set it to the logbook's last hour.";
  return "Objective: brass, silver, and the moon — open the three locks.";
}

export function hintFor(s) {
  if (!s.rugLifted) return "Hint: rugs hide things. Lift a corner of the rug.";
  if (!s.drawerOpen) return "Hint: the iron key opens the desk drawer.";
  if (!s.safeOpen) return "Hint: count each painted lighthouse's flashes, left to right — that is the safe's code.";
  if (!s.hasClockHand && !s.clockSolved) return "Hint: the safe held more than the brass key. Check your inventory.";
  if (!s.clockSolved) return "Hint: fit the minute hand, then set the clock to 11:47 — the logbook's last entry.";
  if (!s.lock1) return "Hint: the brass key (I) turns the first lock on the door.";
  if (!s.lock2) return "Hint: the silver key (II) turns the second lock.";
  if (!s.lock3) return "Hint: turn the moon dial to what the window shows tonight.";
  return "Hint: push the door.";
}

export function locksOpen(s) { return (s.lock1 ? 1 : 0) + (s.lock2 ? 1 : 0) + (s.lock3 ? 1 : 0); }

export function addItem(s, id) { if (!s.inventory.includes(id)) s.inventory.push(id); }
export function has(s, id) { return s.inventory.includes(id); }
