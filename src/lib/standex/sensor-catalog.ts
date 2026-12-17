/** Dimensions read from the supplied Standex drawings. All lengths are millimetres.
 * This is a visual catalogue, not a recommendation or a calibrated switching model.
 * Internal contacts, cable lengths, fillets and thread profiles are illustrative.
 */
export type SensorShape =
  "cylinder" | "threaded" | "flange" | "block" | "smd" | "pressfit" | "glass" | "custom_pcb";
export type SensorCategory =
  "Cylindrique" | "À visser" | "À encastrer" | "CMS" | "THT" | "Pédagogique" | "Sur mesure";
export interface SensorModel {
  id: string;
  name: string;
  category: SensorCategory;
  shape: SensorShape;
  /** Outside body envelope [length X, height Y, width Z], excluding cables/nuts/leads. */
  body: readonly [number, number, number];
  color: string;
  sourceFile: string | null;
  sourcePage: number;
  description: string;
  /** Legacy reference-distance eligibility only. Product options live in contact-forms.ts. */
  contact: "A" | "unsupported";
  cableSide?: -1 | 1;
  /** Section transversale documentée : `one_flat` = cylindre à un méplat
   * (body[1] = diamètre, body[2] = cote sur méplat). Profil illustratif. */
  section?: "one_flat";
  /** Sortie : `wires` = fils isolés séparés, sans gaine commune. */
  leads?: "wires";
  /** Visual insulation colour, scoped to the documented product only. */
  wireColor?: string;
  wireColors?: readonly [string, string];
  jacketColor?: string;
  drawingFile?: string;
  /** Supplied MK07-1A66B-500W drawing, millimetres; rear shoulder split is illustrative. */
  insertionMount?: { noseDiameter:number; insertionLength:number; threadLength:number; threadDiameter:number; pitch:number; nutThickness:number; nutWidth:number; rearHexWidth:number; shoulderLength:number };
  reedOffsetZ?: number;
  reedOffsetX?: number;
  /** Legacy MK01 preview hint. Query sensorForms for documented contacts. */
  contactForm?: "C";
  productFamily?: "MK06" | "MK15" | "MK24";
  sizeVariant?: number;
  pinPitch?: number;
  pinLength?: number;
  pinDiameter?: number;
  terminalSpan?: number;
  collarDiameter?: number;
  nutWidth?: number;
  /** Raised electronics portion, mounting plate thickness and holes [x,z,length,width]. */
  raisedDepth?: number;
  baseThickness?: number;
  holes?: readonly (readonly [number, number, number, number])[];
  /** Bare glass reed envelope [length X, diameter Y, diameter Z], for board-level schematics. */
  reed?: readonly [number, number, number];
  pcbThickness?: number;
  note?: string;
  /** Vrai pour un aimant en boîtier : la scène ajoute un repère « Aimant »
   * distinct, qui reste identifiable même si le nom est masqué. */
  magnet?: boolean;
  /** Nom porté par la fiche source quand la référence demandée diffère. */
  documentedAs?: string;

}
/** Un aimant reste un composant mécanique passif, même lorsque son enveloppe
 * réutilise celle d'un capteur. Cette règle unique pilote les rendus 2D/3D. */
