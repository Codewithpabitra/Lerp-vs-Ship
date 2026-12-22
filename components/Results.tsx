import { useState } from "react";
import type { Run } from "@/lib/game";
import { BTN, DRIFT } from "./ui";

const TITLE = { shipped: "You shipped it.", larped: "You larped.", burnout: "You burned out.", "": "" };

function playerId() {
  let id = Math.random().toString(36).slice(2);
  try {
    id = localStorage.getItem("playerId") ?? id;
    localStorage.setItem("playerId", id);
  } catch {}
  return id;
}

export default function Results({ run, onRestart, onSaved }: { run: Run; onRestart: () => void; onSaved: () => void }) {
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");

  const save = async () => {
    setStatus("saving");
    setError("");
    try {
      const r = await fetch("/api/runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname: name, playerId: playerId(), shipped: run.shipped, flex: run.flex, outcome: run.outcome }),
      });
      if (!r.ok) throw new Error((await r.json().catch(() => null))?.error);
      setStatus("saved");
      onSaved();
    } catch (e) {
      setStatus("idle");
      setError((e as Error).message || "Couldn’t save. Try again.");
    }
  };

  return (
    <section className="mt-7 grid justify-items-start gap-4">
      <h2 className={`${DRIFT} text-5xl`}>{TITLE[run.outcome]}</h2>
      <p>You looked {Math.round(Math.min(100, run.shipped + run.flex))}% done. You were {run.shipped}% done.</p>
      <div>
        <b>The judge tries your demo:</b>
        <ul>
          {run.log.map((l, i) => (
            <li key={i} style={{ transitionDelay: `${i * 150}ms` }} className={`transition-opacity starting:opacity-0 ${l.works ? "text-[#1f3bff]" : "text-[#c4146b]"}`}>
              {l.works ? "✓" : "✗"} {l.text}: {l.works ? "works" : "nothing there"}
            </li>
          ))}
        </ul>
      </div>
      {status === "saved" ? <p>Saved to the board.</p> : (
        <div className="flex gap-3">
          <input className="min-w-0 select-text border-[3px] border-[#14213d] bg-white px-3" value={name} maxLength={16} placeholder="Nickname" aria-label="Nickname" onChange={e => setName(e.target.value)} />
          <button className={`${BTN} bg-[#14213d] text-white`} disabled={name.trim().length < 2 || status === "saving"} onClick={save}>{status === "saving" ? "Saving…" : "Save score"}</button>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      <button className={BTN} onClick={onRestart}>Play again</button>
    </section>
  );
}