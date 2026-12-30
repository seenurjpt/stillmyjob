import { startSession } from "@/lib/guard";
import { startRequest } from "@/lib/schemas";

export async function POST(req: Request) {
  return startSession(req, startRequest);
}