export function electricalDetailsAllowed(model: SensorModel): boolean {
  return model.magnet !== true;
}
const cylindrical = (id: string, length: number, height: number, width = height): SensorModel => ({
  id,
  name: id.replace("_", "/"),
  category: "Cylindrique",
  shape: "cylinder",
  body: [length, height, width],
  color: "#333d45",
  sourceFile: id + ".pdf",
  sourcePage: 1,
  description: "Boîtier cylindrique avec sortie câble",
  contact: "A",
});
const flanged = (
  id: string,
  l: number,
  w: number,
  h: number,
  raisedDepth: number,
  baseThickness: number,
  holes: SensorModel["holes"],
  extra: Partial<SensorModel> = {},
): SensorModel => ({
  id,
  name: id,
  category: "À visser",
  shape: "flange",
  body: [l, h, w],
  color: "#576b80",
  sourceFile: id + ".pdf",
  sourcePage: 1,
  description: "Boîtier à fixation par vis",
  contact: "A",
  raisedDepth,
  baseThickness,
  ...(holes ? { holes } : {}),
  ...extra,
});
const threaded = (
  id: string,
  name: string,
  l: number,
  d: number,
  nutWidth: number,
  color: string,
  file: string,
): SensorModel => ({
  id,
  name,
  category: "À visser",
  shape: "threaded",
  body: [l, d, d],
  nutWidth,
  color,
  sourceFile: file,
  sourcePage: 1,
  description: "Corps fileté avec écrous de montage",
  contact: "A",
  note: "Le diamètre indiqué est celui du corps. Les écrous sont représentés séparément ; profil des filets simplifié.",
});
const pressfit = (id: string, l: number, d: number): SensorModel => ({
  id,
  name: id + " · sans adaptateur",
  category: "À encastrer",
  shape: "pressfit",
  body: [l, d, d],
  collarDiameter: 10.7,
  color: "#647180",
  sourceFile: id + ".pdf",
  sourcePage: 2,
  description: "Boîtier à collerette pour montage encastré",
  contact: "A",
  note: "Diamètre de la collerette : 10,7 mm. Version sans adaptateur.",
});
/** Schéma pédagogique sur mesure : cotes d'illustration, aucune référence commandable. */
export const CUSTOM_SENSOR_ID = "CUSTOM";
const CUSTOM_REED_LENGTH = 20;
const CUSTOM_REED_DIAMETER = 4;
const CUSTOM_PCB_THICKNESS = 1.6;
const surfaceMounted = (
  id: string,
  l: number,
  h: number,
  w: number,
  terminalSpan: number,
): SensorModel => ({
  id,
  name: id,
  category: "CMS",
  shape: "smd",
  body: [l, h, w],
  terminalSpan,
  color: "#333c44",
  sourceFile: id + ".pdf",
  sourcePage: 1,
  description: "Reed surmoulé pour circuit imprimé",
  contact: "A",
  note: "Enveloppe de la variante dessinée dans la fiche source ; connexions représentées de manière simplifiée. Vérifier la variante avant conception du circuit.",
});
/** Includes discontinued sizes for exact lookup when reopening a saved project. */
export const SENSOR_MODELS: readonly SensorModel[] = [
  { ...surfaceMounted("MK01", 18, 3.4, 3.7, 18.8), contact: "unsupported", contactForm: "C" },
  { ...surfaceMounted("MK15", 16, 2.5, 2.5, 19.5), productFamily: "MK15" },
  { ...surfaceMounted("MK15", 16, 3.75, 2.5, 19.5), id: "MK15-NC", productFamily: "MK15", contact: "unsupported" },
  surfaceMounted("MK16", 11.6, 2.3, 2.3, 15.6),
  surfaceMounted("MK17", 8.5, 2.1, 2.1, 12.3),
  surfaceMounted("MK22", 11.6, 2.3, 2.95, 15.6),
  surfaceMounted("MK30", 22.5, 3.5, 3.5, 28.6),
  surfaceMounted("MK31", 6.4, 1.95, 2.2, 6.9),
  {
    ...surfaceMounted("MK06-4", 12.06, 3.3, 3.3, 12.06),
    sourceFile: "MK06.pdf", drawingFile: "MK06-size-4.png",
    name: "MK06 · taille 4", productFamily: "MK06", sizeVariant: 4, category: "THT",
    color: "#4169c1", pinPitch: 10.16, pinLength: 2.9, pinDiameter: 0.3,
  },
  {
    ...surfaceMounted("MK06-5", 14.3, 3.2, 2.8, 14.3),
    sourceFile: "MK06.pdf", drawingFile: "MK06-size-5.png",
    name: "MK06 · taille 5", productFamily: "MK06", sizeVariant: 5, category: "THT",
    color: "#4169c1", pinPitch: 12.7, pinLength: 2.9, pinDiameter: 0.4,
  },
  {
    ...surfaceMounted("MK06-6", 17.24, 4.2, 3.3, 17.24),
    sourceFile: "MK06.pdf", drawingFile: "MK06-size-6.png",
    name: "MK06 · taille 6", productFamily: "MK06", sizeVariant: 6, category: "THT",
    color: "#4169c1", pinPitch: 15.24, pinLength: 2.9, pinDiameter: 0.4,
  },
  {
    ...surfaceMounted("MK06-7", 19.78, 4.2, 3.3, 19.78),
    sourceFile: "MK06.pdf", drawingFile: "MK06-size-7.png",
    name: "MK06 · taille 7", productFamily: "MK06", sizeVariant: 7, category: "THT",
    color: "#4169c1", pinPitch: 17.78, pinLength: 2.9, pinDiameter: 0.5,
  },
  {
    ...surfaceMounted("MK06-8", 22.32, 4.2, 3.3, 22.32),
    sourceFile: "MK06.pdf", drawingFile: "MK06-size-8.png",
    name: "MK06 · taille 8", productFamily: "MK06", sizeVariant: 8, category: "THT",
    color: "#4169c1", pinPitch: 20.32, pinLength: 2.9, pinDiameter: 0.5,
  },
  {
    ...surfaceMounted("MK06-10", 28.5, 5.72, 3.81, 28.5),
    sourceFile: "MK06.pdf", drawingFile: "MK06-size-10.png",
    name: "MK06 · taille 10", productFamily: "MK06", sizeVariant: 10, category: "THT",
    color: "#4169c1", pinPitch: 25.4, pinLength: 2.54, pinDiameter: 0.5,
  },

  {
    id: "MK24-A-J",
    productFamily: "MK24",
    name: "MK24",
    category: "CMS",
    shape: "smd",
    body: [5, 1.6, 2.2],
    terminalSpan: 5.5,
    color: "#333c44",
    sourceFile: "MK24.pdf",
    sourcePage: 1,
    description: "Reed miniature surmoulé, connexions repliées sous le boîtier",
    contact: "A",
    note: "Corps 5 × 2,2 × 1,6 mm ; encombrement avec connexions J : 5,5 mm. Les autres connexions et Form B ont d'autres encombrements.",
  },
  {
    ...surfaceMounted("MK24", 5, 2.5, 2.2, 7),
    id: "MK24-B-J",
    productFamily: "MK24",
    contact: "unsupported",
    description: "Reed miniature surmoulé, connexions repliées sous le boîtier",
    note: "Forme B avec connexions J. Encombrement de 7 mm et hauteur de 2,5 mm.",
  },
  cylindrical("MK03", 25.5, 5.8),
  {
    // Estimated reed datum: 2 mm nose cover + half the 14 mm glass, NOT a measured internal dimension.
    ...cylindrical("MK07", 39.5, 13), reedOffsetX: -10.75, color: "#202124", cableSide: 1,
    sourcePage: 2, drawingFile: "MK07-1A66B-500W.png",
    jacketColor: "#a3a7ac", wireColors: ["#79523a", "#eeeeea"],
    insertionMount: { noseDiameter:6.6, insertionLength:31.5, threadLength:6, threadDiameter:8, pitch:0.75, nutThickness:2.5, nutWidth:12, rearHexWidth:10, shoulderLength:1.5 },
    description: "Corps à insérer dans un alésage, blocage par écrou M8 × 0,75",
    note: "Plan MK07-1A66B-500W : corps 39,5 mm, insertion 31,5 mm, pointe Ø 6,6 mm. Câble 500 mm représenté raccourci ; raccords, filetage et position interne du reed illustratifs.",
  },
  flanged(
    "MK02",
    32.4,
    16.8,
    10,
    8.65,
    3,
    [
      [-11, 4.15, 3.2, 5.4],
      [11, 4.15, 3.2, 5.4],
    ],
    {
      color: "#4478a2",
      contact: "unsupported",
      description: "Détecteur de métal ferreux, montage par vis",
      note: "Ce capteur utilise un aimant intégré pour détecter du métal ferreux. Le calcul reed + aimant externe de cet atelier ne modélise pas son activation.",
    },
  ),
  flanged("MK04", 23, 13.9, 5.9, 7.5, 2.9, [
    [-7, 3.05, 3.1, 3.1],
    [7, 3.05, 3.1, 3.1],
  ]),
  flanged("MK05", 23, 19.4, 5.9, 7.5, 2.9, [[0, 3.7, 17, 5.1]]),
  flanged("MK13", 23, 13.9, 5.9, 7.5, 2.9, [
    [-6.225, 3.05, 9, 3.1],
    [6.225, 3.05, 9, 3.1],
  ]),
  { ...cylindrical("MK14", 25.5, 4), color: "#171717", leads: "wires", wireColor: "#1674d1", description: "Boîtier cylindrique avec fils isolés bleus" },
  { ...cylindrical("MK18", 17, 5, 4.6), section: "one_flat", leads: "wires", description: "Corps Ø 5 mm avec un méplat, deux fils séparés" },
  { ...cylindrical("MK20_1", 10, 3, 2.7), section: "one_flat", leads: "wires", description: "Boîtier unique à un méplat, deux fils isolés" },
  { ...cylindrical("MK20_2", 7.5, 2.7, 2.5), section: "one_flat", leads: "wires", description: "Boîtier unique à un méplat, deux fils isolés" },
  flanged("MK21", 28.5, 19, 6.25, 9.5, 3.4, [
    [-8.25, 4.78, 7.2, 3.25],
    [8.25, 4.78, 7.2, 3.25],
  ]),
  flanged(
    "MK21PR",
    28.5,
    19,
    6.25,
    9.5,
    3.4,
    [
      [-8.25, 4.78, 7.2, 3.25],
      [8.25, 4.78, 7.2, 3.25],
    ],
    {
      cableSide: 1,
      description: "Montage par vis, sortie câble inversée par rapport au MK21",
    },
  ),
  flanged(
    "MK26",
    32,
    10,
    6,
    7,
    3.3,
    [
      [-12, -1.5, 4.4, 3.3],
      [12, -1.5, 3.3, 3.3],
    ],
    {
      shape: "block",
      reedOffsetZ: 2,
      description: "Boîtier bas avec deux fixations",
      note: "Enveloppe vérifiée ; épaulements autour des fixations simplifiés.",
    },
  ),
  {
    ...flanged("MK27", 50, 20, 10, 20, 10, [
      [-16, -5.1, 4.5, 4.5],
      [16, -5.1, 4.5, 4.5],
    ]),
    shape: "block",
    color: "#96a3ac",
    description: "Boîtier aluminium rectangulaire",
    note: "Câble et renfort de sortie représentés schématiquement.",
  },
  threaded("MK11-M5", "MK11 · inox M5", 25, 5, 7, "#a1aeb6", "MK11-Stainless.pdf"),
  threaded("MK11-M8", "MK11 · inox M8", 50, 8, 13, "#a1aeb6", "MK11-Stainless.pdf"),
  threaded("MK11-P-M8", "MK11 · plastique M8", 38, 8, 13, "#3c444a", "MK11-Plastic.pdf"),
  threaded("MK11-B-M6", "MK11 · laiton M6", 38, 6, 10, "#b6a06a", "MK11-Brass.pdf"),
  pressfit("MK36", 15.5, 9.3),
  pressfit("MK37", 22, 9.3),
  pressfit("MK38", 31, 8.5),
  {
    id: "GENERIC",
    name: "Reed pédagogique",
    category: "Pédagogique",
    shape: "glass",
    body: [20, 2.5, 2.5],
    reed: [20, 2.5, 2.5],
    color: "#b3d4db",
    sourceFile: null,
    sourcePage: 1,
    description: "Contact nu fictif pour explorer le principe",
    contact: "A",
    note: "Dimensions choisies pour l'illustration ; aucune référence commerciale.",
  },
  {
    id: CUSTOM_SENSOR_ID,
    name: "Sur mesure · schéma pédagogique",
    category: "Sur mesure",
    shape: "custom_pcb",
    reed: [CUSTOM_REED_LENGTH, CUSTOM_REED_DIAMETER, CUSTOM_REED_DIAMETER],
    pcbThickness: CUSTOM_PCB_THICKNESS,
    body: [
      CUSTOM_REED_LENGTH * 3,
      CUSTOM_PCB_THICKNESS + CUSTOM_REED_DIAMETER,
      CUSTOM_REED_DIAMETER * 5,
    ],
    color: "#2f6b52",
    sourceFile: null,
    sourcePage: 1,
    description: "Reed surmoulé sur circuit imprimé : schéma pédagogique",
    contact: "A",
    note: "Schéma pédagogique uniquement : reed surmoulé de type MK15 sur circuit imprimé. Ce n’est pas une référence commandable ; les dimensions sont illustratives et aucune distance de commutation n’est validée.",
  },
];
/** New searches, selections and recommendations use only the current range. */
export const SENSOR_CATALOG = SENSOR_MODELS.filter((s) => s.id !== "MK06-10");
export const isSelectableSensor = (id: string) => SENSOR_CATALOG.some((s) => s.id === id);
export function sensorById(id: string): SensorModel {
  return SENSOR_MODELS.find((s) => s.id === id) ?? SENSOR_MODELS.find((s) => s.id === "GENERIC")!;
}
/** Existe-t-il réellement une entrée pour cet identifiant ? Un repli silencieux sur
 * un autre capteur (MK03, GENERIC) ne doit jamais passer pour le choix du client. */
