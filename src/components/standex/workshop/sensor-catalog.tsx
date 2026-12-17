import { type ContactForm, contactCode, sensorForms } from "@/lib/standex/contact-forms";
import { mk06Query, mk06Part, partPdf, type Mk06Part } from "@/lib/standex/mk06";
import { ContactOptions } from "./contact-options";
import MagnetCatalog, { MagnetMaterialFilter, MagnetMaterialGuide } from "./magnet-catalog";
import { useEffect, useRef, useState } from "react";
import { Search, X, ArrowUpRight, Check } from "lucide-react";
import { sizeLabel, sensorDrawingSource, sensorDisplayTitle } from "@/lib/standex/sensor-catalog";
import { CATALOG_ALL, catalogContactFilter, documentedCount, filterCatalog } from "@/lib/standex/catalog-filters";
import SensorCard from "./sensor-card";
import { useLocale } from "@/lib/i18n/react";
import { msg, t } from "@/lib/i18n/core";
import { CandidateThumbnail } from "@/components/leadmagnet/candidate-thumbnail";
import { SensorPlan } from "./sensor-plan";
import "./workshop.css";

/** Filtres construits UNIQUEMENT sur des données réellement présentes dans le
 * catalogue. Une donnée absente reste « inconnu » : elle n'est jamais comptée
 * comme compatible. Aucun critère électrique, thermique ou d'étanchéité n'est
 * proposé ici : ces valeurs ne sont pas documentées modèle par modèle.
 *
 * IMPORTANT : la VALEUR de chaque option est canonique et stable (identifiant
 * ou catégorie brute du catalogue). Seul le libellé passe par t() au rendu :
 * sinon le filtre ne correspond plus à rien hors français, et changer de langue
 * viderait la liste. */
/* i18n-canonical : dictionnaire de libellés, traduits par t() au rendu. */
const CATEGORY_OPTIONS = [
  [CATALOG_ALL, "Tous"],
  ["Cylindrique", "Cylindrique"],
  ["À visser", "À visser"],
  ["À encastrer", "À encastrer"],
  ["CMS", "CMS"],
  ["THT", "THT"],
  ["Pédagogique", "Pédagogique"],
  ["Sur mesure", "Sur mesure"],
] as const;

/* i18n-canonical : dictionnaire de libellés, traduits par t() au rendu. */
const FIXING_OPTIONS = [
  [CATALOG_ALL, "Toutes les fixations"],
  ["screw", "Fixation par vis"],
  ["threaded", "Corps fileté"],
  ["pressfit", "À emmancher"],
  ["pushin", "Insertion dans un alésage"],
  ["pcb", "Report sur circuit imprimé"],
  ["unknown", "Fixation non documentée"],
] as const;

/* i18n-canonical : dictionnaire de libellés, traduits par t() au rendu. */
const WIRING_OPTIONS = [
  [CATALOG_ALL, "Tous les raccordements"],
  ["cable", "Sortie câble"],
  ["smd", "Broches CMS"],
  ["leads", "Pattes nues"],
  ["unknown", "Raccordement non documenté"],
] as const;

