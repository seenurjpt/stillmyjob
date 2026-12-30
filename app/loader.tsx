"use client";

import { useEffect, useState } from "react";
import type { Task } from "@/lib/scoring";
import Robot from "./robot";

const REPORT_STAGES = [
  "Reading your answers again",
  "Checking each task against what AI can do today",
  "Looking for what protects you",
  "Writing your plan",
];

export type LoaderKind = "profile" | "question" | "report";

export default function Loader({ kind, tasks = [], name = "" }: { kind: LoaderKind; tasks?: Task[]; name?: string }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 2000);
    return () => clearInterval(timer);
  }, []);

  const title =
    kind === "profile" ? "Reading about your work" : kind === "question" ? "Thinking of your next question" : name ? `Making ${name}'s report` : "Making your report";
  const line =
    kind === "report"
      ? REPORT_STAGES[Math.min(Math.floor(tick / 4), REPORT_STAGES.length - 1)]
      : kind === "profile"
        ? "Turning what you wrote into a list of tasks"
        : "It depends on what you just told us";

  return (
    <main className="loader" aria-busy="true">
      <Robot mood="thinking" />
      <div role="status">
        <h1>{title}</h1>
        <p className="lead">{line}<span className="dots" aria-hidden="true"><i /><i /><i /></span></p>
      </div>
      <div className="track" aria-hidden="true"><span /></div>
      {kind === "report" && (
        <>
          <ul className="scan" aria-hidden="true">
            {tasks.map((t, i) => <li key={i} className={i === tick % tasks.length ? "on" : ""}>{t.name}</li>)}
          </ul>
          <p className="quiet">This can take up to a minute. Please keep this page open.</p>
        </>
      )}
    </main>
  );
}
