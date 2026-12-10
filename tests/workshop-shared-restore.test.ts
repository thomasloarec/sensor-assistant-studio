import { expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import {
  storeMachineFileInMemory,
  clearMemoryMachineFiles,
  memoryAssetBytes,
  restoreSharedMachineFile,
} from "../src/lib/standex/machine-assets";
test("reopening uses only the transferred attachment with the exact model hash", async () => {
  const buffer = await readFile(new URL("./fixtures/studio-socle-mobile.glb", import.meta.url));
  const key = await storeMachineFileInMemory(new File([buffer], "customer.glb"));
  const bytes = memoryAssetBytes(key)!;
  clearMemoryMachineFiles();
  const files = [{ transferred: true, storagePath: "private/model.glb", sha256: key.slice(7) }];
  const paths: string[] = [];
  await restoreSharedMachineFile(key, files, async (path) => {
    paths.push(path);
    return bytes;
  });
  expect(paths).toEqual(["private/model.glb"]);
  expect(memoryAssetBytes(key)).toEqual(bytes);
  clearMemoryMachineFiles();
  await expect(
    restoreSharedMachineFile(key, [{ ...files[0]!, transferred: false }], async () => {
      throw new Error("must not download");
    }),
  ).rejects.toThrow("Réimportez");
  await expect(
    restoreSharedMachineFile("sha256:wrong", files, async () => {
      throw new Error("must not download");
    }),
  ).rejects.toThrow("Réimportez");
  await expect(
    restoreSharedMachineFile(key, files, async () => {
      throw new Error("Access denied");
    }),
  ).rejects.toThrow("Access denied");
  expect(memoryAssetBytes(key)).toBeNull();
  await expect(
    restoreSharedMachineFile(key, files, async () => new ArrayBuffer(24)),
  ).rejects.toThrow();
  expect(memoryAssetBytes(key)).toBeNull();
});
