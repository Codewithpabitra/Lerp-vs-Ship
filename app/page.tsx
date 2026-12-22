"use client";
import { useEffect, useReducer, useRef, useState } from "react";

const SHIP = [
  "Fix the auth bug",
  "Write the API route",
  "Test on mobile",
  "Deploy it",
  "Handle the empty state",
  "Write the README",
];
const LARP = [
  "Post “we’re cooking”",
  "Redo the logo",
  "Add “AI-powered”",
  "Tweet a blurred screenshot",
  "Rename the repo",
  "Make a waitlist",
];
const ROUND = 60,
  HOLD = 2.2,
  LIFE = 4.8;

type Card = {
  id: number;
  ship: boolean;
  text: string;
  x: number;
  y: number;
  life: number;
  done: number;
};
type Run = {
  phase: "intro" | "play" | "over";
  time: number;
  energy: number;
  shipped: number;
  flex: number;
  proof: number;
  bar: number;
  cards: Card[];
  next: number;
  spawn: number;
  outcome: string;
};
type Board = {
  top: { nickname: string; shipped: number }[];
  larpedPct: number;
};

const fresh = (): Run => ({
  phase: "intro",
  time: ROUND,
  energy: 100,
  shipped: 0,
  flex: 0,
  proof: 0,
  bar: 0,
  cards: [],
  next: 1,
  spawn: 0,
  outcome: "",
});
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];

// two print layers that slide apart the more you larp
const DRIFT =
  "font-extrabold leading-[0.9] tracking-tighter [text-shadow:var(--drift)_calc(var(--drift)*0.5)_0_#ff3d9acc,calc(var(--drift)*-1)_0_0_#1f3bff99] motion-reduce:[text-shadow:none]";
const BTN =
  "cursor-pointer border-[3px] border-[#14213d] px-5 py-3 font-extrabold shadow-[5px_5px_0_#ff3d9a] active:translate-x-[5px] active:translate-y-[5px] active:shadow-none disabled:opacity-40";

