/** Public, bounded help contract. No model geometry, filenames or dossier data. */
export const HELP_TOPICS = [
  { id: "view", title: "Explorer la vue 3D", tour: "sensor", step: 3 },
  { id: "display", title: "Choisir ce qui est visible", tour: "sensor", step: 4 },
  { id: "import", title: "Importer mon modèle 3D", tour: "sensor", step: 6 },
  { id: "save", title: "Enregistrer / ouvrir", tour: "sensor", step: 6 },
  { id: "parts", title: "Choisir la pièce mobile", tour: "model", step: 0 },
  { id: "motion", title: "Définir le mouvement", tour: "model", step: 1 },
  { id: "installation", title: "Placer le capteur et l’aimant", tour: "model", step: 2 },
  { id: "detection", title: "Essayer le montage", tour: "model", step: 3 },
  { id: "transparency", title: "Rendre transparent", tour: "sensor", step: 4 },
  { id: "playback", title: "Lancer le mouvement", tour: "sensor", step: 0 },
  { id: "result", title: "Valider ce choix et voir le résultat", tour: "sensor", step: 7 },
  { id: "limits", title: "Simulation indicative", tour: "sensor", step: 1 },
] as const;
export type HelpTopicId = (typeof HELP_TOPICS)[number]["id"];
export type HelpMessage = { role: "user" | "assistant"; content: string };
export type HelpInput = {
  question: string;
  locale: string;
  history: HelpMessage[];
  modelLoaded: boolean;
  consent: true;
  nda: false;
};
export type HelpAnswer = { answer: string; sources: HelpTopicId[] };
const object = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const exact = (v: Record<string, unknown>, keys: string[]) =>
  Object.keys(v).every((k) => keys.includes(k));
const text = (v: unknown, max: number): v is string =>
  typeof v === "string" && v.trim().length > 0 && v.length <= max;
export function parseHelpInput(raw: unknown): HelpInput | null {
  if (
    !object(raw) ||
    !exact(raw, ["question", "locale", "history", "modelLoaded", "consent", "nda"]) ||
    raw["consent"] !== true ||
    raw["nda"] !== false ||
    !text(raw["question"], 2000) ||
    typeof raw["locale"] !== "string" ||
    !["fr", "en", "zh", "de", "es", "ru", "it", "ja"].includes(raw["locale"]) ||
    typeof raw["modelLoaded"] !== "boolean" ||
    !Array.isArray(raw["history"]) ||
    raw["history"].length > 6
  )
    return null;
  const history: HelpMessage[] = [];
  for (const item of raw["history"]) {
    if (
      !object(item) ||
      !exact(item, ["role", "content"]) ||
      typeof item["role"] !== "string" ||
      !["user", "assistant"].includes(item["role"]) ||
      !text(item["content"], 4000)
    )
      return null;
    history.push({ role: item["role"] as HelpMessage["role"], content: item["content"] });
  }
  if (history.reduce((n, m) => n + m.content.length, 0) > 16000) return null;
  return {
    question: raw["question"].trim(),
    locale: raw["locale"],
    history,
    modelLoaded: raw["modelLoaded"],
    consent: true,
    nda: false,
  };
}
export function parseHelpAnswer(raw: unknown): HelpAnswer | null {
  if (
    !object(raw) ||
    !exact(raw, ["answer", "sources"]) ||
    !text(raw["answer"], 4000) ||
    !Array.isArray(raw["sources"]) ||
    raw["sources"].length > 3 ||
    raw["sources"].some((id) => !HELP_TOPICS.some((topic) => topic.id === id))
  )
    return null;
  return { answer: raw["answer"].trim(), sources: [...new Set(raw["sources"])] as HelpTopicId[] };
}
