import { handle } from "@/lib/guard";
import { AiOutputError, askAi, REPORT_MODEL } from "@/lib/openai";
import { RATINGS, REPORT } from "@/lib/prompts";
import { interviewRequest, ratingsOutput, reportOutput } from "@/lib/schemas";
import { scoreJob } from "@/lib/scoring";

export const maxDuration = 120;

export async function POST(req: Request) {
  return handle(req, interviewRequest, async (input) => {
    const person = { ...input, tasks: input.tasks.map((t, i) => ({ taskNumber: i + 1, ...t })) };

    const rated = await askAi({
      model: REPORT_MODEL,
      effort: "medium",
      schema: ratingsOutput,
      name: "task_ratings",
      instructions: RATINGS,
      data: person,
    });
    const ratings = input.tasks.map((_, i) => {
      const rating = rated.ratings.find((r) => r.taskNumber === i + 1);
      if (!rating) throw new AiOutputError(`Task ${i + 1} was not rated`);
      return rating;
    });
    const score = scoreJob(input.tasks, ratings, rated.confidence);

    const report = await askAi({
      model: REPORT_MODEL,
      effort: "low",
      schema: reportOutput,
      name: "report",
      instructions: REPORT,
      data: {
        ...person,
        tasks: score.tasks.map((t, i) => ({
          taskNumber: i + 1,
          name: t.name,
          share: t.share,
          outcome: t.fate,
          rating: ratings[i],
        })),
      },
    });

    return {
      score: {
        ...score,
        tasks: score.tasks.map((t, i) => ({
          ...t,
          reason: report.taskReasons.find((r) => r.taskNumber === i + 1)?.reason ?? "",
        })),
      },
      report,
    };
  });
}
