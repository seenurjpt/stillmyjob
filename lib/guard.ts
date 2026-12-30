import "server-only";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { z } from "zod";
import { TURNSTILE_SITE_KEY } from "./brand";
import { MissingKeyError } from "./openai";
import { createPass, readPass, SESSION_COOKIE, SESSION_SECONDS } from "./session";

// In-memory limits: right for one server. With several servers, move these counts to a shared store such as Redis.
const DAY = 86_400_000;
const perVisitor = Number(process.env.MAX_ASSESSMENTS_PER_VISITOR) || 5;
const perDay = Number(process.env.MAX_ASSESSMENTS_PER_DAY) || 200;
// One assessment makes at most 9 AI requests: 1 profile, 7 questions, 1 result. 12 leaves room for retries.
const REQUESTS_PER_ASSESSMENT = 12;
const REQUESTS_PER_PASS = REQUESTS_PER_ASSESSMENT * 3;

let dayStart = Date.now();
let total = 0;
const visitors = new Map<string, number>();
const passes = new Map<string, number>();

const ipOf = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";

function withinLimits(req: Request, pass: string): boolean {
  if (Date.now() - dayStart > DAY) {
    dayStart = Date.now();
    total = 0;
    visitors.clear();
    passes.clear();
  }
  const ip = ipOf(req);
  const used = visitors.get(ip) ?? 0;
  const usedByPass = passes.get(pass) ?? 0;
  if (
    used >= perVisitor * REQUESTS_PER_ASSESSMENT ||
    usedByPass >= REQUESTS_PER_PASS ||
    total >= perDay * REQUESTS_PER_ASSESSMENT
  ) {
    return false;
  }
  visitors.set(ip, used + 1);
  passes.set(pass, usedByPass + 1);
  total += 1;
  return true;
}

const fail = (status: number, error: string, code?: string) => NextResponse.json({ error, code }, { status });

const keyMissing = () => fail(503, "The OpenAI key is not set. Add OPENAI_API_KEY to .env.local and restart the site.");

/** Signs passes. Uses SESSION_SECRET when set, otherwise a value derived from the OpenAI key. */
const secret = () => process.env.SESSION_SECRET || process.env.OPENAI_API_KEY || "";

/** Browsers say where a request came from. Refuse calls made from other websites. */
function fromThisSite(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  } catch {
    return false;
  }
}

async function readBody<T extends z.ZodType>(req: Request, schema: T): Promise<{ input: z.infer<T> } | { error: NextResponse }> {
  try {
    const raw = await req.text();
    if (raw.length > 20_000) return { error: fail(413, "That is too much text. Please shorten it.") };
    const parsed = schema.safeParse(JSON.parse(raw));
    if (!parsed.success) return { error: fail(400, "Something in the form is missing or too long. Please check it.") };
    return { input: parsed.data };
  } catch {
    return { error: fail(400, "We could not read that request.") };
  }
}

let warned = false;

async function isPerson(token: string): Promise<boolean> {
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  if (!turnstileSecret && !TURNSTILE_SITE_KEY) {
    if (process.env.NODE_ENV === "production" && !warned) {
      warned = true;
      console.warn("Bot check is OFF. Set NEXT_PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY before going public.");
    }
    return true;
  }
  // Only one key set is a setup mistake. Stay closed rather than silently unprotected.
  if (!turnstileSecret || !TURNSTILE_SITE_KEY) {
    console.error("Bot check needs both Turnstile keys, but only one is set.");
    return false;
  }
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: turnstileSecret, response: token }),
      signal: AbortSignal.timeout(8000),
    });
    const data = await res.json();
    if (data.success !== true) console.warn("Bot check refused", data["error-codes"]);
    return data.success === true;
  } catch {
    console.error("Bot check could not be reached");
    return false;
  }
}

/** Checks the visitor once and hands out a pass for the AI routes. */
export async function startSession<T extends z.ZodType<{ token: string }>>(req: Request, schema: T) {
  if (!fromThisSite(req)) return fail(403, "Please use the website to do this.");
  const body = await readBody(req, schema);
  if ("error" in body) return body.error;
  if (!process.env.OPENAI_API_KEY) return keyMissing();
  if (!(await isPerson(body.input.token))) {
    return fail(403, "We could not confirm that you are a person. Please try again.", "bot");
  }
  const secure = (req.headers.get("x-forwarded-proto") ?? new URL(req.url).protocol).startsWith("https");
  (await cookies()).set(SESSION_COOKIE, createPass(secret()), {
    httpOnly: true,
    sameSite: "strict",
    secure,
    path: "/api",
    maxAge: SESSION_SECONDS,
  });
  return NextResponse.json({ ok: true });
}

/** Shared checks for every AI route: origin, pass, size, shape, limits and safe error messages. */
export async function handle<T extends z.ZodType>(
  req: Request,
  schema: T,
  run: (input: z.infer<T>) => Promise<unknown>,
) {
  if (!fromThisSite(req)) return fail(403, "Please use the website to do this.");
  if (!process.env.OPENAI_API_KEY) return keyMissing();
  const pass = readPass((await cookies()).get(SESSION_COOKIE)?.value, secret());
  if (!pass) return fail(401, "Your session has ended. Please try again.", "session");
  const body = await readBody(req, schema);
  if ("error" in body) return body.error;
  if (!withinLimits(req, pass)) return fail(429, "Today's free limit has been reached. Please come back tomorrow.");

  try {
    return NextResponse.json(await run(body.input));
  } catch (error) {
    if (error instanceof MissingKeyError) return keyMissing();
    // Log the kind of failure only, never what the person wrote.
    const e = error as { name?: string; status?: number; code?: string };
    console.error("AI request failed", { name: e.name, status: e.status, code: e.code });
    return fail(502, "The AI did not respond properly. Your answers are still here, so please try again.");
  }
}