export default function Game() {
  const g = useRef<Run>(fresh());
  const held = useRef<number | null>(null);
  const [, draw] = useReducer((n: number) => n + 1, 0);
  const [name, setName] = useState("");
  const [saved, setSaved] = useState("");
  const [board, setBoard] = useState<Board | null>(null);
  const s = g.current;

  const load = () =>
    fetch("/api/runs")
      .then((r) => (r.ok ? r.json() : null))
      .then(setBoard)
      .catch(() => {});
  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    let last = performance.now();
    const t = setInterval(() => {
      const now = performance.now(),
        dt = Math.min((now - last) / 1000, 0.2);
      last = now;
      const s = g.current;
      if (s.phase !== "play") return;
      s.time -= dt;
      s.energy -= 0.8 * dt;
      s.spawn -= dt;
      if (s.spawn <= 0 && s.cards.length < 4) {
        const used = s.cards.map((c) => c.y);
        const y = [0, 1, 2, 3].find((n) => !used.includes(n))!;
        const ship = Math.random() < 0.55;
        s.cards.push({
          id: s.next++,
          ship,
          text: pick(ship ? SHIP : LARP),
          x: Math.random(),
          y,
          life: LIFE,
          done: 0,
        });
        s.spawn = 0.9;
      }
      for (const c of s.cards) {
        if (held.current === c.id) {
          c.done += dt / HOLD;
          s.energy -= (12 / HOLD) * dt;
        } else {
          c.life -= dt;
          c.done = Math.max(0, c.done - dt);
        }
        if (c.done >= 1) {
          s.shipped = Math.min(100, s.shipped + 6);
          s.proof++;
          held.current = null;
        }
      }
      s.cards = s.cards.filter((c) => c.done < 1 && c.life > 0);
      // the lerp: the bar chases what looks good, not what is true
      s.bar +=
        (Math.min(100, s.shipped + s.flex) - s.bar) * Math.min(1, dt * 4);
      if (s.energy <= 0 || s.time <= 0) {
        s.outcome =
          s.energy <= 0 ? "burnout" : s.shipped >= 60 ? "shipped" : "larped";
        s.phase = "over";
        held.current = null;
      }
      draw();
    }, 40);
    const up = () => {
      held.current = null;
    };
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      clearInterval(t);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  const start = () => {
    g.current = { ...fresh(), phase: "play" };
    setSaved("");
    draw();
  };

  const act = (c: Card) => {
    if (c.ship) {
      held.current = c.id;
      return;
    }
    // a post backed by proof is honest; without proof it is larping
    if (s.proof > 0) s.proof--;
    else s.flex = Math.min(100, s.flex + 14);
    s.energy = Math.min(100, s.energy + 10);
    s.cards = s.cards.filter((k) => k.id !== c.id);
    draw();
  };

  const save = async () => {
    setSaved("Saving…");
    try {
      let playerId = Math.random().toString(36).slice(2);
      try {
        playerId = localStorage.getItem("playerId") ?? playerId;
        localStorage.setItem("playerId", playerId);
      } catch {}
      const r = await fetch("/api/runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nickname: name,
          playerId,
          shipped: s.shipped,
          flex: s.flex,
          outcome: s.outcome,
        }),
      });
      if (!r.ok) throw new Error((await r.json().catch(() => null))?.error);
      setSaved("Saved");
      load();
    } catch (e) {
      setSaved((e as Error).message || "Couldn’t save. Try again.");
    }
  };

  const over = s.phase === "over";
  const shown = Math.round(over ? s.shipped : s.bar);

  return (
    <main
      className="mx-auto max-w-xl select-none p-5"
      style={{ "--drift": `${(s.flex / 100) * 9}px` } as React.CSSProperties}
    >
      <header>
        <div
          key={over ? "truth" : "lie"}
          className={`${DRIFT} text-[clamp(5rem,28vw,11rem)] tabular-nums ${over ? "text-[#1f3bff] transition-transform duration-500 starting:scale-150" : ""}`}
        >
          {shown}%
        </div>
        <p>{over ? "actually done" : "done, apparently"}</p>
        <div className="mt-2 h-5 border-[3px] border-[#14213d]">
          <div className="h-full bg-[#1f3bff]" style={{ width: `${shown}%` }} />
        </div>
      </header>

      {s.phase === "intro" && (
        <section className="mt-7 grid gap-4">
          <h1 className={`${DRIFT} text-6xl`}>Larp vs. Ship</h1>
          <p>
            Deadline in 60 seconds. Will you build the project, or just look
            like you did?
          </p>
          <div className="-rotate-1 bg-[#1f3bff] p-4 text-white">
            <b>Hold blue: real work.</b>
            <br />
            Builds your project, costs energy, earns 1 proof.
          </div>
          <div className="rotate-1 rounded-3xl bg-[#ff3d9a] p-4">
            <b>Tap pink: post about it.</b>
            <br />
            Gives energy. With proof it’s honest. Without proof it’s larping.
          </div>
          <p>
            <b>Win:</b> finish 60% for real without running out of energy.
          </p>
          <button
            className={`${BTN} justify-self-start bg-[#14213d] text-white`}
            onClick={start}
          >
            Start building
          </button>
        </section>
      )}

      {s.phase === "play" && (
        <>
          <div className="mt-4 flex justify-between font-extrabold">
            <span>{Math.ceil(s.time)}s left</span>
            <span>Proof {s.proof}</span>
            <span>Energy {Math.ceil(s.energy)}</span>
          </div>
          <div className="relative mt-3 h-[390px] touch-none">
            {s.cards.map((c) => (
              <button
                key={c.id}
                className={`absolute flex h-[21%] w-[65%] cursor-pointer touch-none items-center justify-between gap-2 overflow-hidden px-4 text-left text-lg font-extrabold leading-tight text-white mix-blend-multiply ${c.ship ? "-rotate-1 bg-[#1f3bff]" : "rotate-2 rounded-full bg-[#ff3d9a]"}`}
                style={{
                  left: `${c.x * 35}%`,
                  top: `${c.y * 25}%`,
                  opacity: Math.min(1, 0.35 + c.life / 2),
                }}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.currentTarget.releasePointerCapture(e.pointerId);
                  act(c);
                }}
                onPointerLeave={() => {
                  if (held.current === c.id) held.current = null;
                }}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" || e.repeat) return;
                  e.preventDefault();
                  act(c);
                }}
                onKeyUp={() => {
                  held.current = null;
                }}
              >
                <span
                  className="absolute inset-y-0 left-0 bg-[#14213d]"
                  style={{ width: `${c.done * 100}%` }}
                />
                <span className="relative">{c.text}</span>
                <small className="relative">
                  {c.ship ? "hold" : s.proof > 0 ? "honest" : "larp"}
                </small>
              </button>
            ))}
          </div>
        </>
      )}

      {over && (
        <section className="mt-7 grid justify-items-start gap-4">
          <h2 className={`${DRIFT} text-5xl`}>
            {s.outcome === "shipped"
              ? "You shipped it."
              : s.outcome === "burnout"
                ? "You burned out."
                : "You larped."}
          </h2>
          <p>
            You looked {Math.round(Math.min(100, s.shipped + s.flex))}% done.
            You were {s.shipped}% done.
          </p>
          {saved === "Saved" ? (
            <p>Saved to the board.</p>
          ) : (
            <div className="flex gap-3">
              <input
                className="min-w-0 border-[3px] border-[#14213d] bg-white px-3"
                value={name}
                maxLength={16}
                placeholder="Nickname"
                aria-label="Nickname"
                onChange={(e) => setName(e.target.value)}
              />
              <button
                className={`${BTN} bg-[#14213d] text-white`}
                disabled={!name.trim() || saved === "Saving…"}
                onClick={save}
              >
                Save score
              </button>
            </div>
          )}
          {saved && saved !== "Saved" && saved !== "Saving…" && (
            <p role="alert">{saved}</p>
          )}
          <button className={BTN} onClick={start}>
            Play again
          </button>
        </section>
      )}

      {s.phase !== "play" && board && board.top.length > 0 && (
        <footer className="mt-8 border-t-[3px] border-[#14213d] pt-3">
          <p>
            {board.larpedPct}% of players larped or burned out. Top shippers:
          </p>
          <ol>
            {board.top.map((r, i) => (
              <li key={i} className="flex justify-between py-1">
                <span>{r.nickname}</span>
                <span>{r.shipped}%</span>
              </li>
            ))}
          </ol>
        </footer>
      )}
    </main>
  );
}
