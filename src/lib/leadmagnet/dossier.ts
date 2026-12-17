import { illustratedForm } from "../standex/contact-forms";
import { isPcbSensor } from "./product-presentation";
/** Lead Magnet — dossier vivant partagé entre conversation, atelier 3D et revue.
 * Logique métier pure : aucun accès réseau, aucun stockage, aucune UI ici.
 */
import { isLocale, type Locale, t } from "@/lib/i18n/core";
import type { WorkshopConfig } from "@/lib/standex/magnetic-workshop";
import { currentClientTrace, recordClientTrace, type ClientPedagogicalResult } from '../standex/client-pedagogical';
import { EMPTY_CABLING, type CablingConfig } from "./cabling";
import { DEFAULT_TERMINATION, type Termination } from "./connectors";
import { freezeContextKey } from "../standex/design-freeze";
import { mountingFromWorkshop, withComputed } from "../standex/mounting";
import { estimateCableLength } from "./cabling";

export type RequirementState = "confirmed" | "hypothesis" | "unknown";
export type RequirementSource = "user" | "import" | "assistant" | "rnd";

export interface Requirement {
  key: string;
  label: string;
  value: string;
  unit: string | null;
  state: RequirementState;
  source: RequirementSource;
  note?: string;
}

/** Précision RÉTROCOMPATIBLE d'une fixation vissée (champ facultatif : les
 *  dossiers existants sans `style` gardent les trois formes vissables, et le
 *  contrôle SQL `mounting_ok` accepte déjà `kind = screw` quel que soit le reste).
 *  - threaded_body : corps fileté, le capteur se visse dans un trou taraudé (MK11) ;
 *  - screw_fixed   : boîtier à collerette ou bloc fixé par vis. */
export type ScrewStyle = "threaded_body" | "screw_fixed";
export const SCREW_STYLE_SHAPES: Readonly<Record<ScrewStyle, readonly ("threaded" | "flange" | "block")[]>> = {
  threaded_body: ["threaded"],
  screw_fixed: ["flange", "block"],
};

/** Choix mécaniques explicites : jamais déduits d'une application. */
export type MountingChoice =
  | { kind: "pcb_smd" }
  | { kind: "pcb_through_hole" }
  /** `threadMm` : diamètre NOMINAL du filetage extérieur (M5 = 5), jamais le
   *  diamètre de perçage avant taraudage. Absent = taille à vérifier. */
  | { kind: "screw"; style?: ScrewStyle | undefined; threadMm?: number | undefined }
  | { kind: "press_fit"; holeDiameterMm: number }
  | { kind: "other"; description: string }
  | { kind: "undecided" };

export interface EnvelopeMm {
  lengthMm: number | null;
  widthMm: number | null;
  heightMm: number | null;
}

export type AnnualVolume = { kind: "known"; sensorsPerYear: number } | { kind: "unknown" };

export interface BusinessMeta {
  projectPhase: "exploration" | "design" | "prototype" | "industrialisation" | "unknown";
  seriesStartDate: string | null;
  samplesNeededBy: string | null;
  annualVolume: AnnualVolume;
  seriesDurationYears: number | null;
  contactName: string | null;
  contactEmail: string | null;
  contactCompany: string | null;
  industry?: import("./industries").Industry | null | undefined;
  industryConfirmed?: boolean | undefined;
  industrySource?: "user" | "ai" | undefined;
  contactPhone?: string | null;
  siteCity?: string | null;
  siteCityId?: string | null | undefined;
  siteRegionCode?: string | null | undefined;
  siteRegionName?: string | null | undefined;
  siteCountry?: string | null;
  /** Explicitly deferred fields; an empty input is not an answered question. */
  undefinedFields?: string[];
}

export interface Attachment {
  id: string;
  fileName: string;
  bytes: number;
  /** Une pièce jointe locale n'est transmise que lorsque le transfert a réussi. */
  transferred: boolean;
  storagePath: string | null;
  /** Empreinte SHA-256 des octets réellement relus puis déposés. */
  sha256: string | null;
  /** Type déclaré au préflight, contrôlé par le serveur. */
  mimeType?: string | null;
}


export type StorageMode = "memory" | "local-device";

