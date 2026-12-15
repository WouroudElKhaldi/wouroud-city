import { describe, expect, it } from "vitest";
import { contentSchema } from "@/content/schema";
import { seedContent } from "@/content/seed";
import { DISTRICTS } from "@/world/districts";
import { type BuildingSpec, computeDistrictLayout } from "@/world/layout";

describe("the content", () => {
  it("matches its schema, so the city always has something valid to show", () => {
    expect(contentSchema.safeParse(seedContent).error?.issues ?? []).toEqual([]);
  });

  it("has unique ids in every list", () => {
    for (const [key, list] of Object.entries(seedContent)) {
      if (!Array.isArray(list)) continue;
      const ids = list.map((x) => x.id);
      expect(new Set(ids).size, key).toBe(ids.length);
    }
  });
});

/** The four corners of a building's footprint on the ground. */
const corners = (b: BuildingSpec) =>
  [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([sx, sz]) => {
    const x = (sx * b.width) / 2, z = (sz * b.depth) / 2;
    return [b.x + x * Math.cos(b.rotY) + z * Math.sin(b.rotY), b.z - x * Math.sin(b.rotY) + z * Math.cos(b.rotY)];
  });
/** How deep two footprints reach into each other (separating axis test); 0 or less = apart. */
const overlap = (a: BuildingSpec, b: BuildingSpec) =>
  Math.min(...[a.rotY, a.rotY + Math.PI / 2, b.rotY, b.rotY + Math.PI / 2].map((r) => {
    const along = (s: BuildingSpec) => corners(s).map(([x, z]) => x * Math.cos(r) - z * Math.sin(r));
    const p = along(a), q = along(b);
    return Math.min(Math.max(...p), Math.max(...q)) - Math.max(Math.min(...p), Math.min(...q));
  }));

describe.each(DISTRICTS.map((d) => d.id))("district %s", (id) => {
  const layout = computeDistrictLayout(seedContent, id);
  it("no building stands in another one", () => {
    const clashes = layout.buildings.flatMap((a, i) => layout.buildings.slice(i + 1).filter((b) => overlap(a, b) > 0.05).map((b) => `${a.id} + ${b.id}: ${overlap(a, b).toFixed(2)} m`));
    expect(clashes).toEqual([]);
  });
  it("is the same every time, so the map and the city agree", () => {
    expect(computeDistrictLayout(seedContent, id)).toEqual(layout);
  });
});
