import { mk06Query } from "./mk06";
import { type ContactForm, contactLabel, sensorForms } from "./contact-forms";
import { t } from "@/lib/i18n/core";
import {
  CUSTOM_SENSOR_ID,
  SENSOR_CATALOG,
  overallEnvelope,
  type SensorModel,
} from "./sensor-catalog";

/** Valeurs de filtre CANONIQUES et stables : identifiant technique ou catégorie
 * brute du catalogue. Elles ne dépendent d'aucune langue. Seuls les libellés
 * passent par t() au rendu — sinon la liste se viderait hors français et à
 * chaque changement de langue. */
export const CATALOG_ALL = "all";

export function fixingGroup(model: SensorModel): string {
  if (model.shape === "flange" || model.shape === "block") return "screw";
  if (model.shape === "threaded") return "threaded";
  if (["MK03", "MK07", "MK14", "MK18", "MK20_1", "MK20_2"].includes(model.id)) return "pushin";
  if (model.shape === "pressfit") return "pressfit";
  if (model.shape === "smd" || model.shape === "custom_pcb") return "pcb";
  return "unknown";
}

/** Raccordement déduit de la FORME documentée, pas d'un champ d'orientation :
 * `cableSide` n'indique que le côté de sortie quand il est précisé, son absence
 * ne signifie pas « pas de câble ». Cylindriques, à visser, filetés et bloc
 * aluminium sortent par câble d'après leurs fiches ; le reed nu et le schéma sur
 * mesure par pattes ; le CMS par broches. Les boîtiers à emmancher restent
 * « non documenté » : leur sortie n'est pas décrite dans les sources reprises. */
export function wiringGroup(model: SensorModel): string {
  if (model.category === "THT") return "leads";
  if (model.shape === "smd") return "smd";
  if (model.shape === "glass" || model.shape === "custom_pcb") return "leads";
  if (
    model.shape === "cylinder" ||
    model.shape === "flange" ||
    model.shape === "threaded" ||
    model.shape === "block"
  )
    return "cable";
  return "unknown";
}

export interface CatalogFilters {
  query: string;
  category: string;
  fixing: string;
  wiring: string;
  maxLength: string;
  maxWidth: string;
  maxHeight: string;
}

export const EMPTY_CATALOG_FILTERS: CatalogFilters = {
  query: "",
  category: CATALOG_ALL,
  fixing: CATALOG_ALL,
  wiring: CATALOG_ALL,
  maxLength: "",
  maxWidth: "",
  maxHeight: "",
};

/** Un champ vide n'est PAS une contrainte de 0 mm : il ne filtre rien. */
function withinLimit(value: number, raw: string): boolean {
  const limit = Number.parseFloat(raw.replace(",", "."));
  return !Number.isFinite(limit) || value <= limit;
}

/** Industry codes and common English / French spellings work in any locale. */
export function catalogContactFilter(query: string): ContactForm | undefined {
  const needle = query.trim().toLocaleLowerCase();
  const code = needle.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/^forme?\s*1?([abc])$/, "1$1");
  const codes: Record<string, ContactForm> = {
    no: "A", "1a": "A", "normalement ouvert": "A", "normally open": "A",
    nc: "B", nf: "B", "1b": "B", "normalement ferme": "B", "normally closed": "B",
    spdt: "C", "1c": "C", inverseur: "C", changeover: "C",
  };
  return Object.prototype.hasOwnProperty.call(codes, code) ? codes[code] : undefined;
}

/** Le sur mesure reste TOUJOURS proposé, même si aucune référence documentée
 * ne passe les filtres. */
export function filterCatalog(f: CatalogFilters): SensorModel[] {
  const needle = f.query.trim().toLocaleLowerCase();
  const form = catalogContactFilter(needle);
  const part = mk06Query(needle);
  return SENSOR_CATALOG.filter((s) => {
    if (s.id === CUSTOM_SENSOR_ID) return true;
    const [length, height, width] = overallEnvelope(s);
    const forms = sensorForms(s.id);
    const haystack = (
      t(s.name) +
      " " +
      t(s.description) +
      " " +
      s.id +
      " " +
      t(s.category) + " " + forms.map(form => contactLabel(form, t)).join(" ")
    ).toLocaleLowerCase();
    return (
      (f.category === CATALOG_ALL || s.category === f.category) &&
      (f.fixing === CATALOG_ALL || fixingGroup(s) === f.fixing) &&
      (f.wiring === CATALOG_ALL || wiringGroup(s) === f.wiring) &&
      withinLimit(length, f.maxLength) &&
      withinLimit(width, f.maxWidth) &&
      withinLimit(height, f.maxHeight) &&
      (part ? s.id === part.id : form ? forms.includes(form) : haystack.includes(needle))
    );
  });
}

export const documentedCount = (list: readonly SensorModel[]) =>
  list.filter((s) => s.sourceFile !== null).length;