export const isKnownSensorId = (id: string) => SENSOR_MODELS.some((s) => s.id === id);
/** Cotes pédagogiques du schéma sur mesure, dérivées du reed et jamais saisies à la main.
 * Longueur du PCB = 3 × la longueur du corps ; largeur = 5 × son diamètre. */
export function customLayout(s: SensorModel): {
  reedLength: number;
  reedDiameter: number;
  pcbLength: number;
  pcbWidth: number;
  pcbThickness: number;
  notchWidth: number;
  notchDepth: number;
  tabRadius: number;
  tabInset: number;
} | null {
  if (s.shape !== "custom_pcb" || !s.reed) return null;
  const reedLength = s.reed[0],
    reedDiameter = s.reed[1],
    pcbThickness = s.pcbThickness ?? 1.6;
  const pcbLength = reedLength * 3,
    pcbWidth = reedDiameter * 5;
  return {
    reedLength,
    reedDiameter,
    pcbLength,
    pcbWidth,
    pcbThickness,
    notchWidth: pcbWidth * 0.3,
    notchDepth: pcbLength * 0.12,
    tabRadius: pcbWidth * 0.09,
    tabInset: pcbWidth * 0.22,
  };
}
export { number as formatMm } from "@/lib/i18n/core";
import { number as formatMm } from "@/lib/i18n/core";
export function sizeLabel(s: SensorModel): string {
  const [l, h, w] = s.body;
  if (s.insertionMount) return `${formatMm(l)} mm · Ø ${formatMm(s.insertionMount.noseDiameter)} mm · M${formatMm(s.insertionMount.threadDiameter)} × ${formatMm(s.insertionMount.pitch)}`;
  if (s.id === "MK18") return `${formatMm(l)} mm · Ø 5 mm`;
  if (["cylinder", "threaded", "pressfit", "glass"].includes(s.shape) && h === w)
    return `${formatMm(l)} mm · Ø ${formatMm(h)} mm`;
  return `${formatMm(l)} × ${formatMm(w)} × ${formatMm(h)} mm`;
}
export const sensorSource = (s: SensorModel) =>
  s.sourceFile ? `/datasheets/${s.sourceFile}#page=${s.sourcePage}` : null;
