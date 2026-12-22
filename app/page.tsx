"use client";
import { useState } from "react";
import Desk from "@/components/Desk";
import Intro from "@/components/Intro";
import Leaderboard from "@/components/Leaderboard";
import Meter from "@/components/Meter";
import Results from "@/components/Results";
import { useGame } from "@/hooks/useGame";

export default function Page() {
  const { run, start, press, release, mute, cut } = useGame();
  const [version, setVersion] = useState(0);

  return (
    <main className="mx-auto max-w-xl select-none p-5" style={{ "--drift": `${(run.flex / 100) * 9}px` } as React.CSSProperties}>
      <Meter run={run} />
      {run.phase === "intro" && <Intro onStart={start} />}
      {run.phase === "play" && <Desk run={run} onPress={press} onRelease={release} onMute={mute} onCut={cut} />}
      {run.phase === "over" && <Results run={run} onRestart={start} onSaved={() => setVersion(v => v + 1)} />}
      {run.phase !== "play" && <Leaderboard version={version} />}
    </main>
  );
}