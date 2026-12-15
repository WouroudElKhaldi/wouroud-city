import { z } from "zod";
import { db } from "@/server/db";
import { hit, visitor } from "@/server/limit";
import { checkRun, type Game, GAMES } from "@/server/scoreRun";

/**
 * The Arcade Pier leaderboard. GET ?game=stack|flappy|rally gives the top 10; POST adds a score.
 * Stack and Firewall Flyer rank by points (higher is better), the rally by time (lower is better).
 * A score must come with the signed note of its run, and be possible in the time that run took. Names are
 * trimmed and cleaned, a run can be saved once, and one
 * visitor can't post more than a few times a minute.
 */

const gameSchema = z.enum(Object.keys(GAMES) as [Game, ...Game[]]);
const postSchema = z.object({
  game: gameSchema,
  name: z.string().trim().min(1).max(16),
  score: z.number().finite(),
  run: z.string().max(200),
});

const clean = (name: string) => name.replace(/[^\p{L}\p{N} ._'-]/gu, "").replace(/\s+/g, " ").trim() || "Visitor";

export async function GET(request: Request) {
  const game = gameSchema.safeParse(new URL(request.url).searchParams.get("game"));
  if (!game.success) return Response.json({ error: "Unknown game" }, { status: 400 });
  try {
    const database = await db();
    if (!database) return Response.json({ offline: true, scores: [] });
    const rule = GAMES[game.data];
    const scores = await database
      .collection("scores")
      .find({ game: game.data }, { projection: { _id: 0, name: 1, score: 1, at: 1 } })
      .sort({ score: rule.better === "high" ? -1 : 1, at: 1 })
      .limit(10)
      .toArray();
    return Response.json({ scores });
  } catch {
    return Response.json({ offline: true, scores: [] });
  }
}

export async function POST(request: Request) {
  const body = postSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Invalid score" }, { status: 400 });
  const { game, name, score, run } = body.data;
  const rule = GAMES[game];
  if (score < rule.min || score > rule.max) return Response.json({ error: "Score out of range" }, { status: 400 });
  const secret = process.env.AUTH_SECRET;
  if (!secret) return Response.json({ offline: true }, { status: 503 });
  const checked = checkRun(run, game, score, secret);
  if ("error" in checked) return Response.json({ error: checked.error }, { status: 400 });
  if ((await hit(`score:${visitor(request.headers)}`, 60_000)) > 5) return Response.json({ error: "Slow down a little" }, { status: 429 });
  try {
    const database = await db();
    if (!database) return Response.json({ offline: true }, { status: 503 });
    const scores = database.collection("scores");
    // the database itself refuses a run that was already saved
    await scores.createIndex({ run: 1 }, { unique: true, partialFilterExpression: { run: { $exists: true } } });
    await scores.insertOne({
      run: checked.id,
      game,
      name: clean(name),
      score: game === "rally" ? Math.round(score * 10) / 10 : Math.round(score),
      at: new Date(),
    });
    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return Response.json({ error: "This run is already on the board." }, { status: 409 });
    return Response.json({ offline: true }, { status: 503 });
  }
}
