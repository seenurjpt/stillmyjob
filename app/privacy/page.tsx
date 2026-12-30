import type { Metadata } from "next";
import { CONTACT_EMAIL, TURNSTILE_SITE_KEY } from "@/lib/brand";
import { pageMeta } from "@/lib/site";
import Footer from "../footer";
import Topbar from "../topbar";

export const metadata: Metadata = pageMeta(
  "Privacy",
  "What StillMyJob does with your answers: we do not save them, ask for a phone number or use trackers. See what is sent to OpenAI and why.",
  "/privacy",
);

export default function Privacy() {
  return (
    <>
      <Topbar page="privacy" />
      <main className="privacy">
        <h1>Your privacy</h1>
        <p className="lead">
          We do not ask for your phone number or email, and we do not save your answers or your report. Your name is optional, and we never receive it.
        </p>
        <p className="quiet">Last updated 30 December 2026</p>

        <h2>What you give us</h2>
        <p>
          The job or description you enter, your task list, your answers, and your city and experience if you choose to add
          them. We use these only to ask you questions and create your report. Please leave out names, client details and
          company secrets.
        </p>

        <p>
          <strong>Your name</strong> is optional. If you type it, it stays in your browser tab, where it is used on your screen, in
          your PDF report and in your share picture. We do not send it to our server or to the AI.
        </p>

        <h2>Who processes it</h2>
        <p>
          <strong>OpenAI</strong> receives what you enter so its AI can write the questions and your report. This can happen
          outside India. OpenAI says it does not train its models on this data by default and may keep logs for up to 30 days
          to detect misuse. See <a href="https://developers.openai.com/api/docs/guides/your-data">how OpenAI handles data</a>.
        </p>
        {TURNSTILE_SITE_KEY && (
          <p>
            <strong>Cloudflare Turnstile</strong> checks that you are a person and not a bot. It receives technical details
            such as your IP address and browser type, but not your answers. See{" "}
            <a href="https://www.cloudflare.com/turnstile-privacy-policy/">Cloudflare&apos;s Turnstile privacy policy</a>.
          </p>
        )}

        <h2>What stays with us</h2>
        <ul className="points">
          <li><strong>Your answers and report:</strong> not saved. They stay in your browser tab and disappear when you close or refresh it.</li>
          <li><strong>Your IP address:</strong> held in our server&apos;s memory for about a day, only to limit how often the free tool is used.</li>
          <li><strong>One cookie:</strong> it lasts 2 hours and proves you passed our checks. It does not track you.</li>
          <li><strong>Hosting records:</strong> the company that hosts this site may keep standard technical logs for security.</li>
        </ul>
        <p>We do not use advertising or analytics trackers, and we do not sell your data.</p>

        <h2>When you share</h2>
        <p>
          Nothing is shared unless you choose to share it. You see the exact picture and text first, and your job title is left out unless you add it.
          If you typed your name, it is on the picture unless you untick it. The picture is made in your own browser and we never receive it. If you share it on Instagram,
          WhatsApp, X, Threads, Facebook or another app, that app&apos;s own privacy policy applies after that.
        </p>

        <h2>Your choices</h2>
        <p>
          You agree before anything is sent to the AI. You can skip any question or leave at any time. Because we do not save
          your answers, we have no copy to show, correct or delete later. You can still contact us with a question or complaint.
        </p>

        <h2>Age</h2>
        <p>This site is for people aged 18 or older.</p>

        <h2>Contact</h2>
        {CONTACT_EMAIL ? (
          <p>Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
        ) : (
          <p className="error">Contact email is not set yet. Site owner: add NEXT_PUBLIC_CONTACT_EMAIL before going public.</p>
        )}
      </main>
      <Footer />
    </>
  );
}
