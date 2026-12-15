import { describe, expect, it } from "vitest";
import { checkRun, startRun } from "@/server/scoreRun";

const SECRET = "a-test-secret-that-is-long-enough-123456";
const START = 1_800_000_000_000;
const after = (seconds: number) => START + seconds * 1000;

describe("arcade scores", () => {
  it("accepts a score that fits the time played", () => {
    expect(checkRun(startRun("flappy", SECRET, START), "flappy", 20, SECRET, after(25))).toMatchObject({ id: expect.any(String) });
    expect(checkRun(startRun("stack", SECRET, START), "stack", 30, SECRET, after(40))).toMatchObject({ id: expect.any(String) });
    expect(checkRun(startRun("rally", SECRET, START), "rally", 62.4, SECRET, after(66))).toMatchObject({ id: expect.any(String) });
  });

  it("refuses a score nobody could reach in that time", () => {
    expect(checkRun(startRun("flappy", SECRET, START), "flappy", 999, SECRET, after(3))).toEqual({ error: "Nobody is that fast." });
    expect(checkRun(startRun("rally", SECRET, START), "rally", 60, SECRET, after(10))).toEqual({ error: "Nobody is that fast." });
  });

  it("refuses a changed note, another game's note, an old one and nonsense", () => {
    const run = startRun("flappy", SECRET, START);
    const earlier = run.replace(String(START), String(START - 3_600_000));
    for (const bad of [earlier, `${run}x`, `${run}.x`, "", "a.b.c.d"]) expect(checkRun(bad, "flappy", 1, SECRET, after(60))).toHaveProperty("error");
    expect(checkRun(run, "stack", 1, SECRET, after(60))).toHaveProperty("error");
    expect(checkRun(run, "flappy", 1, "another-secret", after(60))).toHaveProperty("error");
    expect(checkRun(run, "flappy", 1, SECRET, after(3 * 3600))).toEqual({ error: "This run is too old to save." });
  });
});
