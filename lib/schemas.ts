import { z } from "zod";

export const MIN_QUESTIONS = 4;
export const MAX_QUESTIONS = 7;

// ---- What the browser may send us ----
const text = (max: number) => z.string().trim().min(1).max(max);

export const situationSchema = z.enum(["working", "preparing"]);
export const languageSchema = z.enum(["english", "hinglish"]);

export const startRequest = z.object({ consent: z.literal(true), token: z.string().max(2048) });

export const profileRequest = z.object({
  situation: situationSchema,
  description: z.string().trim().min(20).max(3000),
  city: z.string().trim().max(80),
  years: z.string().trim().max(40),
});

export const interviewRequest = z.object({
  situation: situationSchema,
  language: languageSchema,
  jobTitle: text(120),
  description: z.string().trim().min(20).max(3000),
  city: z.string().trim().max(80),
  years: z.string().trim().max(40),
  tasks: z.array(z.object({ name: text(160), share: z.number().min(0).max(100) })).min(1).max(10),
  answers: z.array(z.object({ question: text(400), answer: text(600) })).max(MAX_QUESTIONS),
});
export type InterviewInput = z.infer<typeof interviewRequest>;

// ---- What the AI must send back ----
export const profileOutput = z.object({
  isJob: z.boolean(),
  jobTitle: z.string(),
  language: languageSchema,
  tasks: z.array(z.object({ name: z.string(), share: z.number() })),
});

const questionFields = { question: z.string(), why: z.string(), options: z.array(z.string()), likelyOption: z.number() };
export const questionOutput = z.object(questionFields);
export const questionOrDoneOutput = z.object({ enough: z.boolean(), ...questionFields });

const protection = z.enum(["none", "some", "strong"]);
export const ratingsOutput = z.object({
  ratings: z.array(
    z.object({
      taskNumber: z.number(),
      exposure: z.enum(["none", "low", "partial", "high", "nearly_all"]),
      physical: protection,
      accountability: protection,
      relationships: protection,
      costOfMistakes: protection,
    }),
  ),
  confidence: z.enum(["low", "medium", "high"]),
});

export const reportOutput = z.object({
  answer: z.string(),
  taskReasons: z.array(z.object({ taskNumber: z.number(), reason: z.string() })),
  protections: z.array(z.string()),
  timing: z.string(),
  next30Days: z.array(z.string()),
  next6Months: z.array(z.string()),
  unsure: z.array(z.string()),
});
export type Report = z.infer<typeof reportOutput>;
