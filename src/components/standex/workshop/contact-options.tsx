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
  return (
    <span className="block space-y-1" data-testid="contact-options">
      {productForms(family ? "MK06-8" : sensorId).map((form) => (
        <span key={form} className="block t-caption" data-form={form}>
          {contactLabel(form, t)}
          {family && form === "C" && <> · {t("Taille 8 uniquement")}</>}
        </span>
      ))}
      {(family || sensorId === "MK06-8") && (
        <span className="block t-caption">
          {t("SPDT en taille 8. Disponibilité et brochage à confirmer avec Standex.")}
        </span>
      )}
    </span>
  );
}
