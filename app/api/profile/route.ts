import { handle } from "@/lib/guard";
import { AiOutputError, askAi, INTERVIEW_MODEL } from "@/lib/openai";
import { PROFILE } from "@/lib/prompts";
import { profileOutput, profileRequest } from "@/lib/schemas";
import { normaliseShares } from "@/lib/scoring";

export const maxDuration = 60;

export async function POST(req: Request) {
  return handle(req, profileRequest, async (person) => {
    const out = await askAi({
      model: INTERVIEW_MODEL,
      effort: "low",
      schema: profileOutput,
      name: "job_profile",
      instructions: PROFILE,
      data: person,
    });
    if (!out.isJob) return { isJob: false };
    const tasks = out.tasks
      .map((t) => ({ name: t.name.trim().slice(0, 160), share: t.share }))
      .filter((t) => t.name)
      .slice(0, 8);
    if (tasks.length === 0) throw new AiOutputError("No tasks returned");
    return {
      isJob: true,
      jobTitle: out.jobTitle.trim().slice(0, 120) || "Your job",
      language: out.language,
      tasks: normaliseShares(tasks),
    };
  });
}
