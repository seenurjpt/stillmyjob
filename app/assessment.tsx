"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { TAGLINE, TURNSTILE_SITE_KEY } from "@/lib/brand";
import { findRoles, ROLES } from "@/lib/roles";
import type { Report } from "@/lib/schemas";
import { normaliseShares, setShare, type Band, type Fate, type Score, type ScoredTask, type Task } from "@/lib/scoring";
import { EXPERIENCE, STARTERS, type Situation } from "@/lib/starters";
import BotCheck from "./bot-check";
import Hero from "./hero";
import Loader, { type LoaderKind } from "./loader";
import Result from "./result";
import Robot from "./robot";
import Stepper from "./stepper";
import Topbar from "./topbar";

type Path = "role" | "describe";
type Step = "home" | Path | "confirm" | "questions" | "report" | "result";
type Language = "english" | "hinglish";
type Answer = { question: string; answer: string };
type Question = { question: string; why: string; options: string[]; suggested: string };
type Profile = { jobTitle: string; language: Language; tasks: Task[] };
export type ResultData = {
  score: Omit<Score, "tasks"> & { band: Band; tasks: (ScoredTask & { reason: string; fate: Fate })[] };
  report: Report;
};

// Same limits as lib/schemas.ts, which the server uses.
const MIN_QUESTIONS = 4;
const MAX_QUESTIONS = 7;
const OTHER = "\u0000other";
const SKIPPED = "(skipped)";

class Cancelled extends Error {}
class ApiError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}
type Call = <T>(path: string, body: unknown) => Promise<T>;

async function post<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("No connection. Check your internet and try again.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new ApiError(data?.error ?? "Something went wrong. Please try again.", data?.code);
  return data as T;
}

