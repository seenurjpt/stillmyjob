import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findGuide, GUIDES, REVIEWED } from "@/lib/guides";
import type { Fate } from "@/lib/scoring";
import { crumbs, pageMeta } from "@/lib/site";
import Footer from "../../footer";
import JsonLd from "../../json-ld";
import Topbar from "../../topbar";

type Props = { params: Promise<{ slug: string }> };
const FATES: Record<Fate, string> = { ai: "AI can do most of this", help: "AI will speed this up", stays: "Stays with a person" };

export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map(({ slug }) => ({ slug }));

const titleCase = (words: string) => words.replace(/\b(?!and\b)[a-z]/g, (letter) => letter.toUpperCase());

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = findGuide((await params).slug);
  if (!guide) return {};
  return pageMeta(
    `Will AI Replace ${titleCase(guide.plural)}?`,
    `AI could do about ${guide.score.value}% of a typical week for ${guide.plural} in India. See which tasks are exposed, which are safe and what to do next.`,
    `/jobs/${guide.slug}`,
  );
}

export default async function Job({ params }: Props) {
  const guide = findGuide((await params).slug);
  if (!guide) notFound();
  const { score, plural, role } = guide;
  const tasks = score.tasks.map((t, i) => ({ ...t, why: guide.reasons[i], percent: Math.round(t.pressure * 100) })).sort((a, b) => b.pressure - a.pressure);
  const shares = (["ai", "help", "stays"] as const).map((fate) => ({ fate, share: tasks.filter((t) => t.fate === fate).reduce((sum, t) => sum + t.share, 0) }));
  const related = GUIDES.filter((g) => g.group === guide.group && g.slug !== guide.slug);
  return (
    <>
      <Topbar page="jobs" />
      <main className="guide">
        <JsonLd data={crumbs([["Jobs and AI", "/jobs"], [role, `/jobs/${guide.slug}`]])} />
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/jobs">Jobs and AI</Link> / <span aria-current="page">{role}</span></nav>
        <h1>Will AI replace {plural}?</h1>
        <p className="lead">{guide.answer}</p>
        <div className="typical">
          <p><strong className="typical-number">{score.value}%</strong> of a typical week could be done by AI</p>
          <div className="week" aria-hidden="true">
            {shares.filter((s) => s.share > 0).map((s) => <span key={s.fate} className={`block ${s.fate}`} style={{ flexGrow: s.share }} />)}
          </div>
          <ul>{shares.map((s) => <li key={s.fate}><strong>{s.share}%</strong> {FATES[s.fate]}</li>)}</ul>
          <p className="quiet">Our estimate, likely between {score.low}% and {score.high}%. It is not the chance of losing the job.</p>
        </div>
        <section className="try">
          <h2>What about your own week?</h2>
          <p>This page is about an average week. Change the tasks to match yours and get a personal report, free and without a login.</p>
          <a className="primary big" href={`/#role=${encodeURIComponent(role)}`}>Test my own work</a>
        </section>
        <section aria-labelledby="tasks">
          <h2 id="tasks">Which tasks can AI do?</h2>
          <ul className="map">
            {tasks.map((t) => (
              <li key={t.name} className={t.fate}>
                <div className="row"><h3>{t.name}</h3><strong>{t.percent}%</strong></div>
                <div className="bar" aria-hidden="true"><span style={{ width: `${t.percent}%` }} /></div>
                <p className="meta">{FATES[t.fate]}. About {t.share}% of the week.</p>
                <p>{t.why}</p>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="next">
          <h2 id="next">What {plural} can do now</h2>
          <div className="plan"><div><ol className="points">{guide.steps.map((step) => <li key={step}>{step}</li>)}</ol></div></div>
        </section>
        <section aria-labelledby="ask">
          <h2 id="ask">{guide.ask[0]}</h2>
          <p>{guide.ask[1]}</p>
        </section>
        <section aria-labelledby="related">
          <h2 id="related">Similar jobs</h2>
          <ul className="related">{related.map((g) => <li key={g.slug}><Link href={`/jobs/${g.slug}`}>Will AI replace {g.plural}?</Link></li>)}</ul>
        </section>
        <p className="quiet">
          Reviewed on <time dateTime={REVIEWED}>{new Date(REVIEWED).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time>. The ratings are our own judgement.{" "}
          <Link href="/how-it-works">See how we work them out</Link>.
        </p>
      </main>
      <Footer />
    </>
  );
}
