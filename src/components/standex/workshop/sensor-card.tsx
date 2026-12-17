import { ContactOptions } from "./contact-options";
import {
  type ContactForm,
  contactLabel,
  productForms,
  sensorForForm,
  sensorForms,
} from "@/lib/standex/contact-forms";
import { threadOf } from "@/lib/leadmagnet/candidates";
import { msg, t } from "@/lib/i18n/core";
import { documentedLabel, thermalWarning } from "@/lib/leadmagnet/thermal-fit";
import { useLocale } from "@/lib/i18n/react";
import { useEffect, useId, useRef, useState } from "react";
import { Cable, Check, ChevronRight, Eye, Layers3, Ruler, Thermometer, X, Zap } from "lucide-react";
import {
  sensorById,
  sizeLabel,
  formatMm,
  isSelectableSensor,
  sensorDisplayTitle,
  SENSOR_CATALOG,
} from "@/lib/standex/sensor-catalog";
import { specificationsFor } from "@/lib/standex/sensor-specifications";
import { mk06Pins, mk06Part, type Mk06Part } from "@/lib/standex/mk06";
import { ProductFiles } from "./product-files";
import type { Contact } from "@/lib/standex/magnetic-workshop";
import { BrandLogo } from "@/components/standex/brand-logo";
import { SensorPlan } from "./sensor-plan";
import { oneFlatProfile } from "@/lib/standex/section-profile";
import "./sensor-card.css";

