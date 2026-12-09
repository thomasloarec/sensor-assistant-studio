import { useId, useRef, useState } from "react";
import { Rotate3D, RotateCcw, RotateCw } from "lucide-react";
import { t } from "@/lib/i18n/core";
import type { Vec3 } from "@/lib/standex/magnetic-workshop";
import {
  isOriginalOrientation,
  turnModel,
  type ModelTurnAxis,
} from "@/lib/standex/model-orientation";

/** A single discreet scene control; independent of component installation/motion. */
export function ModelOrientationTool({
  orientation,
  onChange,
}: {
  orientation: Vec3 | undefined;
  onChange: (orientation: Vec3) => void;
}) {
  const [axis, setAxis] = useState<ModelTurnAxis>("x");
  const details = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  const titleId = useId();
  return (
    <details
      ref={details}
      className="mw-model-orientation mw-display-menu"
      data-testid="model-orientation-tool"
      onKeyDown={(event) => {
        if (event.key === "Escape" && details.current?.open) {
          event.preventDefault();
          event.stopPropagation();
          details.current.open = false;
          summary.current?.focus();
        }
      }}
    >
      <summary ref={summary} title={t("Orientation du modèle")}>
        <Rotate3D size={18} aria-hidden="true" />
        {t("Orienter")}
      </summary>
      <div
        className="mw-display-body mw-model-orientation-body"
        role="group"
        aria-labelledby={titleId}
      >
        <strong id={titleId} className="t-body">
          {t("Orientation du modèle")}
        </strong>
        <label className="mw-select-label">
          {t("Type de rotation")}
          <select value={axis} onChange={(event) => setAxis(event.target.value as ModelTurnAxis)}>
            <option value="x">{t("Bascule avant / arrière")}</option>
            <option value="z">{t("Bascule sur le côté")}</option>
            <option value="y">{t("Rotation à plat")}</option>
          </select>
        </label>
        <div className="mw-model-turns">
          <button
            type="button"
            className="mw-button mw-secondary"
            aria-label={t("Tourner le modèle de −90°")}
            onClick={() => onChange(turnModel(orientation, axis, -1))}
          >
            <RotateCcw size={18} aria-hidden="true" />
            <span className="t-metric">−90°</span>
          </button>
          <button
            type="button"
            className="mw-button mw-secondary"
            aria-label={t("Tourner le modèle de +90°")}
            onClick={() => onChange(turnModel(orientation, axis, 1))}
          >
            <RotateCw size={18} aria-hidden="true" />
            <span className="t-metric">+90°</span>
          </button>
        </div>
        <button
          type="button"
          className="mw-text-button"
          disabled={isOriginalOrientation(orientation)}
          onClick={() => onChange([0, 0, 0])}
        >
          {t("Rétablir l’orientation d’origine")}
        </button>
        <p className="t-caption">
          {t("Tout le montage tourne ensemble. Le mouvement et la détection sont conservés.")}
        </p>
      </div>
    </details>
  );
}