export interface DesignDossier {
  magneticEnvironment?: import("./magnetic-environment").MagneticEnvironment | null;
  /** Level study raw choices; no product qualification or submission authority. */
  levelStudy?: import("../level/dossier").LevelStudy | null;
  /** Local technical study travels inside the existing revision DTO. No signature authority. */
  studioV2?: import("../standex/studio-dossier").StudioStudy | null;
  /** Montage guidé versionné (contrat explicite). Absent des dossiers antérieurs :
   * son absence n'est jamais une erreur et ne change rien à leur reprise. */
  guidedMounting?: import("../standex/mounting/contract").GuidedMounting | null;
  designFreeze?: import("../standex/design-freeze").DesignFreeze | null;
  id: string;
  createdAt: string;
  updatedAt: string;
  revision: number;
  storage: StorageMode;
  title: string;
  titleSource?: "user" | "ai" | undefined;
  /** Langue dans laquelle le projet a réellement démarré.
   * Elle est capturée au démarrage effectif du projet, jamais au montage caché
   * de l'espace, et n'est plus modifiée si l'utilisateur change la langue de
   * l'interface ensuite. Les textes saisis restent dans leur langue d'origine.
   */
  sourceLocale: Locale;
  requirements: Requirement[];
  mounting: MountingChoice;
  envelope: EnvelopeMm;
  workshop: WorkshopConfig | null;
  /** Local, conservative estimation trace; never product qualification or server authority. */
  clientPedagogical?: ClientPedagogicalResult | null;
  /** Provenance explicite du montage 3D : jamais déduite de la présence d'un montage. */
  workshopSource: "none" | "example" | "user_asset";
  /** Ressource 3D réellement rattachée (clé locale + provenance), sans fichier fantôme. */
  workshopAsset: { assetKey: string; fileName: string; storage: StorageMode } | null;
  /** Gamme suivie (ce n'est PAS une référence commandable). */
  selectedSensorId: string | null;
  /** Décisions explicitement confiées à Standex (« à définir avec Standex »).
   * C'est une décision PRISE dans le parcours, jamais une valeur technique
   * connue ni une validation R&D. Absent des dossiers antérieurs : son absence
   * n'est pas une erreur et ne bloque aucune reprise. */
  delegatedDecisions?: readonly string[];
  /** Couples réellement testés dans l'atelier, avec le verdict produit par le
   * moteur guidé. Champ ADDITIF : absent des dossiers antérieurs, son absence
   * n'est pas une erreur et ne bloque aucune reprise. */
  testedPairs?: readonly import("./tested-pairs").TestedPair[];
  /** Le capteur affiché dans l'atelier ne suit la gamme choisie qu'après confirmation. */
  workshopSensorId: string | null;
  sensorSyncConfirmed: boolean;
  cabling: CablingConfig;
  termination: Termination;
  freeConstraints: string;
  openQuestions: string[];
  attachments: Attachment[];
  business: BusinessMeta;
  /** Notes Standex internes : jamais exportées vers le client. */
  internalNotes: { id: string; author: string; createdAt: string; body: string }[];
}

/** `envelope` reste dans le dossier : il porte les dimensions disponibles, qui
 *  ne sont plus demandées deux fois (saisie structurée sous Montage), et il
 *  conserve les réponses déjà écrites dans les projets existants. */
export const REQUIREMENT_ORDER = [
  "detection_goal",
  "target_object",
  "states_motion",
  "mounting",
  "envelope",
  "electrical",
  "environment",
] as const;

export const REQUIREMENT_LABELS: Record<string, string> = {
  detection_goal: "Application",
  target_object: "Élément à détecter",
  states_motion: "Mouvement et détection",
  mounting: "Montage : position et fixation",
  envelope: "Dimensions disponibles",
  electrical: "Électrique",
  environment: "Environnement",
};

