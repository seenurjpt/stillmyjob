import Link from "next/link";
import Footer from "./footer";
import JobLinks from "./job-links";

const QUESTIONS: [string, string][] = [
  ["Will AI take my job?", "For most people AI takes over some tasks, not the whole job. What matters is which tasks fill your week, and how many of them need your hands, your judgement or people's trust. That is what this test looks at."],
  ["Which jobs are most exposed to AI?", "Work that is mostly typing, sorting, standard writing or scripted calls, such as data entry and telecalling. Hands-on and personal work, such as nursing, repair and teaching in class, is much less exposed."],
  ["How accurate is the result?", "It is an estimate, shown as a range. AI rates each of your tasks, then fixed code adds them up. It can be wrong, so use it to think and plan, not to make a big decision on its own."],
  ["Is it free, and do I have to sign up?", "It is free. There is no login, and we do not ask for a phone number or email."],
  ["Can I answer in Hindi or Hinglish?", "Yes. Write in English, Hindi or Hinglish when you describe your work, and the questions will match."],
];

/** Below the first screen, for people who want to know more first and for search engines. */
export default function HomeContent() {
  return (
    <>
      <div className="more">
        <section aria-labelledby="how">
          <h2 id="how">How the test works</h2>
          <ol className="steps">
            <li><h3>Tell us what you do</h3><p>Pick your job role or describe your day in your own words.</p></li>
            <li><h3>Answer 4 to 7 questions</h3><p>Each question depends on your last answer, so it is about your work and not an average job.</p></li>
            <li><h3>Get your report</h3><p>See which tasks AI can do, which it helps with, and which stay with you, with a plan for the next 6 months.</p></li>
          </ol>
          <p><Link href="/how-it-works">See exactly how we work out the score</Link></p>
        </section>
        <section aria-labelledby="jobs">
          <h2 id="jobs">Will AI replace your job? Look it up</h2>
          <p>A task-by-task answer for a typical week in 30 common jobs in India.</p>
          <JobLinks />
        </section>
        <section aria-labelledby="questions">
          <h2 id="questions">Common questions</h2>
          <div className="answers">{QUESTIONS.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}</div>
        </section>
      </div>
      <Footer />
    </>
  );
}
