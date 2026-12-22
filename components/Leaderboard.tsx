"use client";
import { useEffect, useState } from "react";

type Board = { top: { nickname: string; shipped: number }[]; larpedPct: number };

export default function Leaderboard({ version }: { version: number }) {
  const [board, setBoard] = useState<Board | null>(null);

  useEffect(() => {
    fetch("/api/runs").then(r => (r.ok ? r.json() : null)).then(setBoard).catch(() => {});
  }, [version]);

  if (!board?.top.length) return null;
  return (
    <footer className="mt-8 border-t-[3px] border-[#14213d] pt-3">
      <p>{board.larpedPct}% of players larped or burned out. Top shippers:</p>
      <ol>
        {board.top.map((r, i) => (
          <li key={i} className="flex justify-between py-1"><span>{r.nickname}</span><span>{r.shipped}%</span></li>
        ))}
      </ol>
    </footer>
  );
}