export const sensorDrawingSource = (s: SensorModel) => s.drawingFile ? `/datasheets/${s.drawingFile}` : sensorSource(s);
/** Simplified solder tabs viewed from above. MK01 sheet, pp. 1–2: two
 * contacts on the left, common on the right, each tab 0.6 mm wide. */
export function smdTabs(model: SensorModel) {
  const width = model.body[2];
  return model.id === "MK01"
    ? [{ side: -1, z: -width / 4, width: 0.6 }, { side: -1, z: width / 4, width: 0.6 }, { side: 1, z: 0, width: 0.6 }]
    : [-1, 1].map(side => ({ side, z: 0, width: width * 0.65 }));
}
/** Blade centre is illustrative, inside the raised part; this is not a CAD datum. */
export const bladeOffsetZ = (s: SensorModel) =>
  s.reedOffsetZ ?? (s.shape === "flange" ? -s.body[2] / 2 + (s.raisedDepth ?? s.body[2]) / 2 : 0);
/** Le reed du schéma sur mesure repose SUR la carte : ses lames ne sont pas au centre. */
export const bladeOffsetX = (s: SensorModel) => s.reedOffsetX ?? 0;
export const bladeOffsetY = (s: SensorModel) => {
  const layout = customLayout(s);
  return layout ? -s.body[1] / 2 + layout.pcbThickness + layout.reedDiameter / 2 : 0;
};
export const bladeLength = (s: SensorModel) => s.insertionMount ? 14 : (s.reed ? s.reed[0] : s.body[0]) * 0.64;
export const MAGNET_REFERENCE = { length: 32.4, height: 10, width: 16.7 }; // M02, Packaged Magnets V03, 18 Jun 2026.
/** Encombrement réellement occupé [longueur, hauteur, largeur] : la longueur
 * inclut les terminaisons quand elles sont documentées (MK24-A-J : 5,5 mm avec
 * connexions J, et non les 5 mm du seul corps). Aucune valeur n'est inventée :
 * sans terminaison documentée, c'est le corps qui fait foi. */
