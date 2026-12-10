import { Box3, Group, LoadingManager, Mesh, Vector3 } from "three";
import type { BufferGeometry, Material, Object3D } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { Vec3 } from "./magnetic-workshop";
import blenderGlb from "@/assets/models/blender.glb.asset.json";
import waterMeterGlb from "@/assets/models/payton_water_meter_mechanism.glb.asset.json";
import cncGlb from "@/assets/models/cnc_meachine.glb.asset.json";
import hospitalBedGlb from "@/assets/models/hospital_bed.glb.asset.json";
import { analyzeAnimations } from "./machine-animation";
import type { MachineAnimation } from "./machine-clip-registry";
import type { ModelImportOptions } from "./machine-step-runner";
import { MODEL_BYTES_LIMIT, STEP_BYTES_LIMIT, STEP_SIZE_ERROR } from "./machine-step";

export interface MachinePart {
  path: string;
  name: string;
  geometry: BufferGeometry;
  material: Material | Material[];
}
export interface MachineNode {
  path: string;
  /** Nom exact du fichier : affiché tel quel, jamais traduit. */
  name: string;
  /** Profondeur dans l'arborescence du fichier (0 = racine). */
  depth: number;
  /** Nombre de maillages contenus (le nœud et ses descendants). */
  meshCount: number;
}
export interface MachineAsset {
  parts: MachinePart[];
  nodes: MachineNode[];
  size: Vec3;
  center: Vec3;
  min: Vec3;
  /** Nombre d'animations présentes dans le fichier. */
  animationCount: number;
  /** Clips analysés et évaluables à la demande (hiérarchie conservée). */
  animation: MachineAnimation;
  dispose: () => void;
}
/** Fichiers intégrés servis par l'application, chargés à la demande. Les clés
 *  v1 ne sont plus proposées : elles restent résolues pour les anciens montages. */
export const BUILTIN_FILES: Record<string, string> = {
  "builtin:window-v3": "/models/window-opening-v3.glb",
  "builtin:wall-flap-v3": "/models/wall-flap-v3.glb",
  "builtin:rotary-counter-v3": "/models/rotary-counter-v3.glb",
  "builtin:pneumatic-cylinder-v3": "/models/pneumatic-cylinder-v3.glb",
  "builtin:blender-v2": blenderGlb.url,
  "builtin:water-meter-v2": waterMeterGlb.url,
  "builtin:cnc-v2": cncGlb.url,
  "builtin:hospital-bed-v2": hospitalBedGlb.url,
  "builtin:coffee-v1": "/models/machine-cafe-bac-mobile.glb",
  "builtin:drawer-v1": "/models/demo-tiroir-deux-pieces.glb",
  "builtin:door-v1": "/models/demo-porte-axe-incline.glb",
  "builtin:wall-v1": "/models/demo-paroi-alesage.glb",
  "builtin:arm-v1": "/models/demo-bras-anime.glb",
};
const DB = "standex-machine-assets-v1";
async function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("files");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
/** Mode mémoire : rien n'est écrit sur l'appareil, le GLB vit dans l'onglet seulement. */
const memoryFiles = new Map<string, ArrayBuffer>();
async function keyFor(data: ArrayBuffer): Promise<string> {
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", data)))
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
  return "sha256:" + hash;
}
export type AssetStorageMode = "memory" | "local-device";

/** Provenance explicite de chaque ressource connue de cet onglet. */
const assetProvenance = new Map<string, AssetStorageMode>();
export function assetStorageModeOf(key: string): AssetStorageMode | null {
  return assetProvenance.get(key) ?? null;
}

async function prepareModelFile(file: File, options: ModelImportOptions): Promise<ArrayBuffer> {
  if (options.signal?.aborted) throw new DOMException("Chargement annulé.", "AbortError");
  const isStep = /\.(step|stp)$/i.test(file.name);
  if (file.size > (isStep ? STEP_BYTES_LIMIT : MODEL_BYTES_LIMIT))
    throw new Error(isStep ? STEP_SIZE_ERROR : "Choisissez un GLB autonome de moins de 30 Mo.");
  let data = await file.arrayBuffer();
  if (isStep) {
    const { convertStep } = await import("./machine-step-runner");
    data = await convertStep(data, options);
  }
  if (options.signal?.aborted) throw new DOMException("Chargement annulé.", "AbortError");
  options.onPhase?.("validate");
  validateGlb(data);
  return data;
}

