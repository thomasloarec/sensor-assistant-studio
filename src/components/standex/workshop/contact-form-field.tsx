import { mk06Part } from "@/lib/standex/mk06";
import { useId } from "react";
import { sensorById, sizeLabel } from "@/lib/standex/sensor-catalog";
import { t } from "@/lib/i18n/core";
import {
  contactCode,
  contactLabel,
  illustratedForm,
  productForms,
  selectedContact,
} from "@/lib/standex/contact-forms";
import { contactSelectionPatch, type WorkshopConfig } from "@/lib/standex/magnetic-workshop";

export function ContactFormField({
  config,
  update,
}: {
  config: WorkshopConfig;
  update: (patch: Partial<WorkshopConfig>) => void;
}) {
  const id = useId();
  const forms = productForms(config.sensorId);
  const model = sensorById(config.sensorId);
  const form = illustratedForm(config);
  const selected = selectedContact(config);
  const part = selected && mk06Part(config.sensorId, selected, config.sensitivity);
  const heading = t(config.sensorId === "CUSTOM" ? "Forme souhaitée" : "Forme du contact");
  return (
    <fieldset className="mw-contact-choice" data-testid="contact-form-field">
      <legend className="t-label">{heading}</legend>
      {forms.length > 1 && (
        <div className="mw-contact-radios">
          {forms.map((f) => (
            <label key={f} title={contactLabel(f, t)}>
              <input
                type="radio"
                name={id}
                value={f}
                className="sr-only"
                checked={selected === f}
                aria-label={contactLabel(f, t)}
                aria-describedby={id + "-state"}
                onChange={() => update(contactSelectionPatch(config, f))}
              />
              <span>{contactCode(f)}</span>
            </label>
          ))}
        </div>
      )}
      <p className="t-body" aria-live="polite">
        {selected ? contactLabel(selected, t) : t("Aperçu NO · à préciser")}
      </p>
      <p className="t-caption" id={id + "-state"}>
        {t(
          form === "B"
            ? "Fermé au repos, ouvert à la détection."
            : form === "C"
              ? "COM relié à NC au repos, à NO à la détection."
              : "Ouvert au repos, fermé à la détection.",
        )}
      </p>
      {(model.productFamily === "MK15" || model.productFamily === "MK24") && (
        <span className="t-caption t-metric">
          {t("Boîtier illustré")} · {sizeLabel(model)}
        </span>
      )}
      {part && <span className="t-caption t-metric">{part.part}</span>}
    </fieldset>
  );
}
