import { z } from "zod";
import { hit, visitor } from "@/server/limit";
import { type Game, GAMES, startRun } from "@/server/scoreRun";

/** POST { game } when a game begins → { run }: the signed note its score must come back with (src/server/scoreRun.ts). */
const schema = z.object({ game: z.enum(Object.keys(GAMES) as [Game, ...Game[]]) });

export async function POST(request: Request) {
  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Unknown game" }, { status: 400 });
  const secret = process.env.AUTH_SECRET;
  if (!secret) return Response.json({ offline: true }, { status: 503 });
  if ((await hit(`run:${visitor(request.headers)}`, 60_000)) > 30) return Response.json({ error: "Slow down a little" }, { status: 429 });
  return Response.json({ run: startRun(body.data.game, secret) });
}
