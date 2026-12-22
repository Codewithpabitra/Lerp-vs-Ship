import type { Run } from "@/lib/game";
import { BTN } from "./ui";

type Props = {
  run: Run;
  onPress: (id: number) => void;
  onRelease: () => void;
  onMute: () => void;
  onCut: () => void;
};

export default function Desk({
  run,
  onPress,
  onRelease,
  onMute,
  onCut,
}: Props) {
  return (
    <>
      <div className="mt-4 flex justify-between font-extrabold">
        <span>{Math.ceil(run.time)}s left</span>
        <span>Proof {run.proof}</span>
        <span>Energy {Math.ceil(run.energy)}</span>
        {run.combo > 1 && (
          <span className="text-[#c4146b]">Combo ×{run.combo}</span>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button className={BTN} disabled={run.mute > 0} onClick={onMute}>
          {run.mute > 0 ? `Muted ${Math.ceil(run.mute)}s` : "Mute chat"}
        </button>
        <button className={BTN} disabled={run.target <= 36} onClick={onCut}>
          Cut scope
        </button>
        <b>Goal {run.target}%</b>
      </div>
      {run.feed && (
        <p
          key={run.feed}
          role="status"
          className="mt-3 -rotate-1 border-[3px] border-[#14213d] bg-white p-2 font-extrabold transition-transform starting:scale-110"
        >
          {run.feed}
        </p>
      )}
      <div className="relative mt-3 h-97.5 touch-none">
        {run.cards.map((c) => (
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
              onPress(c.id);
            }}
            onPointerLeave={() => {
              if (run.held === c.id) onRelease();
            }}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.repeat) {
                e.preventDefault();
                onPress(c.id);
              }
            }}
            onKeyUp={onRelease}
          >
            <span
              className="absolute inset-y-0 left-0 bg-[#14213d]"
              style={{ width: `${c.done * 100}%` }}
            />
            {c.ship && (
              <span className="absolute inset-y-0 right-0 w-[35%] bg-white/35" />
            )}

            <small className="relative">
              {c.ship ? "release in zone" : run.proof > 0 ? "honest" : "larp"}
            </small>
            <span className="relative">{c.text}</span>
            <small className="relative">
              {c.ship ? "hold" : run.proof > 0 ? "honest" : "larp"}
            </small>
          </button>
        ))}
      </div>
    </>
  );
}
