import { BTN, DRIFT } from "./ui";

export default function Intro({ onStart }: { onStart: () => void }) {
  return (
    <section className="mt-7 grid gap-4">
      <h1 className={`${DRIFT} text-6xl`}>Larp vs. Ship</h1>
      <p>Deadline in 60 seconds. Will you build the project, or just look like you did?</p>
      <div className="-rotate-1 bg-[#1f3bff] p-4 text-white"><b>Hold blue: real work.</b><br />Builds your project, costs energy, earns 1 proof.</div>
      <div className="rotate-1 rounded-3xl bg-[#ff3d9a] p-4"><b>Tap pink: post about it.</b><br />Gives energy. With proof it’s honest. Without proof it’s larping.</div>
      <p><b>Win:</b> finish 60% for real without running out of energy.</p>
      <button className={`${BTN} justify-self-start bg-[#14213d] text-white`} onClick={onStart}>Start building</button>
    </section>
  );
}