/** `children` is shown under the home screen only. */
export default function Assessment({ children }: { children?: ReactNode }) {
  const [step, setStep] = useState<Step>("home");
  const [resume, setResume] = useState<Step | null>(null);
  const [path, setPath] = useState<Path>("describe");
  const [role, setRole] = useState("");
  const [search, setSearch] = useState("");
  const [roleLanguage, setRoleLanguage] = useState<Language>("english");
  const [verified, setVerified] = useState(false);
  const [checkRound, setCheckRound] = useState(0);
  const token = useRef("");
  const [checking, setChecking] = useState(false); // they pressed the button before the check finished
  const again = useRef<() => void>(() => {}); // what to do once the check finishes
  const [situation, setSituation] = useState<Situation>("working");
  // Stays in this browser tab. It is never sent to our server or the AI, so keep it out of `person` below.
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [replaced, setReplaced] = useState<string | null>(null);
  const [city, setCity] = useState("");
  const [years, setYears] = useState("");
  const [consent, setConsent] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [question, setQuestion] = useState<Question | null>(null);
  const [picked, setPicked] = useState("");
  const [typed, setTyped] = useState("");
  const [skipping, setSkipping] = useState(false);
  const [result, setResult] = useState<ResultData | null>(null);
  const [busy, setBusy] = useState<LoaderKind | null>(null);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const workBox = useRef<HTMLTextAreaElement>(null);
  const consentBox = useRef<HTMLInputElement>(null);
  const taskList = useRef<HTMLUListElement>(null);
  const ownWords = useRef<HTMLLabelElement>(null);
  const first = useRef(true);
  const job = useRef(0);
  const current = useRef<Step>("home");
  // Between two questions the screen stays put. The full loader is only for longer waits.
  const thinking = busy === "question" && step === "questions";
  const loading = busy !== null && !thinking;
  const shownQuestion = useRef<Question | null>(null);

  /** Every screen gets its own browser history entry, so the browser's Back button works too. */
  function show(next: Step, replace = false) {
    if (next === "home" && current.current !== "home") setResume(current.current);
    if (next !== current.current) {
      window.history[replace ? "replaceState" : "pushState"]({ step: next }, "");
      setChecking(false);
    }
    current.current = next;
    setStep(next);
  }

  /** Leaving a loading screen: ignore whatever that request returns. */
  function stopWaiting() {
    job.current += 1;
    setChecking(false);
    setBusy(null);
    setError("");
  }

  useEffect(() => {
    const onBack = (e: PopStateEvent) => {
      stopWaiting();
      const next: Step = e.state?.step ?? "home";
      if (next === "home" && current.current !== "home") setResume(current.current);
      current.current = next;
      setStep(next);
    };
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, []);

  // The job pages link here as /#role=Accountant, which opens the role screen with that role picked.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.hash.slice(1)).get("role");
    if (!wanted || !ROLES.some((x) => x.name === wanted)) return;
    window.history.replaceState(window.history.state, "", "/");
    setRole(wanted);
    show("role");
  }, []);

  // Move screen readers and keyboard users to the new screen's heading.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // From one question to the next, glide up instead of jumping.
    const nextQuestion = step === "questions" && shownQuestion.current !== null && shownQuestion.current !== question;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: nextQuestion && !calm ? "smooth" : "instant" });
    shownQuestion.current = step === "questions" && !loading ? question : null;
    if (!loading) heading.current?.focus({ preventScroll: true });
  }, [step, question, loading]);

  async function run(kind: LoaderKind, work: (call: Call) => Promise<void>) {
    if (busy) return;
    if (TURNSTILE_SITE_KEY && !verified && !token.current) {
      setError("");
      again.current = () => run(kind, work);
      return setChecking(true);
    }
    setChecking(false);
    const id = ++job.current;
    setError("");
    setBusy(kind);
    // One short check that this is a person, then the server gives this browser a pass for the AI steps.
    let passed = verified;
    const start = async () => {
      try {
        await post("/api/start", { consent, token: token.current });
        passed = true;
        setVerified(true);
      } catch (e) {
        if ((e as ApiError).code === "bot") setCheckRound((n) => n + 1);
        throw e;
      } finally {
        token.current = ""; // a token works only once
      }
    };
    const call: Call = async (path, body) => {
      if (!passed) await start();
      let data;
      try {
        data = await post<never>(path, body);
      } catch (e) {
        if ((e as ApiError).code !== "session") throw e;
        setVerified(false);
        if (TURNSTILE_SITE_KEY) throw new Error("You were away for a while. Please wait a few seconds and try again.");
        await start();
        data = await post<never>(path, body);
      }
      if (job.current !== id) throw new Cancelled();
      return data;
    };
    try {
      await work(call);
    } catch (e) {
      if (job.current === id) setError((e as Error).message);
    } finally {
      if (job.current === id) setBusy(null);
    }
  }

  const roleText =
    situation === "working"
      ? `I picked this job role from a list: ${role}. The task list shows a typical week, corrected by me.`
      : `I am preparing for this job role, picked from a list: ${role}. The task list shows a typical week in that job.`;
  const person = {
    situation,
    description: path === "role" ? roleText : description,
    city,
    years: situation === "working" ? years : "",
  };
  const payload = (p: Profile, given: Answer[]) => ({ ...person, ...p, answers: given });

  const isStarter = (text: string) => Object.values(STARTERS).flat().some((s) => s.text === text);

  const useStarter = (text: string) => {
    // Keep anything they wrote themselves, so one tap never loses their words.
    if (description.trim() && !isStarter(description)) setReplaced(description);
    setDescription(text);
    setError("");
  };

  const askConsent = () => {
    setError("Please tick the box so we can create your report.");
    consentBox.current?.focus();
  };

  // The task list for a role is ready-made, so this step needs no AI and is instant.
  const submitRole = () => {
    const chosen = ROLES.find((x) => x.name === role);
    if (!chosen) return setError("Please pick the role closest to yours.");
    if (!consent) return askConsent();
    setPath("role");
    setProfile({ jobTitle: chosen.name, language: roleLanguage, tasks: chosen.tasks });
    setAnswers([]);
    setQuestion(null);
    setError("");
    show("confirm");
  };

  const submitDescription = () => {
    if (description.trim().length < 20) {
      setError("First tell us a little about your work. One or two sentences is enough, or tap a job to start.");
      return workBox.current?.focus();
    }
    if (!consent) return askConsent();
    setPath("describe");
    run("profile", async (call) => {
      const out = await call<{ isJob: boolean } & Profile>("/api/profile", { ...person, description });
      if (!out.isJob) throw new Error("We could not find any work in that. Tell us what you do on a normal day.");
      setProfile({ jobTitle: out.jobTitle, language: out.language, tasks: out.tasks });
      setAnswers([]);
      setQuestion(null);
      show("confirm");
    });
  };

  async function advance(call: Call, p: Profile, given: Answer[]) {
    const next = await call<{ done: boolean } & Question>("/api/question", payload(p, given));
    setAnswers(given);
    if (!next.done) {
      setQuestion(next);
      setPicked(next.suggested || OTHER);
      setTyped("");
      show("questions");
      return;
    }
    // Answers are saved and we are on the report step, so a failure here can simply be retried.
    show("report", true);
    await makeReport(call, p, given);
  }

  async function makeReport(call: Call, p: Profile, given: Answer[]) {
    setBusy("report");
    setResult(await call<ResultData>("/api/result", payload(p, given)));
    show("result", true);
  }

  const confirmTasks = () => {
    if (!profile) return;
    const unnamed = profile.tasks.findIndex((t) => !t.name.trim());
    if (unnamed >= 0) {
      setError("One task has no name. Give it a name or remove it.");
      return taskList.current?.querySelectorAll<HTMLTextAreaElement>(".name")[unnamed]?.focus();
    }
    const p = { ...profile, tasks: normaliseShares(profile.tasks) };
    setProfile(p);
    run("question", (call) => advance(call, p, []));
  };

  const answer = (text: string) => {
    if (!profile || !question || busy) return;
    setSkipping(text === SKIPPED);
    const given = [...answers, { question: question.question, answer: text }];
    run("question", (call) => advance(call, profile, given));
  };

  const setTasks = (change: (tasks: Task[]) => Task[]) => {
    setError("");
    setProfile((p) => p && { ...p, tasks: change(p.tasks) });
  };

  const addTask = () => {
    setTasks((tasks) => setShare([...tasks, { name: "", share: 10 }], tasks.length, 10));
    // Wait for the new row to appear, then put the cursor in it.
    requestAnimationFrame(() => taskList.current?.querySelector<HTMLTextAreaElement>("li:last-child .name")?.focus());
  };

  const restart = () => {
    show("home");
    setResume(null);
    setDescription("");
    setRole("");
    setSearch("");
    setReplaced(null);
    setCity("");
    setYears("");
    setConsent(false);
    setProfile(null);
    setAnswers([]);
    setQuestion(null);
    setResult(null);
    setError("");
  };

  const fullName = name.trim().replace(/\s+/g, " ");
  const firstName = fullName.split(" ")[0];
  const nameField = (
    <label className="field name-field">What should we call you? <small>(optional)</small>
      <input value={name} maxLength={40} autoComplete="name" placeholder="For example, Asha" aria-describedby="name-hint" onChange={(e) => setName(e.target.value)} />
      <small id="name-hint">For your report only. We do not save it or send it to the AI.</small>
    </label>
  );

  const status = (
    <>
      {/* The role screen makes no request, so the check waits for the next screen. Otherwise people could be asked twice. */}
      {TURNSTILE_SITE_KEY && !verified && step !== "role" && (
        <BotCheck
          key={checkRound}
          onToken={(t) => {
            token.current = t;
            if (!t) return;
            if (!checking) return;
            setChecking(false);
            // These two can still be edited while we wait, so read them fresh.
            if (step === "describe") submitDescription();
            else if (step === "confirm") confirmTasks();
            else again.current();
          }}
          onProblem={() => {
            setChecking(false);
            setError("The person check could not load. Turn off your ad blocker for this site or try another network, then refresh.");
          }}
        />
      )}
      <div role="status">
        {checking && (
          <p className="checking">
            <b>Checking that you are a person<span className="dots" aria-hidden="true"><i /><i /><i /></span></b>
            This will continue on its own. If you see a box above, please tick it.
          </p>
        )}
      </div>
      <div role="alert">{error && <p className="error">{error}</p>}</div>
    </>
  );

  const who = (
    <fieldset className="who">
      <legend>Right now I am</legend>
      <label>
        <input type="radio" name="situation" checked={situation === "working"} onChange={() => setSituation("working")} />
        <span><Briefcase />Working</span>
      </label>
      <label>
        <input type="radio" name="situation" checked={situation === "preparing"} onChange={() => setSituation("preparing")} />
        <span><Cap />Studying or job hunting</span>
      </label>
    </fieldset>
  );

  const experience = situation === "working" && (
    <fieldset className="chips-field">
      <legend>Experience <small>(optional)</small></legend>
      <div className="chips">
        {EXPERIENCE.map((x) => (
          <button type="button" key={x} aria-pressed={years === x} onClick={() => setYears(years === x ? "" : x)}>{x}</button>
        ))}
      </div>
    </fieldset>
  );

  const agree = (
    <label className="check consent">
      <input ref={consentBox} type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setError(""); }} />
      <span>
        I am 18 or older, and I agree to my answers being sent to OpenAI to create my result. This site does not save them.{" "}
        <a href="/privacy" target="_blank">Privacy details</a>
      </span>
    </label>
  );

  const ready: Record<Step, boolean> = {
    home: true,
    role: true,
    describe: true,
    confirm: !!profile,
    questions: !!profile && !!question,
    report: !!profile && answers.length > 0,
    result: !!profile && !!result,
  };
  const canResume = resume !== null && ready[resume];
  const topbar = <Topbar page={step === "home" ? "home" : "steps"} busy={step !== "home"} onHome={() => { stopWaiting(); if (step !== "home") show("home"); else window.scrollTo({ top: 0, behavior: "smooth" }); }} />;

  if (busy && loading) return <>{topbar}<Loader key={busy} kind={busy} tasks={profile?.tasks} name={firstName} /></>;

  if (step === "home" || !ready[step]) {
    return (
      <>
        {topbar}
        <main className="home">
          <div className="pitch">
            <h1 ref={heading} tabIndex={-1}>{TAGLINE}</h1>
            <p className="lead">Answer a few questions about your real work and get a straight answer.</p>
            {canResume && (
              <button className="resume" onClick={() => show(resume!)}>
                {resume === "result" ? "Back to my report" : "Continue where I left off"}
              </button>
            )}
            <div className="paths">
              <button onClick={() => show("role")}>
                <Briefcase />
                <span><b>Pick my job role</b>Quickest. Just tap, no typing.</span>
              </button>
              <button onClick={() => show("describe")}>
                <Pencil />
                <span><b>Describe my own work</b>Most personal. Any job, in your words.</span>
              </button>
            </div>
            <p>Free, about 5 minutes. No login and no phone number. Hinglish bhi chalega.</p>
          </div>
          <Hero />
        </main>
        {children}
      </>
    );
  }

  if (step === "role") {
    const found = findRoles(search);
    const groups = [...new Set(found.map((x) => x.group))];
    return (
      <>
      {topbar}
      <main className="enter">
        <Stepper current={0} part={role ? 0.8 : 0.3} />
        <div className="asking">
          <Robot mood="happy" />
          <div className="bubble">
            <h1 ref={heading} tabIndex={-1} className="ask">Which job is closest to yours?</h1>
            <p>You can correct the details on the next screen.</p>
          </div>
        </div>
        <form noValidate onSubmit={(e) => { e.preventDefault(); submitRole(); }}>
          {nameField}
          {who}
          <label className="field">Search job roles
            <input type="search" value={search} placeholder="For example, teacher or sales" onChange={(e) => setSearch(e.target.value)} />
          </label>
          <div className="roles">
            {groups.map((group) => (
              <fieldset key={group}>
                <legend>{group}</legend>
                <div className="chips">
                  {found.filter((x) => x.group === group).map((x) => (
                    <button type="button" key={x.name} aria-pressed={role === x.name} onClick={() => { setRole(x.name); setError(""); }}>{x.name}</button>
                  ))}
                </div>
              </fieldset>
            ))}
            <p role="status">{found.length === 0 && "No role matches that search."}</p>
            <p>Not here? <button type="button" className="text inline" onClick={() => { setError(""); show("describe"); }}>Describe my own work instead</button></p>
          </div>
          {experience}
          <fieldset className="chips-field">
            <legend>Ask me questions in</legend>
            <div className="chips">
              {(["english", "hinglish"] as const).map((l) => (
                <button type="button" key={l} aria-pressed={roleLanguage === l} onClick={() => setRoleLanguage(l)}>{l === "english" ? "English" : "Hinglish"}</button>
              ))}
            </div>
          </fieldset>
          {agree}
          {status}
          <div className="actions">
            <button className="primary big">{role ? `Continue as ${role}` : "Continue"}</button>
            <button type="button" className="text" onClick={() => { setError(""); show("home"); }}>Back</button>
          </div>
        </form>
      </main>
      </>
    );
  }

  if (step === "describe") {
    const length = description.trim().length;
    const detail = length < 20 ? 0 : length < 90 ? 1 : length < 200 ? 2 : 3;
    return (
      <>
      {topbar}
      <main className="enter">
        <Stepper current={0} part={detail / 3} />
        <div className="asking">
          <Robot mood="happy" />
          <div className="bubble">
            <h1 ref={heading} tabIndex={-1} className="ask">What do you do all day?</h1>
            <p>Tap a job to start, then change the words to match you.</p>
          </div>
        </div>
        <form noValidate onSubmit={(e) => { e.preventDefault(); submitDescription(); }}>
          {nameField}
          {who}

          <div role="group" aria-labelledby="pick">
            <p id="pick" className="label">{situation === "working" ? "My work is close to" : "I want to become"}</p>
            <div className="chips">
              {STARTERS[situation].map((s) => (
                <button type="button" key={s.label} aria-pressed={description === s.text} onClick={() => useStarter(s.text)}>{s.label}</button>
              ))}
            </div>
          </div>

          <label className="field" htmlFor="work">
            {situation === "working" ? "My day, in my own words" : "My plan and training so far"}
          </label>
          <div className="writer">
            <textarea
              id="work" ref={workBox} rows={5} maxLength={3000} value={description} aria-describedby="hint"
              onChange={(e) => { setDescription(e.target.value); setReplaced(null); setError(""); }}
              placeholder="Not in the list? Just write here. English, Hindi or Hinglish, all are fine."
            />
            <div className="detail">
              <span className="dashes" aria-hidden="true">{[1, 2, 3].map((n) => <i key={n} className={detail >= n ? "on" : ""} />)}</span>
              <span>{["Write a line or two", "Good start. More detail gives a better answer", "Nice, this is enough", "Great detail"][detail]}</span>
            </div>
          </div>
          {replaced !== null && (
            <p className="quiet" role="status">
              We replaced what you wrote.{" "}
              <button type="button" className="text" onClick={() => { setDescription(replaced); setReplaced(null); }}>Bring it back</button>
            </p>
          )}
          <p id="hint" className="quiet">
            Good things to add: the tools you use, who you talk to, and what you decide yourself. Leave out names and company secrets.
          </p>

          {experience}
          <label className="field city">City <small>(optional)</small>
            <input value={city} maxLength={80} autoComplete="address-level2" placeholder="For example, Indore" onChange={(e) => setCity(e.target.value)} />
          </label>

          {agree}
          {status}
          <div className="actions">
            <button className="primary big" aria-disabled={checking}>Continue</button>
            <button type="button" className="text" onClick={() => { setError(""); show("home"); }}>Back</button>
          </div>
        </form>
      </main>
      </>
    );
  }

  if (step === "confirm" && profile) {
    const shares = normaliseShares(profile.tasks);
    const only = profile.tasks.length === 1;
    return (
      <>
      {topbar}
      <main className="enter">
        <Stepper current={1} part={0.5} />
        <div className="asking">
          <Robot mood="calm" />
          <div className="bubble">
            <h1 ref={heading} tabIndex={-1} className="ask">Is this your normal week{firstName && `, ${firstName}`}?</h1>
            <p>{profile.jobTitle}. Slide to show where your time goes. The rest adjusts by itself.</p>
          </div>
        </div>
        <ul className="tasks" ref={taskList}>
          {profile.tasks.map((t, i) => (
            <li key={i}>
              <div className="row">
                <span className="grow" data-text={t.name}>
                  <textarea
                    className="name" rows={1} aria-label={`Task ${i + 1}, tap to edit`} maxLength={160} value={t.name} placeholder="What is this task?"
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }}
                    onChange={(e) => setTasks((tasks) => tasks.map((x, n) => (n === i ? { ...x, name: e.target.value.replace(/\n/g, " ") } : x)))}
                  />
                </span>
                <button
                  className="remove" aria-label={`Remove task ${i + 1}: ${t.name}`} title="Remove" disabled={only}
                  onClick={() => setTasks((tasks) => normaliseShares(tasks.filter((_, n) => n !== i)))}
                >
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
                </button>
              </div>
              <div className="time">
                <input
                  type="range" min={1} max={only ? 100 : 95} disabled={only} value={shares[i].share}
                  style={{ "--fill": `${shares[i].share}%` } as React.CSSProperties}
                  aria-label={`Time spent on ${t.name || `task ${i + 1}`}`} aria-valuetext={`${shares[i].share} percent of your week`}
                  onChange={(e) => setTasks((tasks) => setShare(tasks, i, Number(e.target.value)))}
                />
                <strong>{shares[i].share}%</strong>
              </div>
            </li>
          ))}
        </ul>
        {profile.tasks.length < 10 && <button className="add" onClick={addTask}>+ Add something we missed</button>}
        {status}
        <div className="actions">
          <button className="primary big" aria-disabled={checking} onClick={confirmTasks}>Yes, this is my week</button>
          <button className="text" onClick={() => { setError(""); show(path); }}>Back</button>
        </div>
      </main>
      </>
    );
  }

  if (step === "questions" && question) {
    const reply = picked === OTHER ? typed.trim() : picked;
    return (
      <>
      {topbar}
      <main className="enter interview">
        <Tracker answers={answers} sending={thinking ? (skipping ? "skipped" : "done") : null} />
        <div className="asking">
          <Robot mood={thinking ? "thinking" : "calm"} />
          <div className="bubble">
            <div key={answers.length} className="swap">
              <h1 ref={heading} tabIndex={-1} className="ask">{question.question}</h1>
              {question.why && <p className="quiet">{question.why}</p>}
            </div>
          </div>
        </div>
        <form
          key={answers.length} className={`swap ${thinking ? "waiting" : ""} ${thinking && skipping ? "skipping" : ""}`} aria-busy={thinking}
          onSubmit={(e) => { e.preventDefault(); if (reply) answer(reply); }}
        >
          <fieldset className="options" disabled={thinking}>
            <legend className="hidden">Your answer</legend>
            {question.options.map((o) => (
              <label key={o}>
                <input type="radio" name="answer" checked={picked === o} onChange={() => setPicked(o)} />
                <span>{o}{o === question.suggested && <em>Our guess</em>}</span>
              </label>
            ))}
            <label>
              <input type="radio" name="answer" checked={picked === OTHER} onChange={() => {
                setPicked(OTHER);
                requestAnimationFrame(() => ownWords.current?.scrollIntoView({ block: "nearest" }));
              }} />
              <span>Something else</span>
            </label>
          </fieldset>
          {picked === OTHER && (
            <label className="field" ref={ownWords}>Tell us in your own words
              <input value={typed} maxLength={600} readOnly={thinking} onChange={(e) => setTyped(e.target.value)} />
            </label>
          )}
          {picked !== OTHER && <p className="quiet hint">We picked our best guess. Change it if it is not right.</p>}
          {status}
          <div className="actions">
            <button className="primary" disabled={!reply} aria-disabled={thinking}>Next</button>
            <button type="button" className="text" aria-disabled={thinking} onClick={() => answer(SKIPPED)}>Skip this one</button>
            <p role="status">
              {thinking && <>{skipping ? "No problem" : "Got it"}{firstName && `, ${firstName}`}. Thinking<span className="dots" aria-hidden="true"><i /><i /><i /></span></>}
            </p>
          </div>
        </form>
      </main>
      </>
    );
  }

  if (step === "report" && profile) {
    return (
      <>
      {topbar}
      <main className="loader">
        <Robot mood="concerned" />
        <h1 ref={heading} tabIndex={-1}>Your report did not come through</h1>
        {status}
        <p>Your answers are safe on this page. You do not need to start again.</p>
        <button className="primary" onClick={() => run("report", (call) => makeReport(call, profile, answers))}>Try again</button>
      </main>
      </>
    );
  }

  if (step === "result" && result && profile) {
    return <>{topbar}<Result data={result} jobTitle={profile.jobTitle} name={fullName} headingRef={heading} onRestart={restart} /></>;
  }
  return null;
}

