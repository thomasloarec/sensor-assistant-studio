import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { Matrix4, Vector3 } from "three";
import {
  modelPresentation,
  turnModel,
  isOriginalOrientation,
  presentedPoint,
  presentedDirection,
  modelRay,
  modelFloor,
  withoutModelOrientation,
  onlyModelOrientationChanged,
} from "../src/lib/standex/model-orientation";
import {
  COFFEE_ASSEMBLY,
  componentPose,
  cycleU,
  pointAt,
  toRest,
  parseMachine,
  markerReading,
  type MachineAssembly,
} from "../src/lib/standex/machine-assembly";
import {
  DEFAULT_WORKSHOP,
  simulateCycle,
  parseWorkshopConfig,
  serializeWorkshop,
  parseWorkshopNote,
  type Vec3,
  type WorkshopConfig,
} from "../src/lib/standex/magnetic-workshop";
import {
  catalogueFrame,
  cataloguePlacement,
  catalogueTimeline,
} from "../src/lib/standex/catalogue-pedagogical";
import {
  partEnvelopes,
  reedObstaclesAt,
  pedagogicalTimelineKey,
} from "../src/lib/standex/pedagogical-envelopes";
import { volumeKey } from "../src/components/standex/workshop/pedagogical-controls";
import { DEFAULT_EXPERIMENT } from "../src/lib/detection-lab/workshop-experiment";
import { machineFrame } from "../src/lib/standex/machine-view";
import { fixture } from "./helpers/machine-search-fixture";
import { parseMachineAsset } from "../src/lib/standex/machine-assets";
import { registerAnimation } from "../src/lib/standex/machine-clip-registry";
import { DEMO_ASSEMBLIES } from "../src/lib/standex/machine-demos";
import { placementKey } from "../src/components/standex/workshop/machine-guide";

const axes = ["x", "y", "z"] as const;
const zero: Vec3 = [0, 0, 0];
const close = (actual: Vec3, expected: Vec3) =>
  actual.forEach((v, i) => expect(v).toBeCloseTo(expected[i]!, 8));
const matrix = (v: Vec3) => modelPresentation(v, zero).matrix;
// Enumerate orientations by their matrices, independent of Euler representations.
function orientations(): Vec3[] {
  const found = new Map<string, Vec3>();
  const queue: Vec3[] = [zero];
  while (queue.length) {
    const value = queue.shift()!;
    const key = matrix(value).elements.join(",");
    if (found.has(key)) continue;
    found.set(key, value);
    for (const axis of axes) queue.push(turnModel(value, axis, 1));
  }
  return [...found.values()];
}
const all = orientations();

test("the 24 rigid orientations: inverse clicks, four quarter turns, no scale/mirror/drift", () => {
  expect(all).toHaveLength(24);
  for (const value of all)
    for (const axis of axes) {
      const next = turnModel(value, axis, 1);
      expect(matrix(turnModel(next, axis, -1)).elements).toEqual(matrix(value).elements);
      let four = value;
      for (let i = 0; i < 4; i++) four = turnModel(four, axis, 1);
      expect(matrix(four).elements).toEqual(matrix(value).elements);
      expect(matrix(next).determinant()).toBe(1);
      expect(matrix(next).clone().transpose().multiply(matrix(next)).elements).toEqual(
        new Matrix4().elements,
      );
    }
  // The chosen axis is fixed to the scene, not rotated with the previous click.
  const combined = turnModel(turnModel(zero, "x", 1), "y", 1);
  close(presentedDirection(matrix(combined), [0, 1, 0]), [1, 0, 0]);
  expect(isOriginalOrientation(undefined)).toBe(true);
  expect(isOriginalOrientation([180, 180, 180])).toBe(true);
});

test("orientation round-trips with the exact assembly; older files retain their pose", () => {
  const original = structuredClone(COFFEE_ASSEMBLY);
  const old = parseMachine(original)!;
  expect(old.modelOrientation).toBeUndefined();
  for (const modelOrientation of all) {
    const machine = { ...old, modelOrientation };
    const config = { ...DEFAULT_WORKSHOP, machine };
    expect(parseWorkshopConfig(JSON.parse(JSON.stringify(config)))?.machine).toEqual(machine);
    expect(parseWorkshopNote(serializeWorkshop(config))?.machine).toEqual(machine);
    expect(withoutModelOrientation(config).machine).toEqual(old);
    expect(onlyModelOrientationChanged(old, machine)).toBe(true);
    expect(onlyModelOrientationChanged(machine, { ...machine, travel: [0, 1, 0] })).toBe(false);
  }
  for (const value of [[45, 0, 0], [0, Infinity, 0], [0, 0], "90", [360, 0, 0]])
    expect(parseMachine({ ...old, modelOrientation: value })).toBeNull();
});

