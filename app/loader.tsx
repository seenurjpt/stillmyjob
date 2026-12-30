"use client";

import { useEffect, useState } from "react";
import type { Task } from "@/lib/scoring";
import { LANG, WORDS, type Language } from "@/lib/words";
import Robot from "./robot";

export type LoaderKind = "profile" | "question" | "report";

export default function Loader({ kind, tasks = [], name = "", language = "english" }: { kind: LoaderKind; tasks?: Task[]; name?: string; language?: Language }) {
  const w = WORDS[language];
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 2000);
    return () => clearInterval(timer);
  }, []);

  const title =
    kind === "profile" ? "Reading about your work" : kind === "question" ? w.nextQuestion : w.making(name);
  const line =
    kind === "report"
      ? w.stages[Math.min(Math.floor(tick / 4), w.stages.length - 1)]
      : kind === "profile"
        ? "Turning what you wrote into a list of tasks"
        : w.nextQuestionNote;

  return (
    <main className="loader" lang={LANG[language]} aria-busy="true">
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
          <p className="quiet">{w.wait}</p>
        </>
      )}
    </main>
  );
}