export default function SensorCatalog({
  selected,
  selectedForm,
  selectedSensitivity,
  inline = false,
  onSelect,
  onClose,
}: {
  selected: string;
  selectedForm?: ContactForm;
  selectedSensitivity?: string | undefined;
  inline?: boolean;
  onSelect: (id: string, part?: Mk06Part) => void;
  onClose: () => void;
}) {
  useLocale();
  const [productType, setProductType] = useState<"sensors" | "magnets">("sensors");
  const [material, setMaterial] = useState("");
  const [view, setView] = useState<"2d" | "3d">("3d");
  const Choice = inline ? "div" : "button";
  const [card, setCard] = useState<string | null>(null);
  const ref = useRef<HTMLDialogElement>(null),
    [query, setQuery] = useState(""),
    [category, setCategory] = useState(CATALOG_ALL),
    [fixing, setFixing] = useState(CATALOG_ALL),
    [wiring, setWiring] = useState(CATALOG_ALL),
    [maxLength, setMaxLength] = useState(""),
    [maxWidth, setMaxWidth] = useState(""),
    [maxHeight, setMaxHeight] = useState(""),
    [sameScale, setSameScale] = useState(false);
  useEffect(() => {
    if (inline) return;
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, [inline]);
  const matches = filterCatalog({
    query,
    category,
    fixing,
    wiring,
    maxLength,
    maxWidth,
    maxHeight,
  });
  const part = mk06Query(query);
  const filterForm = part?.form ?? catalogContactFilter(query);
  const previewForm = (id: string) =>
    filterForm ?? (id === selected ? selectedForm : undefined) ?? sensorForms(id)[0] ?? "A";
  const sensitivity = (id: string) => id === selected && !part &&
    (!filterForm || filterForm === selectedForm) ? selectedSensitivity : undefined;
  const previewPart = (id: string) => mk06Part(id, previewForm(id), sensitivity(id));
  const drawing = (sensor: (typeof matches)[number]) => {
    const ref = previewPart(sensor.id);
    return ref ? partPdf(ref) : sensorDrawingSource(sensor);
  };
  const list = matches.filter((s, i, all) => {
    if (!s.productFamily) return true;
    const current = all.find(v => v.id === selected && v.productFamily === s.productFamily);
    return current ? s.id === current.id : all.findIndex(v => v.productFamily === s.productFamily) === i;
  });
  const documented = documentedCount(list);
  const activeCount = [
    query.trim(),
    category !== CATALOG_ALL,
    fixing !== CATALOG_ALL,
    wiring !== CATALOG_ALL,
    maxLength,
    maxWidth,
    maxHeight,
  ].filter(Boolean).length;

  const resetFilters = () => {
    setQuery("");
    setCategory(CATALOG_ALL);
    setFixing(CATALOG_ALL);
    setWiring(CATALOG_ALL);
    setMaxLength("");
    setMaxWidth("");
    setMaxHeight("");
  };

  return (
    <dialog
      ref={ref}
      open={inline || undefined}
      className={inline ? "mw-catalog mw-catalog-page" : "mw-catalog"}
      aria-labelledby="catalog-title"
      onCancel={onClose}
      onClick={(e) => {
        if (!inline && e.target === e.currentTarget) onClose();
      }}
    >
      {card && (
        <SensorCard
          key={card}
          sensorId={card}
          form={previewForm(card)}
          sensitivity={sensitivity(card)}
          onClose={() => setCard(null)}
          onSelect={(id, choice) => {
            setCard(null);
            onSelect(id, choice);
          }}
        />
      )}
      <header className="mw-catalog-header" data-magnets={productType === "magnets"}>
        <div className="mw-catalog-heading">
          <p className="mw-eyebrow">{t("Choisir une forme et un format")}</p>
          <h2 id="catalog-title">{t("Catalogue")}</h2>
          <p className="mw-catalog-intro">
            {t("Capteurs et aimants Standex : formes, dimensions et matériaux.")}
          </p>
          <div className="mw-catalog-toolbar">
            <div
              className="mw-catalog-view"
              data-second={productType === "magnets"}
              role="group"
              aria-label={t("Catalogue")}
            >
              <button
                type="button"
                aria-pressed={productType === "sensors"}
                onClick={() => setProductType("sensors")}
              >
                {t("Capteurs")}
              </button>
              <button
                type="button"
                aria-pressed={productType === "magnets"}
                onClick={() => setProductType("magnets")}
              >
                {t("Aimants")}
              </button>
            </div>
            <div
              className="mw-catalog-view"
              data-second={view === "2d"}
              role="group"
              aria-label={t("Affichage")}
            >
              <button type="button" aria-pressed={view === "3d"} onClick={() => setView("3d")}>
                {t("Vue 3D")}
              </button>
              <button type="button" aria-pressed={view === "2d"} onClick={() => setView("2d")}>
                {t("Vue 2D")}
              </button>
            </div>
            <label className="mw-check mw-catalog-scale-toggle">
              <input
                type="checkbox"
                checked={sameScale}
                onChange={(e) => setSameScale(e.target.checked)}
              />
              {t("Même échelle")}
            </label>
          </div>
          {productType === "magnets" && (
            <MagnetMaterialFilter material={material} onChange={setMaterial} />
          )}
        </div>
        {productType === "magnets" && <MagnetMaterialGuide material={material} />}
        <button
          type="button"
          aria-label={t("Fermer le catalogue")}
          className="mw-icon-button mw-catalog-close"
          onClick={onClose}
        >
          <X />
        </button>
      </header>
      {productType === "magnets" ? (
        <MagnetCatalog view={view} sameScale={sameScale} material={material} />
      ) : (
        <>
          <div className="mw-catalog-tools">
            <label className="mw-catalog-search">
              <Search size={17} />
              <input
                autoFocus
                aria-label={t("Rechercher un capteur")}
                placeholder={t("Rechercher MK24, cylindrique, miniature…")}
                data-active={Boolean(query)}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <select
              aria-label={t("Filtrer les formats")}
              data-active={category !== CATALOG_ALL}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORY_OPTIONS.map(([value, label]) => (
                <option key={value} value={value}>
                  {t(label)}
                </option>
              ))}
            </select>
            <select
              aria-label={t("Filtrer par fixation")}
              data-active={fixing !== CATALOG_ALL}
              value={fixing}
              onChange={(e) => setFixing(e.target.value)}
            >
              {FIXING_OPTIONS.map(([value, label]) => (
                <option key={value} value={value}>
                  {t(label)}
                </option>
              ))}
            </select>
            <select
              aria-label={t("Filtrer par raccordement")}
              data-active={wiring !== CATALOG_ALL}
              value={wiring}
              onChange={(e) => setWiring(e.target.value)}
            >
              {WIRING_OPTIONS.map(([value, label]) => (
                <option key={value} value={value}>
                  {t(label)}
                </option>
              ))}
            </select>
            <label className="mw-catalog-size-filter">
              {t("Longueur max (mm)")}
              <input
                inputMode="decimal"
                aria-label={t("Longueur maximale en millimètres, terminaisons comprises")}
                data-active={Boolean(maxLength)}
                value={maxLength}
                onChange={(e) => setMaxLength(e.target.value)}
                placeholder="—"
              />
            </label>
            <label className="mw-catalog-size-filter">
              {t("Largeur max (mm)")}
              <input
                inputMode="decimal"
                aria-label={t("Largeur maximale du corps en millimètres")}
                data-active={Boolean(maxWidth)}
                value={maxWidth}
                onChange={(e) => setMaxWidth(e.target.value)}
                placeholder="—"
              />
            </label>
            <label className="mw-catalog-size-filter">
              {t("Hauteur max (mm)")}
              <input
                inputMode="decimal"
                aria-label={t("Hauteur maximale du corps en millimètres")}
                data-active={Boolean(maxHeight)}
                value={maxHeight}
                onChange={(e) => setMaxHeight(e.target.value)}
                placeholder="—"
              />
            </label>

            <button type="button" className="mw-secondary" onClick={resetFilters}>
              {t("Réinitialiser les filtres")}
            </button>
          </div>
          <p className="mw-catalog-count" role="status" aria-live="polite">
            {activeCount > 0 && (
              <strong className="mw-active-filter-count">
                {msg("{0} filtre(s) actif(s)", [String(activeCount)])} ·{" "}
              </strong>
            )}
            {msg("{0} capteur(s) documenté(s) affiché(s), plus l'option sur mesure.", [
              String(documented),
            ])}
          </p>
          <p className="mw-catalog-count">
            {t(
              "La longueur comparée inclut les terminaisons quand la fiche les cote (MK24-A-J : 5,5 mm avec ses connexions, et non 5 mm). Un champ laissé vide ne filtre rien : une cote non documentée n'est jamais ramenée à zéro.",
            )}
          </p>

          <div className="mw-catalog-list">
            {list.map((s) => (
              <article
                key={s.id}
                className={`${inline ? "surface" : "surface-interactive"} ${!inline && selected === s.id ? "selected" : ""}`}
              >
                <Choice
                  className="mw-catalog-choice"
                  {...(!inline
                    ? {
                        onClick: () => onSelect(s.id, filterForm ? previewPart(s.id) : undefined),
                        "aria-label": t(`Choisir ${s.name}`),
                        "aria-pressed": selected === s.id,
                      }
                    : {})}
                >
                  <div className="mw-catalog-drawing">
                    {view === "3d" ? (
                      <CandidateThumbnail
                        sensorId={s.id}
                        form={previewForm(s.id)}
                        livePreview={card === null}
                        fitToView={!sameScale}
                      />
                    ) : (
                      <svg
                        viewBox={
                          sameScale
                            ? "-34 -19 68 38"
                            : `${-s.body[0] / 2 - 9} ${-Math.max(s.body[2], s.nutWidth ?? 0) / 2 - 5} ${s.body[0] + 18} ${Math.max(s.body[2], s.nutWidth ?? 0) + 10}`
                        }
                        aria-hidden="true"
                      >
                        <g transform={s.id === "MK07" ? "rotate(180)" : undefined}>
                          <SensorPlan model={s} form={previewForm(s.id)} xray={false} />
                        </g>
                        {sameScale && (
                          <g stroke="#a3b2bd" strokeWidth={0.25}>
                            <path d="M-25 14 H25 M-25 13 V15 M25 13 V15" />
                          </g>
                        )}
                      </svg>
                    )}
                    {view === "2d" && sameScale && (
                      <span className="mw-catalog-scale t-caption">{t("50 mm")}</span>
                    )}
                  </div>
                  <div className="mw-catalog-name">
                    <strong className="t-title-s">{t(sensorDisplayTitle(s.id, s.name))}</strong>
                    {!inline && selected === s.id && <Check size={17} />}
                  </div>
                  <span className="mw-catalog-size t-metric">
                    {(s.productFamily === "MK15" || s.productFamily === "MK24") &&
                      <>{t("Boîtier illustré")} {contactCode(sensorForms(s.id)[0]!)} · </>}
                    {t(sizeLabel(s))}
                  </span>
                  <p>{t(s.description)}</p>
                  <ContactOptions sensorId={s.id} grouped={!part && !query.trim().toUpperCase().startsWith("MK06-")} />
                </Choice>
                <button className="mw-product-card-button" onClick={() => setCard(s.id)}>
                  {t("Découvrir ce capteur")}
                </button>
                {drawing(s) && (
                  <a href={drawing(s)!} target="_blank" rel="noreferrer">
                    {t("Consulter le plan Standex")}
                    <ArrowUpRight size={13} />
                  </a>
                )}
              </article>
            ))}
            {!documented && (
              <p className="mw-catalog-empty">
                {t(
                  "Aucun capteur documenté ne correspond à ces filtres. L'option sur mesure reste ouverte.",
                )}
              </p>
            )}
          </div>
        </>
      )}
      <footer>
        {t(
          "Les cotes décrivent le corps hors câbles, connexions et écrous. Les formes sont simplifiées d'après les plans ; les contacts internes sont symboliques. Sélectionner une forme ne valide pas sa portée d'activation.",
        )}
      </footer>
    </dialog>
  );
}