let counter = 0;
const newId = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}_${(counter++).toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 8)}`;

export function createDossier(
  now = new Date().toISOString(),
  sourceLocale: Locale = "fr",
): DesignDossier {
  return {
    id: newId("dossier"),
    createdAt: now,
    updatedAt: now,
    revision: 1,
    storage: "memory",
    // Le titre par défaut est rédigé dans la langue de départ du projet.
    title: t("Nouveau projet", isLocale(sourceLocale) ? sourceLocale : "fr"),
    sourceLocale: isLocale(sourceLocale) ? sourceLocale : "fr",
    requirements: REQUIREMENT_ORDER.map((key) => ({
      key,
      label: REQUIREMENT_LABELS[key]!,
      value: "",
      unit: null,
      state: "unknown" as const,
      source: "user" as const,
    })),
    mounting: { kind: "undecided" },
    envelope: { lengthMm: null, widthMm: null, heightMm: null },
    workshop: null,
    workshopSource: "none",
    workshopAsset: null,
    selectedSensorId: null,
    workshopSensorId: null,
    sensorSyncConfirmed: false,
    cabling: EMPTY_CABLING,
    termination: DEFAULT_TERMINATION,
    freeConstraints: "",
    openQuestions: [],
    attachments: [],
    business: {
      // Aucune phase par défaut : « exploration » doit être un choix explicite.
      projectPhase: "unknown",
      seriesStartDate: null,
      samplesNeededBy: null,
      annualVolume: { kind: "unknown" },
      seriesDurationYears: null,
      contactName: null,
      contactEmail: null,
      contactCompany: null,
      contactPhone: null,
      siteCity: null,
      siteCountry: null,
      undefinedFields: [],
    },
    internalNotes: [],
  };
}

export function requirement(d: DesignDossier, key: string): Requirement | null {
  return d.requirements.find((r) => r.key === key) ?? null;
}

/** Toute extraction automatique reste une hypothèse à confirmer. */
export function proposeRequirement(
  d: DesignDossier,
  key: string,
  patch: { value: string; unit?: string | null; source: RequirementSource; note?: string },
): DesignDossier {
  const state: RequirementState =
    patch.source === "user" ? (patch.value.trim() ? "confirmed" : "unknown") : "hypothesis";
  return setRequirement(d, key, { ...patch, state });
}

export function setRequirement(
  d: DesignDossier,
  key: string,
  patch: Partial<Requirement> & { value: string; source: RequirementSource },
): DesignDossier {
  const existing = requirement(d, key);
  const next: Requirement = {
    key,
    label: patch.label ?? existing?.label ?? REQUIREMENT_LABELS[key] ?? key,
    value: patch.value,
    unit: patch.unit ?? existing?.unit ?? null,
    state: patch.state ?? "hypothesis",
    source: patch.source,
    ...(patch.note !== undefined ? { note: patch.note } : {}),
  };
  if (!patch.value.trim()) next.state = "unknown";
  const requirements = existing
    ? d.requirements.map((r) => (r.key === key ? next : r))
    : [...d.requirements, next];
  return { ...d, requirements, updatedAt: new Date().toISOString() };
}

/** Confirmation explicite par l'utilisateur : seule voie vers `confirmed`. */
export function confirmRequirement(d: DesignDossier, key: string): DesignDossier {
  const existing = requirement(d, key);
  if (!existing || !existing.value.trim()) return d;
  return {
    ...d,
    requirements: d.requirements.map((r) =>
      r.key === key ? { ...r, state: "confirmed", source: "user" } : r,
    ),
    updatedAt: new Date().toISOString(),
  };
}

export function confirmedRequirements(d: DesignDossier): Requirement[] {
  return d.requirements.filter((r) => r.state === "confirmed");
}
export function assumptions(d: DesignDossier): Requirement[] {
  return d.requirements.filter((r) => r.state === "hypothesis");
}
export function unknowns(d: DesignDossier): Requirement[] {
  return d.requirements.filter((r) => r.state === "unknown");
}

/** Un changement technique crée une révision (et périme revues/offres/échantillons). */
export function bumpRevision(d: DesignDossier): DesignDossier {
  return { ...d, revision: d.revision + 1, updatedAt: new Date().toISOString() };
}

export function parseAnnualVolume(raw: string): AnnualVolume | { error: string } {
  const value = raw.trim().toLowerCase();
  if (!value || value === "inconnu" || value === "unknown") return { kind: "unknown" };
  if (!/^\d+$/.test(value)) return { error: "Saisissez un nombre entier de capteurs par an." };
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < 0) return { error: "Volume annuel invalide." };
  return { kind: "known", sensorsPerYear: n };
}

/** DTO client : les notes internes Standex ne sortent jamais d'ici. */
export type ClientDossierDto = Omit<DesignDossier, "internalNotes">;
/** Montage guidé RECALCULÉ à partir de l'état courant du dossier.
 * Un contrat importé n'est jamais recopié tel quel : le verdict, la couverture
 * et les limites sont recalculés ici, et le câble relevé du dossier (trajet réel
 * et longueur, inconnue si la géométrie est incomplète) y est joint. */
export function currentMounting(d: DesignDossier) {
  if (!d.workshop) return null;
  const base = mountingFromWorkshop(d.workshop);
  const c = d.cabling;
  const points = [
    ...(c.sensorEndpoint ? [c.sensorEndpoint] : []),
    ...c.waypoints,
    ...(c.connectionEndpoint ? [c.connectionEndpoint] : []),
  ];
  // Longueur choisie par l'utilisateur dans l'atelier : elle prime sur toute
  // estimation, et elle est reportée même sans polyligne relevée. Sans choix ni
  // tracé, la longueur reste inconnue : jamais une valeur supposée.
  const chosen = d.workshop.cableLengthMm;
  const cable = points.length
    ? {
        points: points.map((p) => [...p] as [number, number, number]),
        lengthMm: chosen ?? estimateCableLength(c).requiredMm,
      }
    : chosen !== null
      ? { points: [] as [number, number, number][], lengthMm: chosen }
      : null;
  const result=withComputed({ ...base, cable });
  // No binary result is exported as current when the product estimate is unavailable.
  return currentClientTrace(d) || illustratedForm(d.workshop) !== "A" ? { ...result, computed: null } : result;
}

export function toClientDto(d: DesignDossier): ClientDossierDto {
  if (d.levelStudy?.customRequest) d = {...d,selectedSensorId:null,mounting:{kind:"undecided"}};
  const current = isPcbSensor(d.selectedSensorId) ? { ...d, cabling: EMPTY_CABLING, termination: DEFAULT_TERMINATION, workshop: d.workshop ? { ...d.workshop, cableLengthMm: null } : null } : d;
  const trace=currentClientTrace(current);
  const safe=trace&&current.workshop?recordClientTrace(current,current.workshop):{...current,clientPedagogical:null};
  const clone = { ...safe, guidedMounting: currentMounting(safe) };
  if (clone.designFreeze && clone.designFreeze.contextKey !== freezeContextKey(clone.workshop, clone.studioV2)) clone.designFreeze = null;
  if (clone.magneticEnvironment && !clone.magneticEnvironment.present) clone.magneticEnvironment = { present: false, sources: [] };
  delete (clone as Partial<DesignDossier>).internalNotes;
  return clone as ClientDossierDto;
}

/** Écriture décimale EXACTE d'un nombre, sans notation exponentielle.
 *
 * PostgreSQL développe `1e-7` en `0.0000001` quand il rend un `jsonb` en texte,
 * alors que JavaScript écrit `1e-7`. Le hash calculé ici et celui recalculé par
 * le serveur divergeaient donc dès qu'une coordonnée très petite (résidu normal
 * d'une rotation 3D) ou très grande apparaissait, et la soumission d'un vrai
 * montage d'atelier était refusée. On développe ici la même écriture que
 * PostgreSQL : aucun arrondi, aucun chiffre ajouté ou retiré, seule la notation
 * change. Le serveur reste l'autorité et le contrôle du hash reste actif.
 */
function plainNumber(n: number): string {
  if (!Number.isFinite(n)) return "null";
  const s = String(n);
  const m = /^(-?)(\d+)(?:\.(\d+))?e([+-]\d+)$/i.exec(s);
  if (!m) return s;
  const [, sign, intPart, fracPart = "", expPart] = m;
  const digits = (intPart as string) + fracPart;
  const point = (intPart as string).length + Number(expPart);
  if (point <= 0) return `${sign}0.${"0".repeat(-point)}${digits}`;
  if (point >= digits.length) return `${sign}${digits}${"0".repeat(point - digits.length)}`;
  return `${sign}${digits.slice(0, point)}.${digits.slice(point)}`;
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (typeof value === "number") return plainNumber(value);
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : 1));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`).join(",")}}`;
  }
  return JSON.stringify(value ?? null);
}


export async function dossierHash(dto: ClientDossierDto): Promise<string> {
  const payload = stableStringify({ ...dto, updatedAt: undefined });
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export { stableStringify, newId };
