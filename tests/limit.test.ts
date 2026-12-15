import { expect, it, vi } from "vitest";

vi.mock("@/server/db", () => ({ db: async () => null }));
import { hit } from "@/server/limit";

it("counts per visitor and starts again in the next window", async () => {
  vi.useFakeTimers({ now: 1_800_000_000_000 });
  expect([await hit("a", 60_000), await hit("a", 60_000), await hit("b", 60_000)]).toEqual([1, 2, 1]);
  vi.advanceTimersByTime(60_000);
  expect(await hit("a", 60_000)).toBe(1);
  vi.useRealTimers();
});