test("manual slide and arbitrary pivot keep all poses, contacts, field keys, attachments and measurements", () => {
  const { c, asset } = fixture();
  try {
    for (const motion of ["translation", "rotation"] as const) {
      const m: MachineAssembly = {
        ...c.machine!,
        motion,
        pivot: [8, 3, 5],
        axisVector: [1, 2, 3].map((n) => n / Math.sqrt(14)) as Vec3,
        openingAngle: 75,
        markers: [
          { partPath: "0/1", point: [3, 9, 4] },
          { partPath: "0/1", point: [10, 9, 4] },
        ],
      };
      const base = { ...c, machine: m };
      const envelopes = partEnvelopes(asset);
      const cycle = simulateCycle(base, 32);
      const timeline = catalogueTimeline(base, undefined, 16);
      for (const modelOrientation of all) {
        const oriented = { ...base, machine: { ...m, modelOrientation } };
        expect(simulateCycle(oriented, 32)).toEqual(cycle);
        expect(catalogueTimeline(oriented, undefined, 16)).toEqual(timeline);
        expect(placementKey(oriented, "magnet")).toBe(placementKey(base, "magnet"));
        expect(
          pedagogicalTimelineKey(
            DEFAULT_EXPERIMENT,
            withoutModelOrientation(oriented),
            "file",
            envelopes,
            0,
          ),
        ).toBe(pedagogicalTimelineKey(DEFAULT_EXPERIMENT, base, "file", envelopes, 0));
        for (const t of [0, 0.13, 0.5, 0.76, 1]) {
          const u = cycleU(m, t),
            before = catalogueFrame(base, t),
            after = catalogueFrame(oriented, t);
          expect(after).toEqual(before);
          const obstacles = reedObstaclesAt(m, envelopes, t, before);
          expect(reedObstaclesAt(oriented.machine, envelopes, t, after)).toEqual(obstacles);
          expect(cataloguePlacement(oriented, after.pose, obstacles)).toEqual(
            cataloguePlacement(base, before.pose, obstacles),
          );
          expect(volumeKey(DEFAULT_EXPERIMENT, after, null, oriented)).toBe(
            volumeKey(DEFAULT_EXPERIMENT, before, null, base),
          );
          expect(markerReading(oriented.machine, u)).toEqual(markerReading(m, u));
          for (const which of ["sensor", "magnet"] as const) {
            const a = componentPose(oriented.machine, which, u),
              b = componentPose(m, which, u);
            expect(a.position).toEqual(b.position);
            for (const v of [
              [1, 0, 0],
              [0, 1, 0],
              [0, 0, 1],
            ] as Vec3[])
              expect(a.transform(v)).toEqual(b.transform(v));
          }
        }
      }
    }
  } finally {
    asset.dispose();
  }
});

test("camera, floor and pointer conversions follow the same rotated assembly at every pose", () => {
  const { c, asset } = fixture();
  try {
    for (const modelOrientation of all) {
      const m = {
        ...c.machine!,
        modelOrientation,
        motion: "rotation" as const,
        openingAngle: 55,
        pivot: [3, 5, 6],
        rotationAxis: "z" as const,
      };
      const presentation = modelPresentation(modelOrientation, asset.center);
      close(presentedPoint(presentation.matrix, asset.center), asset.center);
      for (const u of [0, 0.3, 1]) {
        const rest: Vec3 = [2, 9, 3];
        const posed = pointAt(m, "0/1", rest, u);
        const world = presentedPoint(presentation.matrix, posed);
        const local = presentedPoint(presentation.inverse, world);
        close(toRest(m, "0/1", local, [0, 1, 0], u).point, rest);
        const normal: Vec3 = [0, 0, 1];
        const ray = modelRay(presentation, world, presentedDirection(presentation.matrix, normal));
        close(ray.origin, posed);
        close(ray.direction, normal);
        for (const focus of ["assembly", "moving", "sensor", "magnet"] as const) {
          const original = machineFrame(
            asset,
            { ...m, modelOrientation: zero },
            focus,
            u,
            [10, 5, 3],
            [4, 4, 4],
          );
          const rotated = machineFrame(asset, m, focus, u, [10, 5, 3], [4, 4, 4]);
          close(rotated.target, presentedPoint(presentation.matrix, original.target));
          expect(rotated.radius).toBe(original.radius);
        }
      }
      const position = asset.parts[0]!.geometry.getAttribute("position");
      let minimum = Infinity;
      for (let i = 0; i < position.count; i++) {
        const point = new Vector3()
          .fromBufferAttribute(position, i)
          .applyMatrix4(presentation.matrix);
        minimum = Math.min(minimum, point.y);
      }
      expect(modelFloor(asset, presentation)[1]).toBeCloseTo(minimum - 0.5, 8);
    }
  } finally {
    asset.dispose();
  }
});

test("loaded GLB animation stays on its original timeline and all moving parts use the same presentation", async () => {
  const b = readFileSync("public/models/demo-bras-anime.glb");
  const asset = await parseMachineAsset(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer,
    1000,
  );
  const original = structuredClone(DEMO_ASSEMBLIES["builtin:arm-v1"]!);
  const unregister = registerAnimation(original.assetKey, original.unitScale, asset.animation);
  try {
    const base: WorkshopConfig = { ...DEFAULT_WORKSHOP, machine: original };
    const cycle = simulateCycle(base, 24);
    for (const modelOrientation of all) {
      const m = { ...original, modelOrientation };
      const presentation = modelPresentation(modelOrientation, asset.center);
      expect(simulateCycle({ ...base, machine: m }, 24)).toEqual(cycle);
      for (const t of [0, 0.125, 0.5, 0.875, 1])
        for (const part of asset.parts) {
          const rest = new Vector3()
            .fromBufferAttribute(part.geometry.getAttribute("position"), 0)
            .toArray() as Vec3;
          expect(pointAt(m, part.path, rest, t)).toEqual(pointAt(original, part.path, rest, t));
          const scenePoint = presentedPoint(presentation.matrix, pointAt(m, part.path, rest, t));
          close(
            toRest(m, part.path, presentedPoint(presentation.inverse, scenePoint), [0, 1, 0], t)
              .point,
            rest,
          );
        }
    }
  } finally {
    unregister();
    asset.dispose();
  }
});