export async function storeMachineFileInMemory(file: File, options: ModelImportOptions = {}): Promise<string> {
  const data = await prepareModelFile(file, options);
  const key = await keyFor(data);
  if (options.signal?.aborted) throw new DOMException("Chargement annulé.", "AbortError");
  memoryFiles.set(key, data);
  assetProvenance.set(key, "memory");
  return key;
}

/** Point d'entrée unique : le mode de stockage est explicite, jamais deviné. */
export async function storeMachineFileWithMode(
  file: File,
  mode: AssetStorageMode,
  options: ModelImportOptions = {},
): Promise<string> {
  return mode === "memory" ? storeMachineFileInMemory(file, options) : storeMachineFile(file, options);
}
export function clearMemoryMachineFiles() {
  memoryFiles.clear();
}
/** Only an explicit per-model opt-in permits client reads from device storage. */
const retainedKey = (key: string) => "standex.model-retained." + key;
export function isMachineFileRetained(key: string): boolean {
  try { return localStorage.getItem(retainedKey(key)) === "yes"; } catch { return false; }
}
export async function retainMachineFile(key: string, retain: boolean, mode: AssetStorageMode) {
  const data = retain ? await readFile(key, mode) : null;
  const db = await database();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("files", "readwrite");
      if (data) tx.objectStore("files").put(data, key);
      else tx.objectStore("files").delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    if (retain) localStorage.setItem(retainedKey(key), "yes");
    else localStorage.removeItem(retainedKey(key));
  } finally { db.close(); }
}
export async function restoreMachineBytes(key: string, data: ArrayBuffer) {
  validateGlb(data);
  if (await keyFor(data) !== key) throw new Error("Le modèle 3D ne correspond pas au montage enregistré.");
  memoryFiles.set(key, data);
  assetProvenance.set(key, "memory");
}
export async function machineFileBytes(key: string, mode: AssetStorageMode) {
  return readFile(key, mode);
}
/** Reuse only a matching, previously transferred attachment through the caller's
 * existing private download API. A filename alone is never sufficient. */
