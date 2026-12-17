import { mk06Part } from "./mk06";

/** Physical contact options. Source by reference and exceptions in docs/audit-formes-contact.md.
 * Independent of magnetic sensitivity (e.g. class B), reference distances and guide codes.
 * MK15-NC and MK24-B-J are internal geometry IDs, never ordering codes. */
export type ContactForm = "A" | "B" | "C";
const NO = ["A"] as const;
const NC = ["B"] as const;
const TWO = ["A", "B"] as const;
const ALL = ["A", "B", "C"] as const;
export const CONTACT_FORMS: Readonly<Record<string, readonly ContactForm[]>> = {
  MK01: ["C"],
  MK02: ALL,
  MK03: ALL,
  MK04: ALL,
  MK05: ALL,
  "MK06-4": NO,
  "MK06-5": NO,
  "MK06-6": NO,
  "MK06-7": NO,
  "MK06-8": ["A", "C"],
  "MK06-10": NO,
  MK07: TWO,
  "MK11-M5": ALL,
  "MK11-M8": ALL,
  "MK11-P-M8": ALL,
  "MK11-B-M6": ALL,
  MK13: ALL,
  MK14: ALL,
  MK15: NO,
  "MK15-NC": NC,
  MK16: NO,
  MK17: NO,
  MK18: NO,
  MK20_1: NO,
  MK20_2: NO,
  MK21: ALL,
  MK21PR: ALL,
  MK22: NO,
  "MK24-A-J": NO,
  "MK24-B-J": NC,
  MK26: ALL,
  MK27: ALL,
  MK30: NO,
  MK31: NO,
  MK36: NO,
  MK37: TWO,
  MK38: ALL,
  GENERIC: NO,
  CUSTOM: ALL, // pedagogical only
};
export function sensorForms(id: string): readonly ContactForm[] {
  return Object.prototype.hasOwnProperty.call(CONTACT_FORMS, id) ? CONTACT_FORMS[id]! : [];
}
/** Two series have distinct documented envelopes per contact. Keep MK06 size-specific. */
const housings = [
  { A: "MK15", B: "MK15-NC" },
  { A: "MK24-A-J", B: "MK24-B-J" },
];
const housing = (id: string) => housings.find((pair) => pair.A === id || pair.B === id);
export function productForms(id: string): readonly ContactForm[] {
  return housing(id) ? TWO : sensorForms(id);
}
export function sensorForForm(id: string, form: ContactForm): string | null {
  const pair = housing(id);
  if (pair && form !== "C") return pair[form];
  return sensorForms(id).includes(form) ? id : null;
}

type Selection = { sensorId: string; contactForm?: ContactForm | null; sensitivity: string };
type Translate = (key: string) => string;
const original: Translate = (key) => key;
export const contactCode = (form: ContactForm) => ({ A: "NO", B: "NC", C: "SPDT" })[form];
/** Symbolic conductors only, without assigning wire colors or pin numbers. */
export const wireLanes = (form: ContactForm) => (form === "C" ? [-1, 0, 1] : [-1, 1]);
export const customContactPads = (form: ContactForm) =>
  wireLanes(form).map((lane) => ({
    side: lane === 1 ? 1 : -1,
    offset: lane * (form === "C" ? 3.8 : 2.2),
    pin: form === "C" && lane < 1 ? (lane === 0 ? 1 : -1) : 0,
  }));
export function contactLabel(form: ContactForm, tr: Translate = original): string {
  switch (form) {
    case "A":
      return tr("Normalement ouvert (NO) · forme A");
    case "B":
      return tr("Normalement fermé (NC) · forme B");
    case "C":
      return tr("Inverseur SPDT · forme C");
  }
}
/** Some legacy dossiers store a published *switch model* in the sensitivity column.
 * Never interpret a plain AT class or a suffix such as the C of 1A85C as a contact. */
export function switchModelForm(sensorId: string, value: string): ContactForm | null {
  if (sensorId === "MK36" && value === "1A") return "A";
  if (sensorId === "MK37" && (value === "1A" || value === "1B")) return value === "1A" ? "A" : "B";
  if (sensorId === "MK38") {
    if (value === "1A66B" || value === "1A85C") return "A";
    if (value === "1B90C") return "B";
    if (value === "1C90C") return "C";
  }
  return null;
}
/** Validate both project imports and guided mountings against the same matrix. */
export function supportsContact(
  id: string,
  sensitivity: string,
  form: unknown,
): form is ContactForm {
  if (!sensorForms(id).some((value) => value === form)) return false;
  if (sensitivity === "H" || (id === "MK06-8" && form === "C"))
    return id === "MK06-8" && form === "C" && sensitivity === "H";
  const model = switchModelForm(id, sensitivity);
  return model ? model === form : !/^1[ABC]/.test(sensitivity);
}
export function switchModelFor(id: string, form: ContactForm, previous: string): string | null {
  if (switchModelForm(id, previous) === form) return previous;
  if (id === "MK37" && form !== "C") return form === "A" ? "1A" : "1B";
  if (id === "MK38") return { A: "1A66B", B: "1B90C", C: "1C90C" }[form];
  return null;
}
/** Defaults are an illustration, never a choice silently attributed to the customer. */
export function selectedContact(c: Selection): ContactForm | null {
  const forms = sensorForms(c.sensorId);
  if (forms.length === 1) return forms[0]!;
  if (c.contactForm) return c.contactForm;
  const model = switchModelForm(c.sensorId, c.sensitivity);
  // A new project's first published NO model is an unconfirmed preview. Legacy
  // records and non-default NC / SPDT models identify an actual switch.
  return c.contactForm === null && model === "A" ? null : model;
}
export const illustratedForm = (c: Selection): ContactForm => selectedContact(c) ?? "A";
export function sensitivityLabel(c: Selection): string {
  if (c.sensorId === "MK06-8" && c.sensitivity === "H") return "Code de la variante";
  if (switchModelForm(c.sensorId, c.sensitivity)) return "Modèle du contact";
  return illustratedForm(c) === "A" ? "Classe de sensibilité" : "Sensibilité de l’illustration";
}
export function contactSummary(c: Selection, tr: Translate = original): string {
  const form = selectedContact(c);
  const ref = form && mk06Part(c.sensorId, form, c.sensitivity);
  return form
    ? contactLabel(form, tr) + (ref ? " · " + ref.part : "")
    : tr("À préciser") +
        " · " +
        sensorForms(c.sensorId)
          .map((f) => contactLabel(f, tr))
          .join(" / ");
}

/** The magnetic response always means released / actuated. Only the electrical view
 * inverts for NC. For SPDT, "closed" denotes COM–NO and "open" denotes COM–NC. */
type State = "open" | "closed" | "unknown" | null;
export function electricalContact<T extends State>(
  form: ContactForm,
  response: T,
): T extends "open" | "closed" ? "open" | "closed" : T;
export function electricalContact(form: ContactForm, response: State): State {
  if (form !== "B" || response === null || response === "unknown") return response;
  return response === "closed" ? "open" : "closed";
}
