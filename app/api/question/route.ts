import { handle } from "@/lib/guard";
import { AiOutputError, askAi, INTERVIEW_MODEL } from "@/lib/openai";
import { QUESTION } from "@/lib/prompts";
import {
  interviewRequest,
  MAX_QUESTIONS,
  MIN_QUESTIONS,
  questionOrDoneOutput,
  questionOutput,
} from "@/lib/schemas";

export const maxDuration = 60;

export async function POST(req: Request) {
  return handle(req, interviewRequest, async (input) => {
    if (input.answers.length >= MAX_QUESTIONS) return { done: true };
    const call = {
      model: INTERVIEW_MODEL,
      effort: "low" as const,
      name: "next_question",
      instructions: QUESTION,
      data: input,
    };
    let out;
    if (input.answers.length < MIN_QUESTIONS) {
      out = await askAi({ ...call, schema: questionOutput });
    } else {
      const next = await askAi({ ...call, schema: questionOrDoneOutput });
      if (next.enough) return { done: true };
      out = next;
    }
    const question = out.question.trim().slice(0, 400);
    if (!question) throw new AiOutputError("Empty question");
    const options = [...new Set(out.options.map((o) => o.trim().slice(0, 120)).filter(Boolean))].slice(0, 4);
    const likely = out.options[Math.round(out.likelyOption) - 1]?.trim().slice(0, 120);
    const suggested = options.find((o) => o === likely) ?? options[0] ?? "";
    return { done: false, question, why: out.why.trim().slice(0, 200), options, suggested };
  });
}
