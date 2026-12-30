import type { Metadata } from "next";
import Link from "next/link";
import { EXPOSURE, PROTECTION } from "@/lib/scoring";
import { crumbs, pageMeta } from "@/lib/site";
import Footer from "../footer";
import JsonLd from "../json-ld";
import Topbar from "../topbar";

export const metadata: Metadata = pageMeta(
  "How We Estimate If AI Will Take Your Job",
  "How StillMyJob scores your work: AI rates each task, fixed code adds them up, and you see the range and the guesses. Includes our limits and sources.",
  "/how-it-works",
);

const EXPOSED = [["Nothing", EXPOSURE.none], ["A little", EXPOSURE.low], ["About half", EXPOSURE.partial], ["Most of it", EXPOSURE.high], ["Nearly all", EXPOSURE.nearly_all]] as const;

export default function HowItWorks() {
  return (
    <>
      <Topbar page="how" />
      <main className="guide">
        <JsonLd data={crumbs([["How it works", "/how-it-works"]])} />
        <h1>How we work out your score</h1>
        <p className="lead">We look at your tasks, not your job title. Two accountants can have very different weeks, so they should not get the same answer.</p>
        <section>
          <h2>1. We list your tasks</h2>
          <p>You pick a job role or describe your day. You then correct the list and show how much of your week each task takes.</p>
        </section>
        <section>
          <h2>2. We ask 4 to 7 questions</h2>
          <p>Each one depends on what you said before. We look for the things that change the answer, such as who takes responsibility and whether people need you in person.</p>
        </section>
        <section>
          <h2>3. Each task gets a rating</h2>
          <p>AI rates how much of the task current tools can do:</p>
          <table><thead><tr><th scope="col">AI can do</th><th scope="col">Counts as</th></tr></thead>
            <tbody>{EXPOSED.map(([label, value]) => <tr key={label}><td>{label}</td><td>{Math.round(value * 100)}%</td></tr>)}</tbody></table>
          <p>Four things then lower that number: hands-on work, being answerable for the result, relationships, and mistakes that cost a lot. Each one takes off {PROTECTION.some * 100}% of what is left if it matters somewhat, or {PROTECTION.strong * 100}% if it matters a lot.</p>
        </section>
        <section>
          <h2>4. Fixed code adds it up</h2>
          <p>The AI never picks your final score. Plain code multiplies each task by the time it takes and adds them together. We show a range, which is wider when we know less.</p>
        </section>
        <section>
          <h2>The job pages</h2>
          <p>Our <Link href="/jobs">30 job pages</Link> use the same calculation for a typical week. We chose those weeks and ratings ourselves. They are not official statistics, so treat them as a starting point.</p>
        </section>
        <section>
          <h2>What the score does not tell you</h2>
          <ul className="points">
            <li>It is not your chance of losing your job. Employers, costs, laws and customers all affect that.</li>
            <li>It does not predict a date.</li>
            <li>AI makes the ratings, so they can be wrong. Your report lists what we had to guess.</li>
          </ul>
        </section>
        <section>
          <h2>Why we look at tasks</h2>
          <p>
            The International Labour Organization studied jobs worldwide the same way. It found that one in four workers is in a job with some exposure to generative AI, but only 3.3% of jobs are in the highest group, and that change is more likely than replacement. Read the{" "}
            <a href="https://www.ilo.org/publications/generative-ai-and-jobs-refined-global-index-occupational-exposure">ILO study</a>.
          </p>
        </section>
        <p><Link className="primary big" href="/">Test my own work</Link></p>
      </main>
      <Footer />
    </>
  );
}
