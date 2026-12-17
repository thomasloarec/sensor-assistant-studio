import { useId, useState } from "react";
import { ArrowUpRight, Download, FileText, Info } from "lucide-react";
import { msg, t } from "@/lib/i18n/core";
import type { ContactForm } from "@/lib/standex/contact-forms";
import { mk06Part, partPdf, type Mk06Part } from "@/lib/standex/mk06";
import { sensorSource, type SensorModel } from "@/lib/standex/sensor-catalog";
import { SENSOR_SPECIFICATIONS } from "@/lib/standex/sensor-specifications";
import { stepEnvelopeFor } from "@/lib/standex/step-envelope";

/** Keep both downloads one click away. Source notes and secondary links are
 * available on demand, including on touch screens and with the keyboard. */
export function ProductFiles({
  model,
  form,
  part,
}: {
  model: SensorModel;
  form: ContactForm;
  part: Mk06Part | undefined;
}) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();
  const step = stepEnvelopeFor(model.id, form);
  const series = sensorSource(model);
  const pdf = part ? partPdf(part) : series;
  const revision = SENSOR_SPECIFICATIONS[model.id]?.revision;
  const example = !part && mk06Part(model.id, form);
  if (!step && !pdf) return null;
  return (
    <div className="sc-files" data-testid="product-files">
      <div className="sc-file-links">
        {step && (
          <a
            href={step.url}
            download={step.fileName}
            title={t(step.disclaimer)}
            aria-label={t("STEP simplifié")}
          >
            <Download size={16} aria-hidden="true" />
            <span className="sc-file-name">{t("STEP simplifié")}</span>
            <span className="sc-file-extension" aria-hidden="true">
              STEP
            </span>
          </a>
        )}
        {pdf && (
          <a
            href={pdf}
            target="_blank"
            rel="noreferrer"
            title={t("Fiche fabricant · PDF")}
            aria-label={part ? msg("PDF · {0}", [part.part]) : t("Fiche PDF")}
          >
            <FileText size={16} aria-hidden="true" />
            <span className="sc-file-name">
              {part ? msg("PDF · {0}", [part.part]) : t("Fiche PDF")}
            </span>
            <span className="sc-file-extension" aria-hidden="true">
              PDF
            </span>
          </a>
        )}
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={detailsId}
          title={t("Détails des fichiers")}
          aria-label={t("Détails des fichiers")}
          onClick={() => setExpanded((open) => !open)}
        >
          <Info size={16} aria-hidden="true" />
        </button>
      </div>
      <div id={detailsId} hidden={!expanded} className="sc-file-notes">
        {step && <p>{t(step.disclaimer)}</p>}
        {part && (
          <p>
            {part.part} · {part.revision}
          </p>
        )}
        {revision &&
          series &&
          (part ? (
            <a href={series} target="_blank" rel="noreferrer">
              {t("Fiche de série ·")} {revision} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : (
            <p>
              {t("Fiche de série ·")} {revision}
            </p>
          ))}
        {example && (
          <a href={partPdf(example)} target="_blank" rel="noreferrer">
            {msg("PDF · {0}", [example.part])} <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        )}
        {model.id === "MK24-A-J" && (
          <a
            href="https://www.mouser.com/pdfdocs/datasheet-reed-sensor-mk24-oe-v02.pdf"
            target="_blank"
            rel="noreferrer"
          >
            {t("Précision fabricant sur l'astérisque ↗")}
          </a>
        )}
      </div>
    </div>
  );
}
