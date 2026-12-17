import type { ContactForm } from "./contact-forms";
import type { SensorModel } from "./sensor-catalog";

/** Individual manufacturer sheets. B is a magnetic class, never an NC contact.
 * The size is the stable catalogue ID. H identifies the documented SPDT option. */
export const MK06_PARTS = [
  { id: "MK06-4", form: "A", part: "MK06-4-B", model: "80", revision: "2016-02-24", carry: 0.5 },
  { id: "MK06-5", form: "A", part: "MK06-5-B", model: "87", revision: "2016-02-29", carry: 0.5 },
  { id: "MK06-6", form: "A", part: "MK06-6-B", model: "87", revision: "2016-03-04", carry: 0.5 },
  { id: "MK06-7", form: "A", part: "MK06-7-B", model: "66", revision: "2016-03-14", carry: 1.5 },
  { id: "MK06-8", form: "A", part: "MK06-8-B", model: "66", revision: "2016-03-15", carry: 1 },
  { id: "MK06-8", form: "C", part: "MK06-8-H", model: "90", revision: "2016-03-16", carry: 1 },
] as const;
export type Mk06Part = (typeof MK06_PARTS)[number];

export function mk06Part(id: string, form: ContactForm, sensitivity?: string) {
  return MK06_PARTS.find(
    (p) =>
      p.id === id &&
      p.form === form &&
      (form === "C" || sensitivity === undefined || sensitivity === "B"),
  );
}

export function mk06Query(query: string) {
  const part = query.trim().toUpperCase();
  return MK06_PARTS.find((p) => p.part === part);
}

export const partPdf = (part: Mk06Part) => `/datasheets/${part.part}.pdf`;

/** Front view, pins down. NO and COM are the two end pins. For the 8-H
 * the NC pin sits 2.54 mm inboard of NO (drawing 2206080007, p. 1). */
export function mk06Pins(model: SensorModel, form: ContactForm) {
  const { pinPitch, pinDiameter: diameter, pinLength: length } = model;
  if (model.productFamily !== "MK06" || !pinPitch || !diameter || !length) return [];
  const half = pinPitch / 2;
  const pin = (name: string, x: number) => ({ name, x, diameter, length });
  return [
    pin("NO", -half),
    ...(model.sizeVariant === 8 && form === "C" ? [pin("NC", -half + 2.54)] : []),
    pin("COM", half),
  ];
}
