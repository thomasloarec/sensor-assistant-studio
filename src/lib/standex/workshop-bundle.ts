import {
  parseWorkshopConfig,
  workshopExportJson,
  WORKSHOP_IMPORT_LIMIT,
  type WorkshopConfig,
} from "./magnetic-workshop";
import {
  machineFileBytes,
  parseMachineAsset,
  restoreMachineBytes,
  type AssetStorageMode,
} from "./machine-assets";
import { MODEL_BYTES_LIMIT } from "./machine-step";

// Uncompressed bounded container: no external resources, ZIP traversal or decompression bomb.
const MAGIC = new TextEncoder().encode("SENSORSTUDIO1");
const HEADER_LIMIT = WORKSHOP_IMPORT_LIMIT + 4096;
export const BUNDLE_LIMIT = MAGIC.length + 4 + HEADER_LIMIT + MODEL_BYTES_LIMIT;
export async function exportWorkshopBundle(
  config: WorkshopConfig,
  progress: number,
  mode: AssetStorageMode,
) {
  if (!Number.isFinite(progress) || progress < 0 || progress > 1)
    throw new Error("Fichier Sensor Studio invalide.");
  const valid = JSON.parse(workshopExportJson(config)) as WorkshopConfig;
  const bytes = valid.machine
    ? await machineFileBytes(valid.machine.assetKey, mode)
    : new ArrayBuffer(0);
  // Built-ins are embedded too, so demonstrations do not depend on a model URL.
  if (valid.machine) {
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    valid.machine.assetKey =
      "sha256:" + [...hash].map((n) => n.toString(16).padStart(2, "0")).join("");
  }
  const header = new TextEncoder().encode(JSON.stringify({ version: 1, config: valid, progress }));
  if (header.length > HEADER_LIMIT || bytes.byteLength > MODEL_BYTES_LIMIT)
    throw new Error("Le fichier de montage est trop volumineux.");
  const result = new Uint8Array(MAGIC.length + 4 + header.length + bytes.byteLength);
  result.set(MAGIC);
  new DataView(result.buffer).setUint32(MAGIC.length, header.length, true);
  result.set(header, MAGIC.length + 4);
  result.set(new Uint8Array(bytes), MAGIC.length + 4 + header.length);
  return result;
}
export async function importWorkshopBundle(file: File) {
  if (file.size > BUNDLE_LIMIT) throw new Error("Le fichier de montage est trop volumineux.");
  const data = await file.arrayBuffer();
  const bytes = new Uint8Array(data);
  if (bytes.length < MAGIC.length + 4 || !MAGIC.every((n, i) => bytes[i] === n))
    throw new Error("Fichier Sensor Studio invalide.");
  const length = new DataView(data).getUint32(MAGIC.length, true);
  const offset = MAGIC.length + 4 + length;
  if (length > HEADER_LIMIT || offset > bytes.length)
    throw new Error("Fichier Sensor Studio invalide.");
  let envelope;
  try {
    envelope = JSON.parse(new TextDecoder().decode(bytes.slice(MAGIC.length + 4, offset)));
  } catch {
    throw new Error("Fichier Sensor Studio invalide.");
  }
  const config = parseWorkshopConfig(envelope?.config);
  if (
    envelope?.version !== 1 ||
    !config ||
    !Number.isFinite(envelope.progress) ||
    envelope.progress < 0 ||
    envelope.progress > 1
  )
    throw new Error("Fichier Sensor Studio invalide.");
  const model = data.slice(offset);
  if (config.machine) {
    // Validate geometry and scale before publishing bytes or changing the active montage.
    const asset = await parseMachineAsset(model, config.machine.unitScale);
    asset.dispose();
    await restoreMachineBytes(config.machine.assetKey, model);
  } else if (model.byteLength) throw new Error("Fichier Sensor Studio invalide.");
  return { config, progress: envelope.progress as number };
}
