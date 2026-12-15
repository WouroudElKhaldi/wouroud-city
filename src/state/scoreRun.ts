import type { ScoreGame } from "./liveData";

/** The signed note for the run being played (see src/server/scoreRun.ts). Asked for when a game starts, sent with its score. */
const runs: Partial<Record<ScoreGame, Promise<string | null>>> = {};

export function beginRun(game: ScoreGame) {
  runs[game] = fetch("/api/scores/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ game }) })
    .then((r) => (r.ok ? (r.json() as Promise<{ run: string }>) : null))
    .then((d) => d?.run ?? null)
    .catch(() => null);
}

export const currentRun = async (game: ScoreGame) => (await runs[game]) ?? null;
