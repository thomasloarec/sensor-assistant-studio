import { expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { DEFAULT_WORKSHOP, parseWorkshopConfig } from "../src/lib/standex/magnetic-workshop";
import { COFFEE_ASSEMBLY } from "../src/lib/standex/machine-assembly";
import {
  storeMachineFileInMemory,
  clearMemoryMachineFiles,
  loadMachineAsset,
  memoryAssetBytes,
} from "../src/lib/standex/machine-assets";
import { exportWorkshopBundle, importWorkshopBundle } from "../src/lib/standex/workshop-bundle";
import { MeshStandardMaterial } from "three";
import { translucentMaterial, disposeMaterial } from "../src/lib/standex/part-transparency";

test("portable demonstration restores real geometry, exact mounting and time after tab memory is lost", async () => {
  const bytes = await readFile(new URL("./fixtures/studio-socle-mobile.glb", import.meta.url));
  const key = await storeMachineFileInMemory(new File([bytes], "customer.glb"));
  const config = parseWorkshopConfig({
    ...DEFAULT_WORKSHOP,
    sensorId: "MK20_1",
    magnetModel: "SMCO5-5X4",
    machine: {
      ...COFFEE_ASSEMBLY,
      assetKey: key,
      fileName: "customer.step",
      sensorPosition: [12, 3, 5],
      magnetPosition: [19, 3, 5],
      modelOrientation: [90, 0, 0],
    },
  })!;
  expect(config).toBeTruthy();
  const saved = await exportWorkshopBundle(config, 0.37, "memory");
  clearMemoryMachineFiles();
  await expect(loadMachineAsset(key, config.machine!.unitScale, "memory")).rejects.toThrow();
  const result = await importWorkshopBundle(new File([saved], "demo.sensorstudio"));
  expect(result.config).toEqual(config);
  expect(result.progress).toBe(0.37);
  const asset = await loadMachineAsset(key, config.machine!.unitScale, "memory");
  expect(asset.parts.length).toBeGreaterThan(1);
  asset.dispose();
});

test("invalid or tampered bundles never publish model bytes", async () => {
  const bytes = await readFile(new URL("./fixtures/studio-socle-mobile.glb", import.meta.url));
  const key = await storeMachineFileInMemory(new File([bytes], "customer.glb"));
  const config = { ...DEFAULT_WORKSHOP, machine: { ...COFFEE_ASSEMBLY, assetKey: key } };
  const saved = await exportWorkshopBundle(config, 0.5, "memory");
  clearMemoryMachineFiles();
  // Change a binary coordinate, preserving a structurally valid GLB.
  const changed = saved.slice();
  changed[changed.length - 4] ^= 1;
  await expect(importWorkshopBundle(new File([changed], "demo.sensorstudio"))).rejects.toThrow();
  expect(memoryAssetBytes(key)).toBeNull();
  await expect(
    importWorkshopBundle(new File([saved.slice(0, 20)], "truncated.sensorstudio")),
  ).rejects.toThrow();
  await expect(
    importWorkshopBundle(new File(["private arbitrary data"], "bad.sensorstudio")),
  ).rejects.toThrow("Fichier Sensor Studio invalide");
});

test("basic demonstration also round trips without an imported model", async () => {
  const bundle = await exportWorkshopBundle(DEFAULT_WORKSHOP, 0, "memory");
  expect((await importWorkshopBundle(new File([bundle], "demo.sensorstudio"))).config).toEqual(
    parseWorkshopConfig(DEFAULT_WORKSHOP),
  );
});

test("part transparency preserves shared original materials and restores their exact appearance", () => {
  const source = new MeshStandardMaterial({ opacity: 0.8, transparent: true, depthWrite: true });
  const clones = translucentMaterial([source, source]) as MeshStandardMaterial[];
  expect(clones[0]).not.toBe(source);
  expect(clones[0]).not.toBe(clones[1]);
  expect(clones[0]!.opacity).toBe(0.22);
  expect(clones[0]!.depthWrite).toBe(false);
  expect(source.opacity).toBe(0.8);
  expect(source.depthWrite).toBe(true);
  disposeMaterial(clones);
  source.dispose();
});