export default function SensorCard({
  sensorId,
  contact,
  form,
  sensitivity,
  onClose,
  onSelect,
  requestedRangeC,
}: {
  requestedRangeC?: { min: number | null; max: number | null } | null;
  sensorId: string;
  contact?: Contact;
  form?: ContactForm;
  sensitivity?: string | undefined;
  onClose: () => void;
  onSelect?: (id: string, part?: Mk06Part) => void;
}) {
  useLocale();
  const [selectedSize, setSelectedSize] = useState(sensorId);
  const [chosenForm, setChosenForm] = useState<ContactForm>();
  const model = sensorById(selectedSize);
  const isMk06 = model.productFamily === "MK06";
  const dialog = useRef<HTMLDialogElement>(null),
    titleId = useId();
  const [tab, setTab] = useState<"overview" | "electrical" | "integration">("overview");
  const [xray, setXray] = useState(false),
    [variant, setVariant] = useState(0);
  useEffect(() => {
    setSelectedSize(sensorId);
    setVariant(0);
    setChosenForm(undefined);
  }, [sensorId, form]);
  const previewForm =
    chosenForm ??
    (model.id === sensorId && form && sensorForms(model.id).includes(form)
      ? form
      : sensorForms(model.id)[0]!);
  const initialPreview = model.id === sensorId && (!form || previewForm === form);
  const part = mk06Part(model.id, previewForm, initialPreview ? sensitivity : undefined);
  const specs = specificationsFor(model.id, part);
  // A non-B class has only the series PDF. Keep its NO rating separate from 90.
  const ratings =
    model.id === "MK06-8" && !part
      ? specs?.electrical.filter((o) => o.model !== "90")
      : specs?.electrical;
  const rating = ratings?.[variant];
  const liveContact = initialPreview ? contact : undefined;
  const packageChoice = model.productFamily === "MK15" || model.productFamily === "MK24";
  useEffect(() => {
    const el = dialog.current,
      previous = document.activeElement;
    el?.showModal();
    return () => {
      el?.close();
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);
  const height = isMk06
    ? model.body[1]
    : Math.max(model.body[2], model.nutWidth ?? 0, model.collarDiameter ?? 0);
  const pinLength = model.pinLength ?? 0;
  const pins = mk06Pins(model, previewForm);
  const drawingUnit = Math.max(model.body[0], height) / 26;
  const drawingPad = model.shape === "smd" ? model.body[0] * 0.3 : 13;
  return (
    <dialog
      ref={dialog}
      className="sensor-card"
      aria-labelledby={titleId}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sc-shell">
        {/* Le bandeau de la fiche est toujours peint sur le dégradé sombre :
            il porte donc `immersive` pour que les jetons de texte y soient
            ceux du contexte sombre (§6, §8). */}
        <div className="sc-hero immersive">
          <div className="sc-brand">
            {/* §10 : la marque n'est jamais recomposée en texte. Fond sombre →
                version inversée, zone de protection conservée. */}
            <BrandLogo tone="reversed" height={44} />
          </div>
          <span className="sc-category">{t(model.category)}</span>
          <h2 id={titleId} className="t-title-s">
            {t(
              isSelectableSensor(model.id) ? sensorDisplayTitle(model.id, model.name) : model.name,
            )}
          </h2>
          <p>{t(model.description)}</p>
          {model.id !== "MK06-8" && <ContactOptions sensorId={model.id} />}
          {packageChoice && (
            <label className="mw-select-label">
              {t("Boîtier illustré")}
              <select
                value={previewForm}
                onChange={(event) => {
                  const next = sensorForForm(model.id, event.currentTarget.value as ContactForm);
                  if (next) {
                    setSelectedSize(next);
                    setVariant(0);
                  }
                }}
              >
                {productForms(model.id).map((f) => (
                  <option key={f} value={f}>
                    {contactLabel(f, t)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {isMk06 && isSelectableSensor(model.id) && (
            <label className="mw-select-label">
              {t("Taille du MK06")}
              <select
                aria-label={t("Taille du MK06")}
                value={model.id}
                onChange={(event) => {
                  setSelectedSize(event.target.value);
                  setVariant(0);
                  setChosenForm(undefined);
                }}
              >
                {SENSOR_CATALOG.filter((v) => v.productFamily === "MK06").map((v) => (
                  <option key={v.id} value={v.id}>
                    {msg("Taille {0}", [String(v.sizeVariant)])} · {formatMm(v.body[0])} mm
                  </option>
                ))}
              </select>
            </label>
          )}
          {model.id === "MK06-8" && (
            <label className="mw-select-label">
              {t("Forme du contact")}
              <select
                value={previewForm}
                aria-label={t("Forme du contact")}
                onChange={(e) => setChosenForm(e.target.value as ContactForm)}
              >
                {sensorForms(model.id).map((f) => (
                  <option key={f} value={f}>
                    {contactLabel(f, t)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {model.id === "MK18" ? (
            <div className="panel-block">
              <p>{t("Vue de l’embout : Ø 5 mm, un méplat à 4,6 mm")}</p>
              <svg
                viewBox="-4 -4 8 8"
                width="100"
                height="100"
                role="img"
                aria-label={t("Embout avec un méplat")}
              >
                <path
                  d={`${oneFlatProfile(model.body[1], model.body[2])
                    .map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`)
                    .join(" ")} Z`}
                  fill="currentColor"
                />
                <circle cx="0" cy="-0.7" r="0.35" fill="var(--surface)" />
                <circle cx="0" cy="0.7" r="0.35" fill="var(--surface)" />
              </svg>
            </div>
          ) : null}
          <div className="sc-drawing">
            <svg
              viewBox={`${-model.body[0] / 2 - drawingPad} ${-height / 2 - 6 * drawingUnit} ${model.body[0] + drawingPad * 2} ${height + pinLength + 18 * drawingUnit}`}
              role="img"
              aria-label={t(`Illustration du capteur ${model.name}`)}
            >
              <SensorPlan
                model={model}
                front={isMk06}
                form={previewForm}
                xray={xray}
                contact={liveContact ?? (previewForm === "B" ? "closed" : "open")}
              />
              <g
                stroke="var(--standex-blue)"
                strokeWidth={0.15 * drawingUnit}
                fill="var(--standex-blue)"
              >
                <path
                  d={`M${-model.body[0] / 2} ${height / 2 + pinLength + 2 * drawingUnit} v${3 * drawingUnit} h${model.body[0]} v${-3 * drawingUnit}`}
                  fill="none"
                />
                <text
                  x="0"
                  y={height / 2 + pinLength + 9 * drawingUnit}
                  textAnchor="middle"
                  stroke="none"
                  fontSize={model.body[0] * 0.06}
                >
                  {t(formatMm(model.body[0]))} mm
                </text>
              </g>
            </svg>
          </div>
          <button className="sc-xray" aria-pressed={xray} onClick={() => setXray(!xray)}>
            <Eye size={16} />
            {t("Voir les contacts")}
          </button>
          {xray && (
            <small className="sc-contact-note">
              {t(
                liveContact
                  ? "Contacts symboliques · état du montage"
                  : "Contacts symboliques · illustration",
              )}
            </small>
          )}
          <div className="sc-hero-size">
            <Ruler size={19} />
            <div>
              <small>{t("Dimensions du corps")}</small>
              <strong className="t-metric">{t(sizeLabel(model))}</strong>
            </div>
          </div>
          {specs && specs.strength !== model.description && (
            <div className="sc-strength">
              <Check size={18} />
              <span>{t(specs.strength)}</span>
            </div>
          )}
        </div>
        <div className="sc-content">
          <header>
            <div>
              <p className="mw-eyebrow">{t("Le produit en détail")}</p>
              <span>{t("Comprendre ses atouts. Préparer son intégration.")}</span>
            </div>
            <button
              className="mw-icon-button"
              aria-label={t("Fermer la carte produit")}
              onClick={onClose}
              autoFocus
            >
              <X />
            </button>
          </header>
          <nav className="sc-tabs" aria-label={t("Rubriques de la carte")}>
            {(
              [
                ["overview", "Essentiel"],
                ["electrical", t("Électrique")],
                ["integration", t("Intégration")],
              ] as const
            ).map(([id, label]) => (
              <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>
                {t(label)}
              </button>
            ))}
          </nav>
          {!specs ? (
            <div className="sc-panel">
              <h3>{t("Un reed pour apprendre")}</h3>
              <p>
                {t(
                  "Ce modèle est fictif. Ses dimensions servent à l'illustration ; il n'a pas de caractéristiques électriques commerciales.",
                )}
              </p>
            </div>
          ) : (
            <div className="sc-panel">
              {tab === "overview" && (
                <>
                  <div className="sc-feature-grid">
                    <article>
                      <Thermometer />
                      <small>{t("Température de fonctionnement")}</small>
                      <strong>
                        {t(formatMm(specs.temperatures[0]!.min))} →{" "}
                        {t(formatMm(specs.temperatures[0]!.max))} <em>°C</em>
                      </strong>
                      <span>{t(specs.temperatures[0]!.condition)}</span>
                    </article>
                    <article>
                      <Layers3 />
                      <small>{t("Boîtier")}</small>
                      <strong className="sc-material">{t(specs.material)}</strong>
                      <span data-testid="detail-housing-context">
                        {t(model.category)}
                        {model.shape === "threaded" && threadOf(model.id) !== null
                          ? ` · ${t("Filetage")} M${threadOf(model.id)}`
                          : ""}
                      </span>
                    </article>
                  </div>
                  <h3>
                    <Cable size={19} />
                    {t(isMk06 ? "Brochage" : "Connexion et câbles standards")}
                  </h3>
                  {isMk06 && model.pinPitch && model.pinDiameter ? (
                    <>
                      <p>
                        {msg("{0} broches · Ø {1} mm · entraxe extérieur {2} mm", [
                          pins.length,
                          formatMm(model.pinDiameter),
                          formatMm(model.pinPitch),
                        ])}
                      </p>
                      {part?.form === "C" && (
                        <p>
                          {t("Broches de gauche à droite, vue de face")} ·{" "}
                          {pins.map((pin) => pin.name).join(" – ")}
                        </p>
                      )}
                    </>
                  ) : (
                    <p>{t(specs.cableMaterial)}</p>
                  )}
                  {!!specs.cableLengths.length && (
                    <div className="sc-cable-pills">
                      {specs.cableLengths.map((n) => (
                        <span key={n}>{t(n >= 1000 ? formatMm(n / 1000) + " m" : n + " mm")}</span>
                      ))}
                    </div>
                  )}
                  {specs.cableNote && <p className="sc-note">{t(specs.cableNote)}</p>}
                  <button className="sc-more" onClick={() => setTab("electrical")}>
                    {t("Explorer les caractéristiques électriques")}
                    <ChevronRight size={17} />
                  </button>
                </>
              )}
              {tab === "electrical" && !rating && specs.electricalNote && (
                <p className="notice-info">{t(specs.electricalNote)}</p>
              )}
              {tab === "electrical" && rating && (
                <>
                  <h3>
                    <Zap size={19} />
                    {t("Le contact et ses limites")}
                  </h3>
                  {part ? (
                    <p className="sc-note">
                      {part.part} · {contactLabel(part.form, t)}
                    </p>
                  ) : (
                    <label className="sc-variant">
                      {t("Option électrique de la série")}
                      <select value={variant} onChange={(e) => setVariant(Number(e.target.value))}>
                        {ratings?.map((v, i) => (
                          <option key={v.model} value={i}>
                            {t(v.model)}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <div className="sc-ratings">
                    <article>
                      <strong>
                        {t(formatMm(rating.power))} <em>W</em>
                      </strong>
                      <span>{t("Puissance commutée max.")}</span>
                    </article>
                    <article>
                      <strong>
                        {t(formatMm(rating.voltage))} <em>V</em>
                      </strong>
                      <span>{t("Tension commutée max.")}</span>
                    </article>
                    <article>
                      <strong>
                        {t(formatMm(rating.switching))} <em>A</em>
                      </strong>
                      <span>{t("Courant commuté max.")}</span>
                    </article>
                    <article>
                      <strong>
                        {t(formatMm(rating.carry))} <em>A</em>
                      </strong>
                      <span>{t("Courant traversant max.")}</span>
                    </article>
                  </div>
                  <p className="sc-note">
                    {t(
                      "Respecter simultanément les limites de tension, de courant et de puissance. Les valeurs tension et courant s'entendent en continu ou en crête alternative, selon la fiche.",
                    )}
                  </p>
                  {specs.electricalNote && <p className="sc-note">{t(specs.electricalNote)}</p>}
                  {!part && (
                    <p className="sc-note">
                      {t(
                        "Options de série à vérifier pour la référence de commande exacte. Ce choix de consultation ne modifie pas le contact simulé du montage.",
                      )}
                    </p>
                  )}
                </>
              )}
              {tab === "integration" && (
                <>
                  <h3>
                    <Thermometer size={19} />
                    {t("Environnement d'utilisation")}
                  </h3>
                  <div className="sc-temperatures">
                    {specs.temperatures.map((v) => (
                      <div key={v.condition}>
                        <span>{t(v.condition)}</span>
                        <strong>
                          {t(formatMm(v.min))} → {t(formatMm(v.max))} °C
                        </strong>
                      </div>
                    ))}
                  </div>
                  {(() => {
                    const w = requestedRangeC
                      ? thermalWarning(model.id, requestedRangeC, part ?? null)
                      : null;
                    return requestedRangeC &&
                      (requestedRangeC.min !== null || requestedRangeC.max !== null) ? (
                      <p
                        className={w ? "notice-warning" : "notice-info"}
                        data-testid="detail-thermal"
                      >
                        {w
                          ? msg(w.text, [w.asked, documentedLabel(w, t)])
                          : t(
                              "Plage demandée couverte par toutes les conditions documentées ci-dessus. Ce n'est pas une qualification : référence et câble confirmés par Standex.",
                            )}{" "}
                        {part
                          ? part.part + " · " + part.revision
                          : msg("Source : fiche de série, révision {0}.", [specs.revision])}
                      </p>
                    ) : null;
                  })()}
                  <h3>
                    <Ruler size={19} />
                    {t("Préparer le montage")}
                  </h3>
                  <p>{t(specs.integration)}</p>
                  {model.note && model.note !== specs.integration && (
                    <p className="sc-note">{t(model.note)}</p>
                  )}
                  <p className="sc-note">
                    {t(
                      "Les dimensions décrivent le corps. Prévoir aussi les câbles, connexions, écrous, adaptateurs et dégagements de montage.",
                    )}
                  </p>
                </>
              )}
            </div>
          )}
          <div className="sc-actions">
            <ProductFiles
              key={model.id + previewForm}
              model={model}
              form={previewForm}
              part={part}
            />
            {onSelect && isSelectableSensor(model.id) && (
              <button className="mw-button" onClick={() => onSelect(model.id, part)}>
                {t("Utiliser ce capteur")}
                <ChevronRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