/** Shows every question at once: answered, this one, and still to come. */
function Tracker({ answers, sending }: { answers: Answer[]; sending: "done" | "skipped" | null }) {
  const now = answers.length;
  const left = MAX_QUESTIONS - now - 1;
  return (
    <div className="tracker">
      <p>
        <strong>Question {now + 1} <span>of {MAX_QUESTIONS}</span></strong>
        <span className="left">{left > 0 ? `Up to ${left} more` : "Last question"}</span>
      </p>
      <ol aria-hidden="true">
        {Array.from({ length: MAX_QUESTIONS }, (_, i) => {
          const state = i < now ? (answers[i].answer === SKIPPED ? "skipped" : "done") : i === now ? (sending ?? "now") : "";
          return (
            <li key={i} className={state}>
              {state === "done" ? <svg viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg> : state === "skipped" ? "–" : i + 1}
            </li>
          );
        })}
      </ol>
      {left > 0 && <p className="sooner">{now + 1 < MIN_QUESTIONS ? `At least ${MIN_QUESTIONS} questions. After that, we stop as soon as we know enough.` : "We may finish after this one if we know enough."}</p>}
    </div>
  );
}

function Briefcase() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M17 14v-3a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v3" fill="none" stroke="#14302f" strokeWidth="4" />
      <rect x="5" y="14" width="38" height="27" rx="6" fill="#c23b22" />
      <path d="M5 25h38" stroke="#14302f" strokeWidth="3" />
      <rect x="20" y="21" width="8" height="9" rx="2" fill="#f3b63a" stroke="#14302f" strokeWidth="2" />
    </svg>
  );
}

function Cap() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M12 22v11c0 4 24 4 24 0V22" fill="#1f7a6d" />
      <path d="M24 8L3 19l21 11 21-11z" fill="#14302f" />
      <path d="M41 21v13" stroke="#14302f" strokeWidth="3" strokeLinecap="round" />
      <circle cx="41" cy="36" r="4" fill="#f3b63a" />
    </svg>
  );
}

function Pencil() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M8 40l3-11L32 8l8 8-21 21z" fill="#1f7a6d" stroke="#14302f" strokeWidth="3" strokeLinejoin="round" />
      <path d="M27 13l8 8" stroke="#14302f" strokeWidth="3" />
      <path d="M8 40l3-11 8 8z" fill="#f3b63a" stroke="#14302f" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}
