// The score is calculated here, in plain code. The AI only supplies the ratings.

export const EXPOSURE = { none: 0, low: 0.25, partial: 0.5, high: 0.75, nearly_all: 0.95 } as const;
export const PROTECTION = { none: 0, some: 0.15, strong: 0.4 } as const;

export type ExposureLevel = keyof typeof EXPOSURE;
export type ProtectionLevel = keyof typeof PROTECTION;
export type Confidence = "low" | "medium" | "high";
export type Fate = "ai" | "help" | "stays";
export type Band = "low" | "medium" | "high" | "very_high";

export type Task = { name: string; share: number };

export type Rating = {
  exposure: ExposureLevel;
  physical: ProtectionLevel;
  accountability: ProtectionLevel;
  relationships: ProtectionLevel;
  costOfMistakes: ProtectionLevel;
};

export type ScoredTask = Task & { pressure: number; fate: Fate };
export type Score = { value: number; low: number; high: number; band: Band; tasks: ScoredTask[] };

const MARGIN: Record<Confidence, number> = { high: 5, medium: 8, low: 12 };

/** Whole-number shares that always add up to 100. */
export function normaliseShares(tasks: Task[]): Task[] {
  if (tasks.length === 0) return [];
  const total = tasks.reduce((sum, t) => sum + Math.max(0, t.share), 0);
  const exact = tasks.map((t) => (total > 0 ? (Math.max(0, t.share) / total) * 100 : 100 / tasks.length));
  const shares = exact.map(Math.floor);
  const left = 100 - shares.reduce((a, b) => a + b, 0);
  exact
    .map((value, i) => ({ i, rest: value - Math.floor(value) }))
    .sort((a, b) => b.rest - a.rest || a.i - b.i)
    .slice(0, left)
    .forEach(({ i }) => (shares[i] += 1));
  return tasks.map((t, i) => ({ ...t, share: shares[i] }));
}

/** Sets one task's share and shrinks or stretches the others so the week stays at 100. */
export function setShare(tasks: Task[], index: number, share: number): Task[] {
  if (tasks.length < 2) return tasks.map((t) => ({ ...t, share: 100 }));
  const wanted = Math.min(95, Math.max(1, share)); // never 100, so the others keep their proportions
  const others = tasks.reduce((sum, t, i) => (i === index ? sum : sum + t.share), 0);
  return tasks.map((t, i) => ({
    ...t,
    share: i === index ? wanted : (100 - wanted) * (others > 0 ? t.share / others : 1 / (tasks.length - 1)),
  }));
}

export function taskPressure(r: Rating): number {
  const unprotected = [r.physical, r.accountability, r.relationships, r.costOfMistakes].reduce(
    (left, level) => left * (1 - PROTECTION[level]),
    1,
  );
  return EXPOSURE[r.exposure] * unprotected;
}

export function fateOf(pressure: number): Fate {
  if (pressure > 0.5) return "ai"; // "most" means more than half
  if (pressure >= 0.2) return "help";
  return "stays";
}

export function bandOf(value: number): Band {
  if (value < 25) return "low";
  if (value < 50) return "medium";
  if (value < 75) return "high";
  return "very_high";
}

export function scoreJob(tasks: Task[], ratings: Rating[], confidence: Confidence): Score {
  if (tasks.length === 0 || tasks.length !== ratings.length) {
    throw new Error("Every task needs exactly one rating");
  }
  const scored = normaliseShares(tasks).map((t, i) => {
    const pressure = taskPressure(ratings[i]);
    return { ...t, pressure, fate: fateOf(pressure) };
  });
  const value = Math.round(scored.reduce((sum, t) => sum + t.share * t.pressure, 0));
  const margin = MARGIN[confidence];
  return {
    value,
    low: Math.max(0, value - margin),
    high: Math.min(100, value + margin),
    band: bandOf(value),
    tasks: scored,
  };
}
