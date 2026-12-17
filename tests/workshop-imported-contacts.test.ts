import { expect, test } from "bun:test";
import type { Obb } from "../src/lib/detection-lab/obstacles";
import { PROFILE } from "../src/lib/detection-lab/profile";
import {
  catalogueModel,
  cataloguePlacement,
  type CataloguePose,
} from "../src/lib/standex/catalogue-pedagogical";
import { catalogueThresholds } from "../src/lib/standex/catalogue-response";
import { DEMO_ASSEMBLIES } from "../src/lib/standex/machine-demos";
import { BARE_MAGNETS, PACKAGED_MAGNETS } from "../src/lib/standex/magnet-catalog";
import { DEFAULT_WORKSHOP } from "../src/lib/standex/magnetic-workshop";
import { illustrativeContact } from "../src/lib/standex/pedagogical-contact";

const config = { ...DEFAULT_WORKSHOP, machine: DEMO_ASSEMBLIES["builtin:drawer-v1"]! };
const part: Obb = {
  path: "support",
  c: [0, -30, 0],
  h: [20, 1, 20],
  a: [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
};
const far: CataloguePose = { center: [0, PROFILE.domain.maxCenterMm + 0.001, 0], axis: [1, 0, 0] };

test("a loaded mechanism can establish rest beyond the domain without extrapolating a response", () => {
  for (const { id } of [...BARE_MAGNETS, ...PACKAGED_MAGNETS]) {
    const c = { ...config, magnetModel: id, sensitivity: "B" };
    const e = cataloguePlacement(c, far, [part]);
    expect(e.nominal, id).toBeNull();
    expect(e.scenarios).toHaveLength(0);
    expect(e.nominalUpperBoundMt!, id).toBeGreaterThan(0);
    expect(e.nominalUpperBoundMt!, id).toBeLessThan(catalogueThresholds("B")!.low!);
    expect(illustrativeContact(e, "B"), id).toBe("open");
    expect(illustrativeContact(e, "A"), id).toBe("open");
  }
});

test("distance alone cannot enable invalid, blocked, unverified or non-imported positions", () => {
  const powerful = {
    ...catalogueModel(config),
    field: { kind: "cylinder" as const, radiusMm: 20, lengthMm: 50, jT: 1.4 },
  };
  for (const e of [
    cataloguePlacement(config, far),
    cataloguePlacement(DEFAULT_WORKSHOP, far, [part]),
    cataloguePlacement(config, { ...far, center: [Infinity, 0, 0] }, [part]),
    cataloguePlacement(config, { ...far, axis: [0, 0, 0] }, [part]),
    cataloguePlacement(config, { ...far, axis: [1, NaN, 0] }, [part]),
    cataloguePlacement(config, far, [{ ...part, c: far.center }]),
    cataloguePlacement(config, far, [part], powerful),
  ]) {
    expect(e.state).toBe("unavailable");
    expect(illustrativeContact(e, "B")).toBeNull();
  }
});
