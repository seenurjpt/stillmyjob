"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { BRAND } from "@/lib/brand";
import { saveFile } from "@/lib/draw";
import { drawReportPdf } from "@/lib/report-pdf";
import type { Band, Fate } from "@/lib/scoring";
import { LANG, WORDS, type Language } from "@/lib/words";
import type { ResultData } from "./assessment";
import Logo from "./logo";
import Robot, { type Mood } from "./robot";
import Share from "./share";

const MOOD: Record<Band, Mood> = { low: "happy", medium: "calm", high: "concerned", very_high: "concerned" };
const FATES = ["ai", "help", "stays"] as const;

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

export default function Result({ language, data, jobTitle, name, headingRef, onRestart }: {
  language: Language;
  data: ResultData;
  jobTitle: string;
  name: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onRestart: () => void;
}) {
  const { score, report } = data;
  const w = WORDS[language];
  const shown = useCountUp(score.value);
  const tasks = [...score.tasks].sort((a, b) => b.pressure - a.pressure);
  const groups = FATES.map((fate) => {
    const list = tasks.filter((t) => t.fate === fate);
    return { fate, list, share: list.reduce((sum, t) => sum + t.share, 0) };
  });

  const title = w.title(name);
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
        words: w,
        title, jobTitle, report, robot, logo, headline: w.headline[score.band], band: score.band,
        value: score.value, low: score.low, high: score.high,
        groups: groups.map((g) => ({
          fate: g.fate, share: g.share, label: w.fate[g.fate].label, tasks: g.list.map((t) => t.name),
          note: g.list.length > 0 ? w.fate[g.fate].note : w.fate[g.fate].empty,
        })),
        tasks: tasks.map((t) => ({ ...t, percent: Math.round(t.pressure * 100) })),
        site: /^(localhost|[\d.]+)$/.test(hostname) ? BRAND : host.replace(/^www\./, ""),
      });
      const safe = name.replace(/[\\/:*?"<>|.]/g, "").trim();
      saveFile(pdf, `${BRAND} report${safe ? ` - ${safe}` : ""}.pdf`);
      setSaving("done");
    } catch (error) {
      console.error("PDF failed", error);
      setSaving("failed");
    }
  }

  return (
    <main className="result" lang={LANG[language]}>
      <header className={`verdict ${score.band}`}>
        <div className="inner">
          <div>
            <p className="job">{name && <strong>{title}</strong>}{jobTitle}</p>
            <p className="number">
              <span aria-hidden="true">{shown}<small>%</small></span>
              <span className="hidden">{score.value} percent</span>
            </p>
            <p className="caption">{w.caption}</p>
          </div>
          <Robot mood={MOOD[score.band]} />
          <div className="words">
            <h1 ref={headingRef} tabIndex={-1}>{w.headline[score.band]}</h1>
            <div className="meter" aria-hidden="true">
              <div className="rail">
                <span className="range" style={{ left: `${score.low}%`, width: `${score.high - score.low}%` }} />
                <span className="pin" style={{ left: `${score.value}%` }} />
              </div>
              <div className="ends"><span>0% {w.little}</span><span>100% {w.big}</span></div>
            </div>
            <p>
              {w.between(score.low, score.high)} <strong>{w.notChance}</strong>
            </p>
          </div>
        </div>
      </header>

      <div className="page">
        <section aria-labelledby="short">
          <h2 id="short">{w.short}</h2>
          <p className="lead">{report.answer}</p>
          <div className="week" aria-hidden="true">
            {groups.filter((g) => g.share > 0).map((g) => (
              <span key={g.fate} className={`block ${g.fate}`} style={{ flexGrow: g.share }} />
            ))}
          </div>
          <ul className="groups">
            {groups.map(({ fate, list, share }) => (
              <li key={fate} className={fate}>
                <p className="big-share">{share}%<small> {w.ofWeek}</small></p>
                <h3>{w.fate[fate].label}</h3>
                <p>{list.length > 0 ? w.fate[fate].note : w.fate[fate].empty}</p>
                {list.length > 0 && <ul>{list.map((t, i) => <li key={i}>{t.name}</li>)}</ul>}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="tasks">
          <h2 id="tasks">{w.eachTask}</h2>
          <p className="quiet">{w.eachTaskNote}</p>
          <ul className="map">
            {tasks.map((t, i) => {
              const percent = Math.round(t.pressure * 100);
              return (
                <li key={i} className={t.fate}>
                  <div className="row"><h3>{t.name}</h3><strong>{percent}%</strong></div>
                  <div className="bar" aria-hidden="true"><span style={{ width: `${percent}%` }} /></div>
                  <p className="meta">{w.fate[t.fate].label}. {w.takes(t.share)}</p>
                  {t.reason && <p>{t.reason}</p>}
                </li>
              );
            })}
          </ul>
        </section>

        {(report.protections.length > 0 || report.timing) && (
          <section className="shield" aria-labelledby="protect">
            <h2 id="protect">{w.protects}</h2>
            <Points items={report.protections} />
            {report.timing && <p><strong>{w.pace}</strong> {report.timing}</p>}
          </section>
        )}

        <section aria-labelledby="plan">
          <h2 id="plan">{w.plan}</h2>
          <div className="plan">
            <div><h3>{w.days}</h3><Points items={report.next30Days} ordered /></div>
            <div><h3>{w.months}</h3><Points items={report.next6Months} ordered /></div>
          </div>
        </section>

        <section aria-labelledby="keep">
          <h2 id="keep">{w.keep}</h2>
          <div className="keep">
            <p>{w.keepNote}</p>
            <button className="primary big" aria-disabled={saving === "busy"} onClick={saveReport}>
              {saving === "busy" ? w.downloading : w.download}
            </button>
            <p role="status">
              {saving === "done" && w.downloaded}
              {saving === "failed" && w.noPdf}
            </p>
          </div>
          <div ref={art} hidden><Robot mood={MOOD[score.band]} /><Logo /></div>
        </section>

        {/* The picture and post stay in English, because they are for other people. */}
        <Share
          name={name}
          value={score.value} band={score.band} mood={MOOD[score.band]} jobTitle={jobTitle}
          shares={{ ai: groups[0].share, help: groups[1].share, stays: groups[2].share }}
        />

        <details>
          <summary>{w.howMore}</summary>
          <p>{w.method(score.value)}</p>
          {report.unsure.length > 0 && <><p><strong>{w.guessed}</strong></p><Points items={report.unsure} /></>}
          <p>
            {w.ilo[0]}{" "}
            <a href="https://www.ilo.org/publications/generative-ai-and-jobs-refined-global-index-occupational-exposure">{w.ilo[1]}</a>{w.ilo[2]}
          </p>
        </details>
        <button className="text" onClick={onRestart}>{w.another}</button>
      </div>
    </main>
  );
}

function Points({ items, ordered }: { items: string[]; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return <Tag className="points">{items.map((item, i) => <li key={i}>{item}</li>)}</Tag>;
}
