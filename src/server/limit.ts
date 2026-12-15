import { db } from "./db";

/**
 * Counts how often one visitor does something. The count lives in MongoDB, because on serverless hosting every copy of
 * the site has its own memory, so a limit kept there is really "limit × copies". Expired counts are removed by MongoDB
 * itself. Without a database (local development) it falls back to this process's memory.
 */

type Count = { _id: string; n: number; until: Date };
const memory = new Map<string, { n: number; until: number }>();
let indexed: Promise<unknown> | undefined;

/** Adds one and returns how many there are in the current window. */
export async function hit(key: string, windowMs: number): Promise<number> {
  const window = Math.floor(Date.now() / windowMs);
  const id = `${key}:${window}`;
  const until = (window + 1) * windowMs;
  try {
    const counts = (await db())?.collection<Count>("limits");
    if (counts) {
      indexed ??= counts.createIndex({ until: 1 }, { expireAfterSeconds: 0 }).catch(() => (indexed = undefined));
      const after = await counts.findOneAndUpdate({ _id: id }, { $inc: { n: 1 }, $setOnInsert: { until: new Date(until) } }, { upsert: true, returnDocument: "after" });
      if (after) return after.n;
    }
  } catch {
    // the database is away: the memory count below still slows things down
  }
  for (const [k, v] of memory) if (v.until < Date.now()) memory.delete(k);
  const now = memory.get(id) ?? { n: 0, until };
  now.n += 1;
  memory.set(id, now);
  return now.n;
}

export const visitor = (headers: Headers) => headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
