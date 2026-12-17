/** Couples capteur + aimant proposés après les six questions.
 *
 * L'unité de base du produit est le COUPLE, jamais un capteur seul : l'aimant
 * par défaut vient de `default-pairs.ts` (source unique) et la distance affichée
 * vient EXCLUSIVEMENT du registre publié pour ce couple exact.
 *
 * Règles tenues ici :
 * - aucune distance n'est déduite, empruntée à une autre famille ou arrondie :
 *   sans ligne publiée pour le couple, `maxPullInMm` vaut `null` et l'écran dit
 *   que les distances restent à mesurer avec Standex ;
 * - le schéma pédagogique sur mesure n'est jamais proposé comme couple ;
 * - l'ordre est décidé ici, pas dans le rendu : d'abord les couples documentés,
 *   puis les autres, chaque groupe gardant l'ordre reçu du moteur de suggestion.
 */
import { publishedRowsForCouple } from "@/lib/standex/magnetics/registries";
import { CUSTOM_SENSOR_ID, isSelectableSensor, sensorById, sizeLabel } from "@/lib/standex/sensor-catalog";
import type { SensorModel, SensorShape } from "@/lib/standex/sensor-catalog";
import { defaultMagnetFor } from "@/lib/standex/default-pairs";
import { fixingGroup } from "@/lib/standex/catalog-filters";
import { defaultGuideSelection, guideMagnetMaterial } from "@/lib/standex/activation-guide";
import { BARE_MAGNETS } from "@/lib/standex/magnet-catalog";
import { SENSOR_SPECIFICATIONS } from "@/lib/standex/sensor-specifications";
import { threadOf } from "@/lib/leadmagnet/candidates";

export interface PairCard {
  sensorId: string;
  sensorName: string;
  magnetId: string;
  /** « MK04 + M04 » : références portées telles quelles, jamais traduites. */
  couple: string;
  /** Mode de fixation, à traduire au rendu. */
  fixingLabel: string;
  /** Famille de format, à traduire au rendu. */
  familyLabel: string;
  /** Encombrement documenté, déjà formaté en millimètres. */
  size: string;
  /** Distance de fermeture maximale PUBLIÉE pour ce couple, toutes classes de
   * sensibilité et approches confondues. `null` = aucune ligne publiée. */
  maxPullInMm: number | null;
  /** Plage RÉELLEMENT publiée pour la variante et l'approche par défaut de ce
   *  couple. Ce sont les colonnes « up » et « to » du guide, jamais des seuils
   *  de fermeture ou de réouverture. `null` = rien de publié. */
  guideReference: string | null;
  guideApproach: string | null;
  guideUpMm: number | null;
  guideToMm: number | null;
  hasGuideRange?: boolean;
  /** Matériau lisible de l'aimant proposé (« Ferrite », « AlNiCo »), quand le
   * guide le publie. Le code de référence reste affiché à part. */
  materialLabel: string | null;
  /** Matériau du BOÎTIER CAPTEUR lu sur la fiche (jamais celui de l'aimant). */
  sensorMaterialLabel: string | null;
  /** Taille de filetage métrique (« M8 ») pour un corps fileté, sinon `null`. */
  threadLabel: string | null;
}

const FIXING_LABEL: Readonly<Record<string, string>> = {
  screw: "Collerette ou boîtier fixé par vis",
  threaded: "Corps fileté : se visse dans un trou taraudé ou se fixe par écrous",
  pressfit: "Corps à emmancher dans un trou",
  pcb: "Montage sur carte",
  unknown: "Boîtier documenté",
};

const FAMILY_LABEL: Readonly<Record<SensorShape, string>> = {
  cylinder: "Format cylindrique",
  flange: "Format à collerette",
  threaded: "Format fileté",
  block: "Format parallélépipédique",
  pressfit: "Format à emmancher",
  smd: "Montage sur carte",
  glass: "Ampoule en verre",
  custom_pcb: "Sur mesure",
};

/** Distance de fermeture maximale réellement publiée pour ce couple. */
export function maxPublishedPullIn(sensorId: string, magnetId: string): number | null {
  const values = publishedRowsForCouple(sensorId, magnetId)
    .map((r) => r.pullInMm)
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  return values.length ? Math.max(...values) : null;
}

/** Matériau publié d'une référence d'aimant, ou `null` s'il n'est pas documenté. */
export function materialLabelFor(magnetId: string): string | null {
  const fromGuide = guideMagnetMaterial(magnetId);
  if (fromGuide) return fromGuide;
  const material = BARE_MAGNETS.find((m) => m.id === magnetId)?.material;
  return material && material !== "unknown" ? material : null;
}

export function pairCardFor(sensor: SensorModel): PairCard {
  const magnetId = defaultMagnetFor(sensor.id);
  // Même politique de résolution que l'atelier : la carte annonce la variante et
  // l'approche qui seront RÉELLEMENT ouvertes, jamais une autre ligne.
  const selection = defaultGuideSelection(sensor.id, magnetId);
  return {
    sensorId: sensor.id,
    sensorName: sensor.name,
    magnetId,
    couple: `${sensor.id === CUSTOM_SENSOR_ID ? sensor.name : sensor.id} + ${magnetId}`,
    fixingLabel: FIXING_LABEL[fixingGroup(sensor)] ?? FIXING_LABEL["unknown"]!,
    familyLabel: FAMILY_LABEL[sensor.shape],
    size: sizeLabel(sensor),
    maxPullInMm: maxPublishedPullIn(sensor.id, magnetId),
    guideReference: selection?.reference ?? null,
    guideApproach: selection?.approachId ?? null,
    guideUpMm: selection?.range.upMm ?? null,
    guideToMm: selection?.range.toMm ?? null,
    hasGuideRange: selection !== null,
    // Matériau LU sur la référence : le guide d'abord, sinon la fiche catalogue.
    // « unknown » n'est jamais affiché comme un matériau.
    materialLabel: materialLabelFor(magnetId),
    sensorMaterialLabel: SENSOR_SPECIFICATIONS[sensor.id]?.material ?? null,
    threadLabel: sensor.shape === "threaded" && threadOf(sensor.id) !== null ? `M${threadOf(sensor.id)}` : null,
  };
}


/**
 * Couples proposés, dans l'ordre de lecture. `preferredSensorId` (capteur déjà
 * choisi dans un dossier repris) passe en première carte sans rien inventer.
 */
export function pairCards(
  sensorIds: readonly string[],
  options: { limit?: number; preferredSensorId?: string | null; keepOrder?: boolean; groupFamilies?: boolean } = {},
): PairCard[] {
  const limit = options.limit ?? 3;
  const cards = [...new Set(sensorIds)]
    .filter((id) => id !== CUSTOM_SENSOR_ID && id !== "GENERIC" && isSelectableSensor(id))
    .map((id) => pairCardFor(sensorById(id)));
  const documented = cards.filter((c) => c.maxPullInMm !== null);
  const rest = cards.filter((c) => c.maxPullInMm === null);
  // `keepOrder` : l'ordre vient déjà du classement traçable (suggestion-ranking).
  const ordered = options.keepOrder ? cards : [...documented, ...rest];
  const preferred = options.preferredSensorId
    ? ordered.find((c) => c.sensorId === options.preferredSensorId)
    : undefined;
  const final = preferred
    ? [preferred, ...ordered.filter((c) => c !== preferred)]
    : ordered;
  const grouped=options.groupFamilies?final.filter((c,i,all)=>{const family=sensorById(c.sensorId).productFamily;return !family||all.findIndex(v=>sensorById(v.sensorId).productFamily===family)===i;}):final;
  return grouped.slice(0, limit);
}
