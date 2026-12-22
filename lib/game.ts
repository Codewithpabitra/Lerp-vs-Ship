import { beep } from "./sound";

const SHIP = ["Fix the auth bug", "Write the API route", "Test on mobile", "Deploy it", "Handle the empty state", "Write the README"];
const LARP = ["Post “we’re cooking”", "Redo the logo", "Add “AI-powered”", "Tweet a blurred screenshot", "Rename the repo", "Make a waitlist"];
const RIVAL = ["Group chat: “just launched!! 🚀”", "A friend posted a slick demo", "“Bro, are you even building?”"];
const ROUND = 60, HOLD = 2.2, LIFE = 4.8;

export type Card = { id: number; ship: boolean; text: string; x: number; y: number; life: number; done: number };
export type Run = {
  phase: "intro" | "play" | "over";
  outcome: "" | "shipped" | "larped" | "burnout";
  time: number; energy: number; shipped: number; flex: number; proof: number; bar: number;
  next: number; spawn: number; rival: number; feed: string; held: number | null;
  cards: Card[];
  log: { text: string; works: boolean }[];
};

export const fresh = (): Run => ({
  phase: "intro", outcome: "", time: ROUND, energy: 100, shipped: 0, flex: 0, proof: 0, bar: 0,
  next: 1, spawn: 0, rival: 10, feed: "", held: null, cards: [], log: [],
});

const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];

function spawnCard(s: Run) {
  const used = s.cards.map(c => c.y);
  const y = [0, 1, 2, 3].find(n => !used.includes(n))!;
  const ship = Math.random() < 0.55;
  s.cards.push({ id: s.next++, ship, text: pick(ship ? SHIP : LARP), x: Math.random(), y, life: LIFE, done: 0 });
  s.spawn = 0.9;
}

export function tick(s: Run, dt: number) {
  s.time -= dt;
  s.energy -= 0.8 * dt;
  s.spawn -= dt;
  s.rival -= dt;

  if (s.rival <= 0) { s.feed = pick(RIVAL); s.energy -= 8; s.rival = 12; beep(180, 0.3); }
  if (s.spawn <= 0 && s.cards.length < 4) spawnCard(s);

  for (const c of s.cards) {
    if (s.held === c.id) {
      c.done += dt / HOLD;
      s.energy -= (12 / HOLD) * dt;
    } else {
      c.life -= dt;
      c.done = Math.max(0, c.done - dt);
    }
    if (c.done >= 1) {
      s.shipped = Math.min(100, s.shipped + 6);
      s.proof++;
      s.log.push({ text: c.text, works: true });
      s.held = null;
      beep(660);
    }
  }
  s.cards = s.cards.filter(c => c.done < 1 && c.life > 0);

  // the lerp: the bar chases what looks good, not what is true
  s.bar += (Math.min(100, s.shipped + s.flex) - s.bar) * Math.min(1, dt * 4);

  if (s.energy <= 0 || s.time <= 0) {
    s.outcome = s.energy <= 0 ? "burnout" : s.shipped >= 60 ? "shipped" : "larped";
    s.phase = "over";
    s.held = null;
  }
}

export function act(s: Run, id: number) {
  const card = s.cards.find(c => c.id === id);
  if (!card) return;
  if (card.ship) { s.held = id; return; }

  // a post backed by proof is honest; without proof it is larping
  beep(s.proof > 0 ? 520 : 240);
  if (s.proof > 0) s.proof--;
  else {
    s.flex = Math.min(100, s.flex + 14);
    s.log.push({ text: card.text, works: false });
  }
  s.energy = Math.min(100, s.energy + 10);
  s.cards = s.cards.filter(c => c.id !== id);
}