import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "@/lib/guides";
import { crumbs, pageMeta } from "@/lib/site";
import Footer from "../footer";
import JobLinks from "../job-links";
import JsonLd from "../json-ld";
import Topbar from "../topbar";

export const metadata: Metadata = pageMeta(
  "Which Jobs Will AI Replace? 30 Indian Jobs Compared",
  "Compare how much of 30 common jobs in India AI could do, from data entry and BPO to teaching and nursing. A task-by-task estimate for each job.",
  "/jobs",
);

export default function Jobs() {
  const ranked = [...GUIDES].sort((a, b) => b.score.value - a.score.value);
  return (
    <>
      <Topbar page="jobs" />
      <main className="guide">
        <JsonLd data={crumbs([["Jobs and AI", "/jobs"]])} />
        <h1>Which jobs will AI replace?</h1>
        <p className="lead">Very few jobs disappear whole. AI takes on tasks, and some jobs have far more of those tasks than others. Here are 30 common jobs in India, most exposed first.</p>
        <section aria-labelledby="ranked">
          <h2 id="ranked">Jobs from most to least exposed</h2>
          <p>The number is our estimate of how much of a typical week AI could do. It is not the chance of losing the job.</p>
          <ol className="ranked">
            {ranked.map((g) => (
              <li key={g.slug}>
                <Link href={`/jobs/${g.slug}`}>{g.role}</Link><strong>{g.score.value}%</strong>
                <div className="bar" aria-hidden="true"><span style={{ width: `${g.score.value}%` }} /></div>
              </li>
            ))}
          </ol>
        </section>
        <section className="try">
          <h2>Your week is not a typical week</h2>
          <p>Two people with the same job title can have very different results. The free test asks about your own tasks.</p>
          <Link className="primary big" href="/">Test my own work</Link>
        </section>
        <section aria-labelledby="field">
          <h2 id="field">Browse by field</h2>
          <JobLinks />
        </section>
        <p><Link href="/how-it-works">How we work out these numbers</Link></p>
      </main>
      <Footer />
    </>
  );
}
