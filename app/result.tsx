"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { BRAND } from "@/lib/brand";
import { saveFile } from "@/lib/draw";
import { drawReportPdf } from "@/lib/report-pdf";
import type { Band, Fate } from "@/lib/scoring";
import type { ResultData } from "./assessment";
import Logo from "./logo";
import Robot, { type Mood } from "./robot";
import Share from "./share";

const HEADLINE: Record<Band, string> = {
  low: "Mostly no. Your work is hard to hand over.",
  medium: "Not all of it. But part of your week is changing.",
  high: "A big part of it could change.",
  very_high: "Most of these tasks are under real pressure.",
};
const MOOD: Record<Band, Mood> = { low: "happy", medium: "calm", high: "concerned", very_high: "concerned" };
const FATES = ["ai", "help", "stays"] as const;
const FATE: Record<Fate, { label: string; note: string; empty: string }> = {
  ai: { label: "AI can do most of this", note: "Hand it over, then check the output.", empty: "Nothing here. AI cannot run any of your tasks mostly alone." },
  help: { label: "AI will speed this up", note: "You stay in charge, but it takes less time.", empty: "Nothing here." },
  stays: { label: "Stays with you", note: "Put more of your time here.", empty: "Nothing sits fully here yet. See what protects you below." },
};

function useCountUp(target: number) {
  const [value, setValue] = useState(target);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 1300));
      setValue(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

export default function Result({ data, jobTitle, name, headingRef, onRestart }: {
  data: ResultData;
  jobTitle: string;
  name: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onRestart: () => void;
}) {
  const { score, report } = data;
  const shown = useCountUp(score.value);
  const tasks = [...score.tasks].sort((a, b) => b.pressure - a.pressure);
  const groups = FATES.map((fate) => {
    const list = tasks.filter((t) => t.fate === fate);
    return { fate, list, share: list.reduce((sum, t) => sum + t.share, 0) };
  });

  const title = name ? `${name}'s report` : "Your report";
  const art = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState<"" | "busy" | "done" | "failed">("");

  async function saveReport() {
    const robot = art.current?.querySelector<SVGSVGElement>(".robot");
    const logo = art.current?.querySelector<SVGSVGElement>(".wordmark");
    if (!robot || !logo || saving === "busy") return;
    setSaving("busy");
    try {
      const { hostname, host } = window.location;
      const pdf = await drawReportPdf({
        title, jobTitle, report, robot, logo, headline: HEADLINE[score.band], band: score.band,
        value: score.value, low: score.low, high: score.high,
        groups: groups.map((g) => ({
          fate: g.fate, share: g.share, label: FATE[g.fate].label, tasks: g.list.map((t) => t.name),
          note: g.list.length > 0 ? FATE[g.fate].note : FATE[g.fate].empty,
        })),
        tasks: tasks.map((t) => ({ ...t, percent: Math.round(t.pressure * 100) })),
        site: /^(localhost|[\d.]+)$/.test(hostname) ? BRAND : host.replace(/^www\./, ""),
      });
      const safe = name.replace(/[\\/:*?"<>|.]/g, "").trim();
      saveFile(pdf, `${BRAND} report${safe ? ` - ${safe}` : ""}.pdf`);
      setSaving("done");
    } catch {
      setSaving("failed");
    }
  }

  return (
    <main className="result">
      <header className={`verdict ${score.band}`}>
        <div className="inner">
          <div>
            <p className="job">{name && <strong>{title}</strong>}{jobTitle}</p>
            <p className="number">
              <span aria-hidden="true">{shown}<small>%</small></span>
              <span className="hidden">{score.value} percent</span>
            </p>
            <p className="caption">of your work could be done by AI</p>
          </div>
          <Robot mood={MOOD[score.band]} />
          <div className="words">
            <h1 ref={headingRef} tabIndex={-1}>{HEADLINE[score.band]}</h1>
            <div className="meter" aria-hidden="true">
              <div className="rail">
                <span className="range" style={{ left: `${score.low}%`, width: `${score.high - score.low}%` }} />
                <span className="pin" style={{ left: `${score.value}%` }} />
              </div>
              <div className="ends"><span>0% Little change</span><span>100% Big change</span></div>
            </div>
            <p>
              Likely between {score.low}% and {score.high}%. <strong>This is not your chance of losing your job.</strong>
            </p>
          </div>
        </div>
      </header>

      <div className="page">
        <section aria-labelledby="short">
          <h2 id="short">The short version</h2>
          <p className="lead">{report.answer}</p>
          <div className="week" aria-hidden="true">
            {groups.filter((g) => g.share > 0).map((g) => (
              <span key={g.fate} className={`block ${g.fate}`} style={{ flexGrow: g.share }} />
            ))}
          </div>
          <ul className="groups">
            {groups.map(({ fate, list, share }) => (
              <li key={fate} className={fate}>
                <p className="big-share">{share}%<small> of your week</small></p>
                <h3>{FATE[fate].label}</h3>
                <p>{list.length > 0 ? FATE[fate].note : FATE[fate].empty}</p>
                {list.length > 0 && <ul>{list.map((t, i) => <li key={i}>{t.name}</li>)}</ul>}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="tasks">
          <h2 id="tasks">Each task, and why</h2>
          <p className="quiet">Most exposed first. The bar shows how much of that task AI could do.</p>
          <ul className="map">
            {tasks.map((t, i) => {
              const percent = Math.round(t.pressure * 100);
              return (
                <li key={i} className={t.fate}>
                  <div className="row"><h3>{t.name}</h3><strong>{percent}%</strong></div>
                  <div className="bar" aria-hidden="true"><span style={{ width: `${percent}%` }} /></div>
                  <p className="meta">{FATE[t.fate].label}. Takes {t.share}% of your week.</p>
                  {t.reason && <p>{t.reason}</p>}
                </li>
              );
            })}
          </ul>
        </section>

        {(report.protections.length > 0 || report.timing) && (
          <section className="shield" aria-labelledby="protect">
            <h2 id="protect">What protects you</h2>
            <Points items={report.protections} />
            {report.timing && <p><strong>What could change the pace:</strong> {report.timing}</p>}
          </section>
        )}

        <section aria-labelledby="plan">
          <h2 id="plan">Your plan</h2>
          <div className="plan">
            <div><h3>Next 30 days</h3><Points items={report.next30Days} ordered /></div>
            <div><h3>Next 6 months</h3><Points items={report.next6Months} ordered /></div>
          </div>
        </section>

        <section aria-labelledby="keep">
          <h2 id="keep">Keep your report</h2>
          <div className="keep">
            <p>We do not save your report. Download it now, because it disappears when you close this page.</p>
            <button className="primary big" aria-disabled={saving === "busy"} onClick={saveReport}>
              {saving === "busy" ? "Making your PDF" : "Download report (PDF)"}
            </button>
            <p role="status">
              {saving === "done" && "Downloaded. Look in your downloads folder."}
              {saving === "failed" && "We could not make the PDF in this browser. Try again, or open this site in Chrome or Safari."}
            </p>
          </div>
          <div ref={art} hidden><Robot mood={MOOD[score.band]} /><Logo /></div>
        </section>

        <Share
          name={name}
          value={score.value} band={score.band} mood={MOOD[score.band]} jobTitle={jobTitle}
          shares={{ ai: groups[0].share, help: groups[1].share, stays: groups[2].share }}
        />

        <details>
          <summary>How we worked this out, and what we guessed</summary>
          <p>
            AI rated how much of each task current tools can do and what protects it, using your answers. Fixed code then
            weighed each task by the time it takes and added them up to {score.value}%. The ratings are estimates and can
            be wrong, so do not make a big career decision on this alone.
          </p>
          {report.unsure.length > 0 && <><p><strong>What we had to guess:</strong></p><Points items={report.unsure} /></>}
          <p>
            We look at tasks instead of job titles, like the{" "}
            <a href="https://www.ilo.org/publications/generative-ai-and-jobs-refined-global-index-occupational-exposure">ILO study of jobs and generative AI</a>,
            which finds that jobs are more likely to change than disappear.
          </p>
        </details>
        <button className="text" onClick={onRestart}>Check another job</button>
      </div>
    </main>
  );
}

function Points({ items, ordered }: { items: string[]; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return <Tag className="points">{items.map((item, i) => <li key={i}>{item}</li>)}</Tag>;
}
