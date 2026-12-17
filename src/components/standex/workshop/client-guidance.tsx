import type { ReactNode } from "react";
import type { PlacementEvidence } from "@/lib/detection-lab/workshop-experiment";
import { t } from "@/lib/i18n/core";

function isBlocked(cause: PlacementEvidence["cause"]) {
  return [
    "collision",
    "scenario_collision",
    "overlap",
    "reed_overlap",
    "scenario_overlap",
  ].includes(cause);
}

// i18n-canonical: labels translated with t() at the visual and accessible render sites.
export function clientPlacementTitle(
  contact: "open" | "closed" | null,
  cause: PlacementEvidence["cause"],
) {
  if (contact !== null) return contact === "closed" ? "Aimant détecté" : "Aimant non détecté";
  return isBlocked(cause) ? "Position à ajuster" : "Simulation à compléter";
}

// i18n-canonical: each instruction is translated where it is displayed.
const hints = {
  idle: "Lancez le mouvement et observez le circuit.",
  moving: "Le circuit suit la position de l’aimant.",
  preparing: "Préparation des zones. Démarrage automatique.",
  approximate: "Zones approximatives. Mettez en pause pour les affiner.",
  alignment: "Tournez la vue. Le centre de l’aimant est-il dans la zone ?",
};

/** Describes the displayed instant, using the very same state as the circuit.
 * It is deliberately not a verdict on the entire motion or the real product. */
export function ClientPlacementStatus({
  contact,
  cause,
  playing,
  showAlignmentHint = false,
  approximateZones = false,
  preparation = null,
  children,
}: {
  contact: "open" | "closed" | null;
  cause: PlacementEvidence["cause"];
  playing: boolean;
  showAlignmentHint?: boolean;
  approximateZones?: boolean;
  preparation?: { seconds: number; done: number; total: number } | null;
  children?: ReactNode;
}) {
  const title = clientPlacementTitle(contact, cause);
  const guidance = () => {
    if (contact === null) {
      if (isBlocked(cause)) return "Vérifiez l’espace autour du capteur et de l’aimant.";
      if (cause === "motion" || cause === "clip") return "Définissez le mouvement de votre modèle.";
      if (cause === "asset") return "Chargez votre modèle pour explorer la détection.";
      return "Ce montage nécessite une vérification avec Standex.";
    }
    if (preparation) return hints.preparing;
    if (playing) return approximateZones ? hints.approximate : hints.moving;
    return showAlignmentHint && contact === "open" ? hints.alignment : hints.idle;
  };
  return (
    <div className="mw-verdict-banner notice-info" data-testid="client-pedagogical-verdict">
      <span className="t-caption">
        {preparation ? (
          <span className="t-metric" role="timer" data-testid="zones-preparation">
            {preparation.seconds} s{preparation.total > 0 && ` · ${preparation.done}/${preparation.total}`}
          </span>
        ) : t("À cette position")}
      </span>
      <div className="mw-stable-label t-title-s">
        <strong role="status" data-testid="client-instant-state">{t(title)}</strong>
        <span aria-hidden="true" data-reserve={t("Aimant non détecté")} />
      </div>
      <div className="mw-stable-label t-body">
        <p role={preparation ? "status" : undefined}>{t(guidance())}</p>
        {Object.values(hints).map(hint => (
          <span key={hint} aria-hidden="true" data-reserve={t(hint)} />
        ))}
      </div>
      {children}
    </div>
  );
}

export function ClientZoneLegend({
  sensor,
  magnet,
  variableZone,
  children,
  alert,
}: {
  sensor: string;
  magnet: string;
  variableZone: boolean;
  children?: ReactNode;
  alert?: ReactNode;
}) {
  return (
    <div className="mw-legend mw-client-zone-legend" data-testid="client-product-legend">
      <span className="t-title-s">
        {sensor} + {magnet}
      </span>
      <span className="t-caption">{t("Les couleurs dans la vue 3D")}</span>
      <span className="mw-ped-high">{t("Détection estimée")}</span>
      {variableZone && <span className="mw-ped-low">{t("Détection selon la sensibilité")}</span>}
      <span className="mw-ped-gray">{t("Obstacle mécanique")}</span>
      {alert}
      <span className="t-caption">{t("Simulation indicative")}</span>
      <details className="mw-reading-details">
        <summary>{t("En savoir plus")}</summary>
        <div className="mw-reading-details-body">
          <p className="t-body">
            {t(
              "L’aimant actionne le contact sans le toucher. Observez le circuit quand il se déplace.",
            )}
          </p>
          {variableZone && (
            <p className="t-caption">
              {t(
                "La lampe illustre un capteur très sensible. Dans la zone jaune, l’activation dépend de sa sensibilité.",
              )}
            </p>
          )}
          {children}
        </div>
      </details>
    </div>
  );
}
