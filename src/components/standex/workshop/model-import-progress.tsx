import { useEffect, useState } from "react";
import { Check, LoaderCircle } from "lucide-react";
import { msg, t } from "@/lib/i18n/core";
import type { ModelImportPhase } from "@/lib/standex/machine-step-runner";

/** Phase completion is measured; OCCT's synchronous conversion has no reliable percentage. */
export function ModelImportProgress({
  phase,
  fileName,
  onCancel,
}: {
  phase: ModelImportPhase;
  fileName: string;
  onCancel: () => void;
}) {
  const [started] = useState(() => Date.now());
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [started]);
  const step = /\.(step|stp)$/i.test(fileName);
  const phases = step ? ["prepare", "convert", "assemble", "validate"] : ["prepare", "validate"];
  const current = phases.indexOf(phase === "optimize" ? "convert" : phase);
  const labels = {
    prepare: t("Lecture du fichier et préparation"),
    convert: t("Conversion des pièces STEP"),
    assemble: t("Assemblage de la vue 3D"),
    validate: t("Vérification et ouverture du modèle"),
  };
  return (
    <div className="mw-import-progress" data-testid="model-import-progress">
      <section
        className="mw-import-card panel-block"
        aria-label={t("Chargement du modèle 3D")}
      >
        <strong className="t-title-s">{t("Chargement du modèle 3D")}</strong>
        <p className="t-caption mw-import-name">{fileName}</p>
        <p className="t-body" role="status">
          {msg("Étape {0} sur {1}", [current + 1, phases.length])} ·{" "}
          {phase === "optimize"
            ? t("Préparation d’un modèle STEP allégé…")
            : labels[phases[current] as keyof typeof labels]}
        </p>
        <progress max={phases.length} value={current} aria-label={t("Étapes terminées")} />
        <ol className="t-caption">
          {phases.map((p, index) => (
            <li key={p} aria-current={index === current ? "step" : undefined}>
              {index < current ? (
                <Check size={18} aria-hidden="true" />
              ) : index === current ? (
                <LoaderCircle className="mw-import-spinner" size={18} aria-hidden="true" />
              ) : (
                <span aria-hidden="true">{index + 1}</span>
              )}
              {labels[p as keyof typeof labels]}
            </li>
          ))}
        </ol>
        <p className="t-caption">
          {t(
            "Les fichiers volumineux peuvent demander plusieurs dizaines de secondes. Le traitement continue sur votre appareil.",
          )}
        </p>
        <p className="t-metric" aria-live="off">
          {msg("Temps écoulé : {0} s", [seconds])}
        </p>
        <button className="mw-button mw-secondary" onClick={onCancel}>
          {t("Annuler l'import")}
        </button>
      </section>
    </div>
  );
}
