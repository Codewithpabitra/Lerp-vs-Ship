import type { Run } from "@/lib/game";
import { DRIFT } from "./ui";

export default function Meter({ run }: { run: Run }) {
  const over = run.phase === "over";
  const shown = Math.round(over ? run.shipped : run.bar);
  return (
    <header>
      <div key={over ? "truth" : "lie"} className={`${DRIFT} text-[clamp(5rem,28vw,11rem)] tabular-nums ${over ? "text-[#1f3bff] transition-transform duration-500 starting:scale-150" : ""}`}>{shown}%</div>
      <p>{over ? "actually done" : "done, apparently"}</p>
      <div className="mt-2 h-5 border-[3px] border-[#14213d]">
        <div className="h-full bg-[#1f3bff]" style={{ width: `${shown}%` }} />
      </div>
    </header>
  );
}