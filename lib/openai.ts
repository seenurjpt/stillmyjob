import "server-only";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { z } from "zod";

export class MissingKeyError extends Error {}
export class AiOutputError extends Error {}

export const INTERVIEW_MODEL = process.env.OPENAI_INTERVIEW_MODEL || "gpt-6-luna";
export const REPORT_MODEL = process.env.OPENAI_REPORT_MODEL || "gpt-6.2-sol";

let client: OpenAI | undefined;
function getClient() {
  if (!process.env.OPENAI_API_KEY) throw new MissingKeyError();
  client ??= new OpenAI({ timeout: 50_000, maxRetries: 1 });
  return client;
}

/** One structured AI call. User text goes in as JSON data, never as instructions. */
export async function askAi<T extends z.ZodType>(args: {
  model: string;
  effort: "low" | "medium";
  schema: T;
  name: string;
  instructions: string;
  data: unknown;
}): Promise<z.infer<T>> {
  const response = await getClient().responses.parse({
    model: args.model,
    reasoning: { effort: args.effort },
    max_output_tokens: 8000,
    store: false,
    instructions: args.instructions,
    input: [{ role: "user", content: JSON.stringify(args.data) }],
    text: { format: zodTextFormat(args.schema, args.name) },
  });
  if (response.status !== "completed" || !response.output_parsed) {
    throw new AiOutputError(`No usable output for ${args.name} (status: ${response.status})`);
  }
  return response.output_parsed as z.infer<T>;
}
