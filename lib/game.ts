import { beep } from "./sound";

const SHIP = ["Fix the auth bug", "Write the API route", "Test on mobile", "Deploy it", "Handle the empty state", "Write the README"];
const LARP = ["Post “we’re cooking”", "Redo the logo", "Add “AI-powered”", "Tweet a blurred screenshot", "Rename the repo", "Make a waitlist"];
const RIVAL = ["Group chat: “just launched!! 🚀”", "A friend posted a slick demo", "“Bro, are you even building?”"];
const ROUND = 60, HOLD = 1.3, SWEET = 0.65;

export type Card = { id: number; ship: boolean; text: string; x: number; y: number; life: number; done: number };
export type Run = {
  phase: "intro" | "play" | "over";
  outcome: "" | "shipped" | "larped" | "burnout";
  time: number; energy: number; shipped: number; flex: number; proof: number; bar: number;
  next: number; spawn: number; rival: number; feed: string; held: number | null;
  target: number; mute: number; combo: number;
  cards: Card[];
  log: { text: string; works: boolean }[];
};

export const fresh = (): Run => ({
  phase: "intro", outcome: "", time: ROUND, energy: 100, shipped: 0, flex: 0, proof: 0, bar: 0,
  next: 1, spawn: 0, rival: 10, feed: "", held: null, target: 60, mute: 0, combo: 0, cards: [], log: [],
});

const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];

function spawnCard(s: Run) {
  const rush = s.time <= 15;
  const used = s.cards.map(c => c.y);
  const y = [0, 1, 2, 3].find(n => !used.includes(n))!;
  const ship = s.mute > 0 || Math.random() < 0.55;
  s.cards.push({ id: s.next++, ship, text: pick(ship ? SHIP : LARP), x: Math.random(), y, life: rush ? 3 : 4.8, done: 0 });
  s.spawn = rush ? 0.5 : 0.9;
}

export function tick(s: Run, dt: number) {
  s.time -= dt;
  s.energy -= 0.8 * dt;
  s.spawn -= dt;
  s.rival -= dt;
  s.mute = Math.max(0, s.mute - dt);

  if (s.rival <= 0) {
    s.rival = 12;
    if (s.mute <= 0) { s.feed = pick(RIVAL); s.energy -= 8; beep(180, 0.3); }
  }
  if (s.spawn <= 0 && s.cards.length < 4) spawnCard(s);

  for (const c of s.cards) {
    if (s.held !== c.id) {
      c.life -= dt;
      c.done = 0;
      continue;
    }
    c.done += dt / HOLD;
    s.energy -= (12 / HOLD) * dt;
    if (c.done >= 1) { // held too long: bug
      s.held = null;
      s.combo = 0;
      s.energy -= 8;
      s.feed = "You overworked it. New bug!";
      beep(90, 0.4);
    }
  }
  s.cards = s.cards.filter(c => c.done < 1 && c.life > 0);

  // the lerp: the bar chases what looks good, not what is true
  s.bar += (Math.min(100, s.shipped + s.flex) - s.bar) * Math.min(1, dt * 4);

  if (s.energy <= 0 || s.time <= 0) {
    s.outcome = s.energy <= 0 ? "burnout" : s.shipped >= s.target ? "shipped" : "larped";
    s.phase = "over";
    s.held = null;
  }
}

export function releaseCard(s: Run) {
  const c = s.cards.find(c => c.id === s.held);
  s.held = null;
  if (!c || c.done < SWEET) return;
  s.combo++;
  s.shipped = Math.min(100, s.shipped + 5 + Math.min(s.combo, 4));
  s.proof++;
  s.log.push({ text: c.text, works: true });
  s.cards = s.cards.filter(k => k.id !== c.id);
  beep(500 + s.combo * 80);
}

export function act(s: Run, id: number) {
  const card = s.cards.find(c => c.id === id);
  if (!card) return;
  if (card.ship) { s.held = id; return; }

  beep(s.proof > 0 ? 520 : 240);
  if (s.proof > 0) s.proof--;
  else {
    s.flex = Math.min(100, s.flex + 14);
    s.log.push({ text: card.text, works: false });
  }
  s.energy = Math.min(100, s.energy + 10);
  s.cards = s.cards.filter(c => c.id !== id);
}

export function muteChat(s: Run) {
  if (s.mute > 0) return;
  s.mute = 8;
  s.feed = "";
  s.cards = s.cards.filter(c => c.ship);
}

export function cutScope(s: Run) {
  if (s.target <= 36) return;
  s.target -= 12;
  s.time -= 5;
}