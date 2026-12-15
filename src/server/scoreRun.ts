import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Keeps the Arcade leaderboard fair. When a game starts, the server hands out a signed note with the game and the
 * time. The score comes back with that note, so the server knows how long the run really took: a score nobody could
 * reach in that time is refused, and each note works once. It stops typed-in scores, not someone who writes a bot that
 * really waits. Pure functions (the secret and the time come in), tested in tests/scores.test.ts.
 */

export const GAMES = {
  /** points: a block needs at least this long to swing over the tower */
  stack: { min: 1, max: 400, better: "high", secondsPerPoint: 0.25 },
  /** points: walls stand 230 px apart and never move faster than 290 px a second */
  flappy: { min: 1, max: 999, better: "high", secondsPerPoint: 0.6 },
  /** seconds: the race itself takes as long as the score says */
  rally: { min: 20, max: 900, better: "low", secondsPerPoint: 1 },
} as const;
export type Game = keyof typeof GAMES;

const MAX_AGE_MS = 2 * 60 * 60_000;
const sign = (body: string, secret: string) => createHmac("sha256", secret).update(`score-run|${body}`).digest("base64url");

export function startRun(game: Game, secret: string, now = Date.now()) {
  const body = `${game}.${now}.${randomBytes(12).toString("base64url")}`;
  return `${body}.${sign(body, secret)}`;
}

/** The id of the run when it is fine (so it can be used once), otherwise why not. */
export function checkRun(run: string, game: Game, score: number, secret: string, now = Date.now()): { id: string } | { error: string } {
  const [forGame, startedAt, id, signature, ...rest] = run.split(".");
  const expected = Buffer.from(sign(`${forGame}.${startedAt}.${id}`, secret));
  const given = Buffer.from(signature ?? "");
  if (rest.length || given.length !== expected.length || !timingSafeEqual(given, expected) || forGame !== game) return { error: "This run can't be checked." };
  const elapsed = now - Number(startedAt);
  if (elapsed > MAX_AGE_MS) return { error: "This run is too old to save." };
  // a second of slack, for a note that arrived a little after the game began
  if (elapsed + 1000 < score * GAMES[game].secondsPerPoint * 1000) return { error: "Nobody is that fast." };
  return { id };
}