export async function restoreSharedMachineFile(
  key: string,
  files: readonly {transferred: boolean; storagePath: string | null; sha256: string | null}[],
  download: (path: string) => Promise<ArrayBuffer>,
) {
  const file = files.find(a => a.transferred && a.storagePath && a.sha256 && "sha256:" + a.sha256.toLowerCase() === key);
  if (!file?.storagePath) throw new Error("Le fichier 3D n'est plus en mémoire de cet onglet. Réimportez le même fichier 3D pour retrouver le montage.");
  await restoreMachineBytes(key, await download(file.storagePath));
}
export async function storeMachineFile(file: File, options: ModelImportOptions = {}): Promise<string> {
  const data = await prepareModelFile(file, options);
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", data)))
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
  const key = "sha256:" + hash;
  if (options.signal?.aborted) throw new DOMException("Chargement annulé.", "AbortError");
  const db = await database();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("files", "readwrite");
      tx.objectStore("files").put(data, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
  assetProvenance.set(key, "local-device");
  return key;
}
export function validateGlb(data: ArrayBuffer) {
  if (data.byteLength < 20 || data.byteLength > MODEL_BYTES_LIMIT)
    throw new Error("Choisissez un GLB autonome de moins de 30 Mo.");
  const view = new DataView(data);
  if (
    view.getUint32(0, true) !== 0x46546c67 ||
    view.getUint32(4, true) !== 2 ||
    view.getUint32(8, true) !== data.byteLength
  )
    throw new Error("Ce fichier n'est pas un GLB version 2 valide.");
  const len = view.getUint32(12, true);
  if (view.getUint32(16, true) !== 0x4e4f534a || 20 + len > data.byteLength)
    throw new Error("En-tête GLB illisible.");
  // Le message natif de JSON.parse cite un extrait du fichier : on le remplace par
  // un message fixe pour qu'aucun contenu de la pièce du client ne circule.
  let json: {
    buffers?: { uri?: string }[];
    images?: { uri?: string }[];
    extensionsRequired?: string[];
  };
  try {
    json = JSON.parse(new TextDecoder().decode(data.slice(20, 20 + len)));
  } catch {
    throw new Error("La description interne de ce GLB est illisible. Réexportez le fichier.");
  }
  for (const item of [...(json.buffers ?? []), ...(json.images ?? [])])
    if (item.uri && !String(item.uri).startsWith("data:"))
      throw new Error(
        "Le GLB doit contenir ses ressources : les liens externes ne sont pas chargés.",
      );
  if (
    json.extensionsRequired?.some((s: string) =>
      ["KHR_draco_mesh_compression", "EXT_meshopt_compression", "KHR_texture_basisu"].includes(s),
    )
  )
    throw new Error("Exportez un GLB sans compression Draco, Meshopt ou KTX2.");
}
async function readFile(key: string, mode: AssetStorageMode): Promise<ArrayBuffer> {
  const builtin = BUILTIN_FILES[key];
  if (builtin) {
    const r = await fetch(builtin);
    if (!r.ok) throw new Error("Exemple 3D indisponible.");
    return r.arrayBuffer();
  }
  const inMemory = memoryFiles.get(key);
  if (inMemory) return inMemory;
  // Memory mode reads the device only after the user retained this exact model.
  if (!isMachineFileRetained(key) && (mode === "memory" || assetProvenance.get(key) === "memory"))
    throw new Error(
      "Le fichier 3D n'est plus en mémoire de cet onglet. Réimportez le même fichier 3D pour retrouver le montage.",
    );
  const db = await database();

  try {
    const data = await new Promise<ArrayBuffer>((resolve, reject) => {
      const r = db.transaction("files").objectStore("files").get(key);
      r.onsuccess = () =>
        r.result
          ? resolve(r.result)
          : reject(
              new Error(
                "Le fichier 3D n'est pas présent dans ce navigateur. Réimportez le même fichier 3D pour retrouver le montage.",
              ),
            );
      r.onerror = () => reject(r.error);
    });
    await restoreMachineBytes(key, data);
    assetProvenance.set(key, "local-device");
    return data;
  } finally {
    db.close();
  }
}
export async function loadMachineAsset(
  key: string,
  unitScale: number,
  mode: AssetStorageMode = "local-device",
  signal?: AbortSignal,
): Promise<MachineAsset> {
  const data = await readFile(key, mode);
  if (signal?.aborted) throw new DOMException("Chargement annulé.", "AbortError");
  return parseMachineAsset(data, unitScale, signal);
}

/** Lecture complète d'un GLB autonome. La hiérarchie du fichier est CONSERVÉE
 *  (transformations locales) pour évaluer ses animations ; la géométrie
 *  affichée est figée une seule fois dans la pose statique du fichier. */
export async function parseMachineAsset(
  data: ArrayBuffer,
  unitScale: number,
  signal?: AbortSignal,
): Promise<MachineAsset> {
  validateGlb(data);
  const manager = new LoadingManager();
  manager.setURLModifier((url) => {
    if (url.startsWith("blob:") || url.startsWith("data:")) return url;
    throw new Error("Ressource externe non chargée.");
  });
  const gltf = await new GLTFLoader(manager).parseAsync(data, "");
  const root = gltf.scene;
  root.scale.multiplyScalar(unitScale);
  root.updateMatrixWorld(true);
  const parts: MachinePart[] = [],
    nodes: MachineNode[] = [];
  const pathOf = new Map<Object3D, string>(),
    objectOf = new Map<string, Object3D>();
  // Nom d'origine du nœud glTF (le chargeur rend les doublons uniques).
  const json = gltf.parser.json as { nodes?: { name?: string }[] };
  const originalName = (o: Object3D) => {
    const n = gltf.parser.associations.get(o)?.nodes;
    return (n !== undefined ? json.nodes?.[n]?.name : undefined) || o.name;
  };
  let vertices = 0;
  const meshesIn = (o: Object3D) => {
    let n = 0;
    o.traverse((c) => {
      if (c instanceof Mesh) n++;
    });
    return n;
  };
  const collect = (o: Object3D, path: string) => {
    pathOf.set(o, path);
    objectOf.set(path, o);
    const meshCount = meshesIn(o);
    if (meshCount > 0)
      nodes.push({ path, name: originalName(o) || "#" + path, depth: path.split("/").length - 1, meshCount });
    if (o instanceof Mesh) {
      vertices += o.geometry.getAttribute("position")?.count ?? 0;
      const geometry = o.geometry.clone().applyMatrix4(o.matrixWorld);
      parts.push({
        path,
        name: originalName(o) || "#" + path,
        geometry,
        material: Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone(),
      });
    }
    o.children.forEach((child, i) => collect(child, path + "/" + i));
  };
  root.children.forEach((o, i) => collect(o, String(i)));
  const view = new Group();
  parts.forEach((p) => view.add(new Mesh(p.geometry, p.material)));
  const bounds = new Box3().setFromObject(view),
    size = bounds.getSize(new Vector3()).toArray() as Vec3;
  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    for (const p of parts) {
      p.geometry.dispose();
      for (const m of Array.isArray(p.material) ? p.material : [p.material]) m.dispose();
    }
    root.traverse((o) => {
      if (o instanceof Mesh) {
        o.geometry.dispose();
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
          for (const value of Object.values(m)) {
            if (value && typeof value === "object" && "isTexture" in value) {
              const t = value as unknown as { dispose: () => void; image?: { close?: () => void } };
              t.dispose();
              t.image?.close?.();
            }
          }
          m.dispose();
        }
      }
    });
    view.clear();
    pathOf.clear();
    objectOf.clear();
  };
  if (signal?.aborted) {
    dispose();
    throw new DOMException("Chargement annulé.", "AbortError");
  }
  const finiteSize = size.every((n) => Number.isFinite(n));
  const scaleOnly =
    !!parts.length &&
    vertices <= 1500000 &&
    finiteSize &&
    (Math.max(...size) > 20000 || Math.max(...size) < 0.1);
  if (
    !parts.length ||
    vertices > 1500000 ||
    !finiteSize ||
    Math.max(...size) > 20000 ||
    Math.max(...size) < 0.1
  ) {
    dispose();
    // Seul un refus d'ÉCHELLE peut être réessayé avec d'autres unités ; les
    // limites restent identiques et aucune unité n'est devinée.
    if (scaleOnly)
      throw Object.assign(
        new Error(
          "Géométrie hors échelle avec les unités choisies : choisissez les unités du fichier puis réessayez. Limite : 20 m.",
        ),
        { code: "scale" as const, sizeMm: size },
      );
    throw new Error(
      "Géométrie vide, trop détaillée ou hors échelle. Vérifiez les unités et limitez le modèle à 1,5 million de sommets / 20 m.",
    );
  }
  const animation = analyzeAnimations(
    root,
    gltf.animations,
    pathOf,
    objectOf,
    parts.map((p) => p.path),
  );
  return {
    parts,
    nodes,
    size,
    center: bounds.getCenter(new Vector3()).toArray() as Vec3,
    min: bounds.min.toArray() as Vec3,
    animationCount: gltf.animations.length,
    animation,
    dispose,
  };
}

/** Octets d'une ressource 3D présente EN MÉMOIRE de cet onglet, sans repli sur l'appareil. */
export function memoryAssetBytes(key: string): ArrayBuffer | null {
  return memoryFiles.get(key) ?? null;
}

/** Shared model bytes are always the validated internal GLB, including STEP imports. */
export function machineTransferFileName(sourceName: string): string {
  return /\.(step|stp)$/i.test(sourceName) ? sourceName.replace(/\.(step|stp)$/i, "-converted.glb") : sourceName;
}