export function overallEnvelope(s: SensorModel): readonly [number, number, number] {
  const nutDiameter = s.insertionMount ? s.insertionMount.nutWidth * 2 / Math.sqrt(3) : 0;
  return [Math.max(s.body[0], s.terminalSpan ?? 0), Math.max(s.body[1], nutDiameter), Math.max(s.body[2], s.insertionMount?.nutWidth ?? 0)];
}

/** Titre AFFICHÉ d'une gamme et variante illustrée. L'identifiant interne, la
 *  source et la géométrie restent inchangés (ex. MK24-A-J). */
/* i18n-canonical */
export const SENSOR_DISPLAY: Readonly<Record<string, { title: string; variant: string }>> = {
  "MK15-NC": { title: "MK15", variant: "Forme B · hauteur 3,75 mm" },
  "MK24-B-J": { title: "MK24", variant: "Forme B · connexions J — configuration illustrée" },
  "MK24-A-J": { title: "MK24", variant: "Forme A · connexions J — configuration illustrée" },
};
export const sensorDisplayTitle = (id: string, fallback: string = id) => (id.startsWith("MK06-") ? "MK06" : SENSOR_DISPLAY[id]?.title) ?? fallback;
export const sensorDisplayVariant = (id: string): string | null => SENSOR_DISPLAY[id]?.variant ?? null;
