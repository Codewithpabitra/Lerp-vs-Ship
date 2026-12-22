"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { act, cutScope, fresh, muteChat, tick, type Run , releaseCard} from "@/lib/game";
import { beep } from "@/lib/sound";

export function useGame() {
  const g = useRef<Run>(fresh());
  const [run, setRun] = useState<Run>(fresh);
  const sync = useCallback(() => {
    const s = g.current;
    setRun({ ...s, cards: s.cards.map(c => ({ ...c })), log: [...s.log] });
  }, []);
  const release = useCallback(() => { releaseCard(g.current); sync(); }, [sync]);

  useEffect(() => {
    let last = performance.now();
    const t = setInterval(() => {
      const now = performance.now(), dt = Math.min((now - last) / 1000, 0.2);
      last = now;
      if (g.current.phase !== "play") return;
      tick(g.current, dt);
      sync();
    }, 40);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      clearInterval(t);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, [sync, release]);

  const start = () => { beep(440); g.current = { ...fresh(), phase: "play" }; sync(); };
  const press = (id: number) => { act(g.current, id); sync(); };
  const mute = () => { muteChat(g.current); sync(); };
  const cut = () => { cutScope(g.current); sync(); };

  return { run, start, press, release, mute, cut };
}