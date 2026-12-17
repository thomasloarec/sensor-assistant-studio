import { mk06Part } from "@/lib/standex/mk06";
import { t } from "@/lib/i18n/core";
import { contactLabel, productForms } from "@/lib/standex/contact-forms";

/** Product choices, always scoped to the proposed size. A grouped MK06 tile
 * additionally explains how to reach the size with a changeover contact. */
export function ContactOptions({
  sensorId,
  grouped = false,
}: {
  sensorId: string;
  grouped?: boolean;
}) {
  const family = grouped && sensorId.startsWith("MK06-");
  const changeover = mk06Part(family ? "MK06-8" : sensorId, "C");
  return (
    <span className="block space-y-1" data-testid="contact-options">
      {productForms(family ? "MK06-8" : sensorId).map((form) => (
        <span key={form} className="block t-caption" data-form={form}>
          {contactLabel(form, t)}
          {changeover && form === "C" && <> · {changeover.part}</>}
          {family && form === "C" && <> · {t("Taille 8 uniquement")}</>}
        </span>
      ))}
    </span>
  );
}
