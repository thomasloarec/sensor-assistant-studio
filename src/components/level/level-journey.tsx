import { BRACKET_NOTICE, hasIllustratedBracket } from "@/lib/level/presentation";
import { WorkshopOnboarding } from "@/components/leadmagnet/workshop-onboarding";
import { lazy, Suspense, useCallback, useEffect, useId, useImperativeHandle, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { Droplets, Play, Pause, Pencil, ChevronDown } from "lucide-react";
import { WorkspacePanelHeader } from "@/components/leadmagnet/workspace-panel";
import "@/components/standex/simulation-controls.css";
import { LevelProjectHeader } from "./level-project-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { NeedExamples } from "@/components/leadmagnet/need-examples";
import { SceneLoading } from "./scene-loading";
import { SENSOR_CHOICE_IMAGES } from "@/lib/level/choice-images";
import { IntakeTank } from "./intake-tank";
import { LevelNotice } from "./level-notice";
import { LevelMonitor } from "./level-monitor";
import { applyRemedy, configurationGuidance, horizontalAlternative, REMEDY_LABELS, type Remedy } from "@/lib/level/guidance";
import { intakeErrors, intakeKey, seedConfiguration } from "@/lib/level/intake";
import { cmValue, formatCm, dimensionFromCm, dimensionInCm, formatPercent, formatLevel, dimensionFromPercent, formatAnimatedNumber } from "@/lib/level/dimensions";
import { standardLengthsMm } from "@/lib/leadmagnet/cable-options";
import { levelDossier } from "@/lib/level/dossier";
import { levelAdjustmentsSchema, type LevelAdjustments } from "@/lib/level/custom-request";
import { LevelReviewFacts } from "./level-review-facts";
import { createDossier, type DesignDossier } from "@/lib/leadmagnet/dossier";
import { ProjectTitle } from "@/components/leadmagnet/project-title";
import { assessLevelProject } from "@/lib/level/requirements";
import { DEFAULT_TERMINATION, EMPTY_CONNECTOR_DRAFT, type Termination } from "@/lib/leadmagnet/connectors";
import { draftFromHousing, terminationFromHousing } from "@/lib/leadmagnet/connector-library";
import { getLocale, t } from "@/lib/i18n/core";
import { useLocale } from "@/lib/i18n/react";
import { architectureFamily, configurationIssues, contextErrors, FAMILY_LABELS,
  illustrativeReading, demonstrationMax, INITIAL_CONFIGURATION, INITIAL_CONTEXT, setPointCount, resizeTank, pointBounds, MAX_TANK_HEIGHT_MM,
  constrainPointLayout, minimumTankHeight, reachBounds, setReach, fitStemToPoints, setDetectionGoal, setMounting, isCompact, mountingDatum, proposedContactForm,
  type LevelConfiguration, type LevelContext } from "@/lib/level/configuration";
import { CableConnectionPanel, type CableLengthChoice, type ConnectorChoice } from "@/components/leadmagnet/cable-connection-panel";
import { ConnectorPreferenceFields } from "@/components/leadmagnet/connector-preference-fields";

import "./level.css";

const StandexReview = lazy(() => import("@/components/leadmagnet/design-space").then(module => ({default:module.DesignSpace})));
const LevelScene = lazy(() => import("./level-scene"));
type Stage = "choice" | "questions" | "configure" | "review" | "standex";

function Field({ label, children, hint, group = false }: { label: string; children: ReactNode; hint?: string; group?: boolean }) {
  const Tag = group ? "div" : "label";
  return <Tag className="lv-field"><span className="t-body font-semibold">{label}</span>{children}
    {hint ? <span className="t-caption text-muted-foreground">{hint}</span> : null}</Tag>;
}
function SelectField({ label, value, onChange, options, disabled = false }: {
  label: string; value: string; onChange: (value: string) => void; options: readonly (readonly [string, string])[]; disabled?: boolean;
}) {
  return <Field label={label}><span className="lv-select"><select aria-label={label} value={value} onChange={e => onChange(e.target.value)} disabled={disabled}>
    {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
  </select><ChevronDown size={18} aria-hidden="true" /></span></Field>;
}
function DimensionInput({ value, onChange, invalid, describedBy }: { value: string; onChange: (mm: string) => void; invalid?: boolean; describedBy?: string | undefined }) {
  const [draft, setDraft] = useState(dimensionInCm(value));
  useEffect(() => setDraft(dimensionInCm(value)), [value]);
  return <Input inputMode="decimal" value={draft} placeholder={t("À définir")} aria-invalid={invalid || undefined} aria-describedby={describedBy}
    onChange={e => { setDraft(e.target.value); onChange(dimensionFromCm(e.target.value)); }} />;
}
function PercentInput({ value, heightMm, label, onChange, commitOnBlur = false, describedBy }: { value: string; heightMm: number; label?: string; onChange: (mm: string) => void; commitOnBlur?: boolean; describedBy?: string | undefined }) {
  const formatted = value.trim() && Number.isFinite(Number(value)) ? formatPercent(Number(value), heightMm) : value;
  const [draft, setDraft] = useState(formatted);
  useEffect(() => setDraft(formatted), [value, heightMm, formatted]);
  const commit = () => {
    if (commitOnBlur && draft !== formatted) { onChange(dimensionFromPercent(draft, heightMm)); setDraft(formatted); }
  };
  return <Input inputMode="decimal" aria-label={label} aria-describedby={describedBy} disabled={!Number.isFinite(heightMm) || heightMm <= 0}
    placeholder={t("À définir")} value={draft} onFocus={e => e.target.select()}
    onChange={e => { setDraft(e.target.value); if (!commitOnBlur) onChange(dimensionFromPercent(e.target.value, heightMm)); }}
    onBlur={commit} onKeyDown={e => { if(e.key === "Enter") e.currentTarget.blur(); if(e.key === "Escape") setDraft(formatted); }} />;
}
function HeightInputs({ label, value, heightMm, onChange }: { label: string; value: string; heightMm: number; onChange: (mm: string) => void }) {
  return <div className="lv-two-fields">
    <Field label={label + " (cm)"}><DimensionInput value={value} onChange={onChange} /></Field>
    <Field label={label + " (%)"}><PercentInput value={value} heightMm={heightMm} onChange={onChange} /></Field>
  </div>;
}
export function RangeField({ label, value, min, max, step = 1, onChange, onManual, heightMm }: { label: string; value: number; min: number; max: number; step?: number; onChange: (value: number) => void; onManual?: (value: number) => string | void; heightMm?: number }) {
  const [draft, setDraft] = useState(formatCm(value));
  const [error, setError] = useState("");
  const errorId = useId();
  useEffect(() => { setDraft(formatCm(value)); setError(""); }, [value, min, max]);
  const accept = (raw: string) => {
    const next = Number(raw);
    if (!raw.trim() || !Number.isFinite(next) || next < min || next > max) {
      setError(t("Valeur conservée. Plage autorisée :") + " " + formatCm(min) + "–" + formatCm(max) + " cm" + (heightMm ? " (" + formatPercent(min,heightMm) + "–" + formatPercent(max,heightMm) + " %)" : "") + ". " + (heightMm ? t("P1 reste en bas, Pn en haut. Gardez assez de place pour les flotteurs.") : ""));
      setDraft(formatCm(value)); return;
    }
    if (next === value) { setError(""); setDraft(formatCm(value)); return; }
    const problem = onManual?.(next);
    if (problem) { setError(t(problem)); setDraft(formatCm(value)); return; }
    if (!onManual) onChange(next);
    setError(""); setDraft(formatCm(next));
  };
  return <div className="lv-field"><div className="lv-between"><span className="t-body font-semibold">{label}</span>
    <span className="lv-dimension"><Input className="t-metric" aria-label={label + " (cm)"} aria-describedby={error ? errorId : undefined} inputMode="decimal" value={draft}
      onFocus={e => e.target.select()} onChange={e => setDraft(e.target.value)} onBlur={() => accept(dimensionFromCm(draft))}
      onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") { setDraft(formatCm(value)); setError(""); } }} /><span className="t-body">cm</span></span></div>
    {heightMm ? <span className="lv-dimension lv-percent-input"><PercentInput label={label + " (%)"} value={String(value)} heightMm={heightMm} commitOnBlur describedBy={error ? errorId : undefined}
      onChange={accept} /><span className="t-body">%</span></span> : null}
    {error ? <p id={errorId} className="notice-warning t-caption" role="alert">{error}</p> : null}
    <input className="lv-range" type="range" aria-label={label} aria-valuetext={heightMm ? formatLevel(value,heightMm) : formatCm(value) + " cm"} min={cmValue(min)} max={cmValue(Math.max(min,max))} step={cmValue(step)} disabled={min >= max} value={cmValue(Math.max(min,Math.min(max,value)))} onChange={e => { const mm=Number(dimensionFromCm(e.target.value)); setDraft(formatCm(mm)); setError(""); onChange(mm); }} /></div>;
}

function Choice<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: readonly (readonly [T, string])[]; label: string }) {
  return <div className="lv-segment" role="group" aria-label={label}>{options.map(([id, text]) =>
    <button type="button" key={id} aria-pressed={value === id} onClick={() => onChange(id)}>{text}</button>)}</div>;
}
function ReviewFacts({ rows }: { rows: readonly (readonly [string, ReactNode])[] }) {
  return <dl className="review-facts mt-3">{rows.map(([label, value]) => <div className="review-fact" key={label}>
    <dt className="review-fact-label">{label}</dt><dd className="t-body">{value}</dd>
  </div>)}</dl>;
}
function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => { const q = window.matchMedia("(prefers-reduced-motion: reduce)"); const update = () => setReduced(q.matches);
    update(); q.addEventListener("change", update); return () => q.removeEventListener("change", update); }, []);
  return reduced;
}
export interface LevelJourneyEditor {
  editProject: () => void;
  editConfiguration: () => void;
  editCustomization: (description: string) => void;
}
export interface LevelJourneyProps {
  embedded?: boolean;
  active?: boolean;
  onClassic?: () => void;
  /** Return to the type choice without discarding the level draft. */
  choiceRequest?: number;
  /** Mount a new keyed journey when reopening another snapshot. The host keeps
   * the existing review mounted, including server identity, NDA and business. */
  initialDossier?: DesignDossier;
  reviewContent?: ReactNode;
  onDossierChange?: (dossier: DesignDossier) => void;
  editorRef?: Ref<LevelJourneyEditor>;
  hideHeader?: boolean;
  onConfigurationChange?: (open: boolean) => void;
  onCloseConfiguration?: () => void;
}
export default function LevelJourney({ embedded = false, active = true, onClassic, choiceRequest = 0, initialDossier, reviewContent, onDossierChange, editorRef, hideHeader = false, onConfigurationChange, onCloseConfiguration }: LevelJourneyProps) {
  useLocale();
  const [restored] = useState(() => initialDossier?.levelStudy ? structuredClone(initialDossier) : undefined);
  const study = restored?.levelStudy;
  const fluids = [["water", t("Eau")], ["oil", t("Huile")], ["other", t("Autre liquide")], ["unknown", t("À définir")]] as const;
  const stages: { id: Stage; label: string }[] = [{ id: "questions", label: t("Mon besoin") }, { id: "configure", label: t("Configuration") },
    { id: "review", label: t("Résultat") }, { id: "standex", label: t("Avec Standex") }];
  const [stage, setStage] = useState<Stage>(study ? "standex" : "choice");
  useEffect(() => {
    if (choiceRequest > 0) setStage("choice");
  }, [choiceRequest]);
  useEffect(() => { onConfigurationChange?.(stage === "configure"); }, [stage, onConfigurationChange]);
  useEffect(() => () => onConfigurationChange?.(false), [onConfigurationChange]);
  const [question, setQuestion] = useState(0);
  const [returnToConfig, setReturnToConfig] = useState(false);
  const [context, setContext] = useState<LevelContext>(study?.context ?? { ...INITIAL_CONTEXT });
  const [config, setConfig] = useState<LevelConfiguration>(study?.configuration ?? { ...INITIAL_CONFIGURATION, pointsMm: [...INITIAL_CONFIGURATION.pointsMm] });
  const [customRequest, setCustomRequest] = useState(Boolean(study?.customRequest));
  const [adjustments, setAdjustments] = useState<LevelAdjustments>(study?.customRequest?.adjustments ?? {});
  const [level, setLevel] = useState(study ? study.configuration.tankHeightMm / 2 : 50);
  const [playing, setPlaying] = useState(false);
  const [direction, setDirection] = useState<"up" | "down">("up");
  const [cableLength, setCableLength] = useState(restored?.cabling.lengthChoice === "custom_to_confirm" && study?.cableLengthMm ? String(study.cableLengthMm) : "");
  const [standardLength, setStandardLength] = useState(restored?.cabling.lengthChoice === "standard_to_confirm" && study?.cableLengthMm ? String(study.cableLengthMm) : "");
  const [termination, setTermination] = useState<Termination>(restored?.termination ?? DEFAULT_TERMINATION);
  const [lengthChoice, setLengthChoice] = useState<CableLengthChoice>(restored?.cabling.lengthChoice ?? "undecided");
  const [connectorChoice, setConnectorChoice] = useState<ConnectorChoice>(study?.connectorChoice ?? "undecided");
  const [connectorDraft, setConnectorDraft] = useState({ ...EMPTY_CONNECTOR_DRAFT });
  const [connectorError, setConnectorError] = useState<string | null>(null);
  const [projectTitle, setProjectTitle] = useState<string | null>(restored?.title ?? null);
  const [titleSource, setTitleSource] = useState<DesignDossier["titleSource"]>(restored?.titleSource);
  const acceptIdentity = useCallback((title:string, source:DesignDossier["titleSource"]) => {
    setProjectTitle(title); setTitleSource(source);
  }, []);
  const renameProject = (title:string) => acceptIdentity(title,"user");
  const [reviewBase] = useState(() => restored ?? createDossier(undefined,getLocale()));
  const [reviewStarted,setReviewStarted] = useState(Boolean(study));
  const reduced = useReducedMotion();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const controlsRef = useRef<HTMLElement>(null);
  const seededKey = useRef<string | null>(study ? intakeKey(study.context) : null);
  const assessment = assessLevelProject(context, config);
  const errors = contextErrors(context);
  const intakeProblems = intakeErrors(context);
  const questionProblems = question === 2 ? intakeErrors({ ...context, detectionGoal: "unknown" }) : intakeProblems;
  const cableInvalid = lengthChoice === "custom_to_confirm" && cableLength.trim() !== "" && (!Number.isFinite(Number(cableLength)) || Number(cableLength) <= 0);
  const cableErrorId = useId();
  const selected = customRequest ? null : assessment.selected;
  const family = selected?.family ?? architectureFamily(config);
  const issues = configurationIssues(config, family);
  const levelMax = demonstrationMax(config, family);
  const shownLevel = Math.min(level, levelMax);
  const reading = illustrativeReading(config, shownLevel, family);
  const signalAvailable = reading.usable && selected !== null && errors.length === 0;
  const specific = assessment.specific || issues.length > 0;
  const guidance = configurationGuidance(context, config, family);
  const horizontalOption = config.tankHeightMm >= 1000 && horizontalAlternative(context, config);
  const correctionRequired = assessment.requirements.some(issue => ["empty", "scope", "solid", "goal", "access"].includes(issue.id));
  const engineeringRequired = assessment.requirements.some(issue => !["empty", "scope", "solid", "goal", "access", "inferred"].includes(issue.id));
  const exposureReview = context.tank === "pressurised" || context.cableExposure === "wet";
  const visibleWarnings = [...assessment.requirements.map(issue => issue.message), ...(exposureReview ? selected?.reasons ?? [] : [])];
  const centralMessages = [...assessment.requirements.map(issue => issue.message), ...(guidance ? [guidance.message] : []), ...(!selected ? assessment.warnings : [])];
  const currentIndex = stages.findIndex(s => s.id === stage);
  const recordEdits = (patch: LevelAdjustments) => setAdjustments(previous => ({...previous,...patch}));
  const changeConfig = (patch: Partial<LevelConfiguration>, explicit: Partial<LevelConfiguration> = patch) => {
    setPlaying(false); setConfig(c => constrainPointLayout({ ...c, ...patch }));
    recordEdits(levelAdjustmentsSchema.parse(explicit));
  };
  const recordPoint = (index:number,value:number) => setAdjustments(previous => ({...previous,pointHeights:{...previous.pointHeights,[index]:value}}));
  const reseed = () => {
    const next = {...seedConfiguration(context), custom:config.custom, customDescription:config.customDescription};
    setConfig(next); setAdjustments({}); setLevel(next.tankHeightMm / 2); seededKey.current = intakeKey(context);
  };
  const changeContext = (patch: Partial<LevelContext>) => { setContext(c => ({ ...c, ...patch })); };
  const manualPoint = (index: number, value: number) => {
    const next = { ...config, pointsMm: config.pointsMm.map((p, i) => i === index ? value : p) };
    const fitted = config.count === 1 ? fitStemToPoints(next) : next;
    const problem = configurationIssues(fitted)[0];
    if (problem) return problem;
    setPlaying(false); setConfig(fitted); recordPoint(index,value); return undefined;
  };
  const go = (s: Stage) => {
    setPlaying(false);
    if (["configure","review","standex"].includes(s) && (errors.length || intakeProblems.length)) {
      setQuestion(errors.length ? 1 : intakeErrors({...context,detectionGoal:"unknown"}).length ? 2 : 3);
      setStage("questions"); return;
    }
    if (s === "standex" && cableInvalid) { setStage("review"); return; }
    if (["review","standex"].includes(s) && seededKey.current !== intakeKey(context)) {
      reseed();
    }
    setStage(s); if(s === "standex") setReviewStarted(true);
  };
  const openConfigurator = () => {
    if (intakeProblems.length) { setQuestion(intakeErrors({ ...context, detectionGoal: "unknown" }).length ? 2 : 3); go("questions"); return; }
    const key = intakeKey(context);
    if (seededKey.current !== key) {
      reseed();
    }
    go("configure");
  };
  const requestCustomization = () => {
    if (!errors.length && !intakeProblems.length && !cableInvalid) setCustomRequest(true);
    go("standex");
  };
  useImperativeHandle(editorRef, () => ({
    editProject: () => { setQuestion(0); setReturnToConfig(false); go("questions"); },
    editConfiguration: () => go("review"),
    editCustomization: customDescription => changeConfig({customDescription}),
  }));
  const resetSearch = () => {
    setPlaying(false); setContext({...INITIAL_CONTEXT});
    setConfig({...INITIAL_CONFIGURATION, pointsMm:[...INITIAL_CONFIGURATION.pointsMm]});
    setCustomRequest(false); setAdjustments({}); seededKey.current = null;
    setLevel(50); setDirection("up"); setCableLength(""); setStandardLength("");
    setLengthChoice("undecided"); setConnectorChoice("undecided"); setTermination(DEFAULT_TERMINATION);
    setConnectorDraft({...EMPTY_CONNECTOR_DRAFT}); setConnectorError(null);
    setQuestion(0); setReturnToConfig(false); setStage("questions");
  };
  const editNeed = () => { setReturnToConfig(false); setQuestion(0); go("questions"); };
  const classic = () => onClassic ? onClassic() : window.location.assign("/");
  const togglePlayback = () => {
    if (!playing && direction === "up" && level >= levelMax) setLevel(0);
    if (!playing && direction === "down" && level <= 0) setLevel(levelMax);
    setPlaying(v => !v);
  };

  useEffect(() => {
    if (!active) return;
    headingRef.current?.focus({ preventScroll: true });
    if (stage !== "configure") headingRef.current?.closest("main")?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [stage, question, active]);
  useEffect(() => { if (!active || reduced) setPlaying(false); }, [active, reduced]);
  useEffect(() => {
    if (stage === "configure" && guidance && controlsRef.current) controlsRef.current.scrollTop = 0;
  }, [stage, guidance?.message]);
  useEffect(() => {
    const pauseHidden = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener("visibilitychange", pauseHidden);
    return () => document.removeEventListener("visibilitychange", pauseHidden);
  }, []);
  useEffect(() => {
    if (!playing || reduced || !active || stage !== "configure") return;
    let request = 0, previous = 0;
    const tick = (now: number) => {
      if (!previous) previous = now;
      const elapsed = now - previous;
      if (elapsed >= 32) {
        previous = now;
        setLevel(current => {
          const next = Math.max(0, Math.min(levelMax, current + (direction === "up" ? 1 : -1) * elapsed * config.tankHeightMm / 12000));
          return next;
        });
      }
      request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [playing, reduced, active, stage, direction, config.tankHeightMm, levelMax]);
  useEffect(() => { setLevel(l => Math.min(l, levelMax)); }, [levelMax]);
  useEffect(() => { if ((direction === "up" && level >= levelMax) || (direction === "down" && level <= 0)) setPlaying(false); }, [level, direction, levelMax]);
  const editApplication = () => { setReturnToConfig(true); setQuestion(1); go("questions"); };
  const remedy = (action: Remedy) => {
    if (action === "liquid") { editApplication(); return; }
    if (action === "custom") { go("standex"); return; }
    setPlaying(false);
    const next = applyRemedy(config, action);
    setLevel(l => Math.min(next.tankHeightMm, l * next.tankHeightMm / config.tankHeightMm));
    setConfig(next);
    // Choosing a remedy explicitly accepts its changed values, unlike automatic fitting.
    const changed = Object.fromEntries(Object.entries(next).filter(([key,value]) => JSON.stringify(value) !== JSON.stringify(config[key as keyof LevelConfiguration])));
    recordEdits(levelAdjustmentsSchema.parse(changed));
    if (changed['pointsMm']) setAdjustments(previous=>({...previous,pointHeights:Object.fromEntries(next.pointsMm.map((value,index)=>[index,value]))}));
  };
  const returnFromLiquid = returnToConfig && question === 1;
  const advanceQuestion = () => {
    if (returnFromLiquid || question === 3) { setReturnToConfig(false); openConfigurator(); }
    else setQuestion(q => q + 1);
  };
  const productName = config.custom ? t("Forme spécifique") : selected?.family ?? t("Configuration à étudier");
  const productDescription = config.custom ? config.customDescription || t("À définir") : selected ? t(FAMILY_LABELS[selected.family]) : t("Votre besoin reste conservé. Décrivez les contraintes pour préparer l’étude avec Standex.");
  const standardLengths = selected ? standardLengthsMm(selected.family) : [];
  const chosenLength = lengthChoice === "custom_to_confirm" ? cableLength : lengthChoice === "standard_to_confirm" && (customRequest || standardLengths.includes(Number(standardLength))) ? standardLength : "";
  const cablePanel = <CableConnectionPanel lengthChoice={lengthChoice}
    onLengthChoice={choice => { setLengthChoice(choice); }}
    lengthFields={<>
      {lengthChoice === "standard_to_confirm" ? <div className="mt-3">{customRequest ? <p className="t-body">{t("Câble")} : {standardLength ? formatCm(Number(standardLength)) + " cm" : t("À définir")}</p> : <SelectField label={t("Longueurs standard documentées")} value={chosenLength} onChange={setStandardLength} options={[["",t("À définir")],...standardLengths.map(mm => [String(mm),formatCm(mm) + " cm"] as const)]} />}<p className="t-caption mt-2">{t(customRequest ? "Longueur souhaitée, à confirmer avec Standex." : standardLengths.length ? "Selon la version du capteur, à confirmer par Standex." : "Aucune longueur standard documentée pour cette gamme. À définir avec Standex.")}</p></div> : null}
      {lengthChoice === "custom_to_confirm" ? <div className="mt-3"><Field label={t("Longueur sur mesure (cm)")}><DimensionInput value={cableLength} onChange={value => {setCableLength(value);}} invalid={cableInvalid} describedBy={cableInvalid ? cableErrorId : undefined} /></Field>
        {cableInvalid ? <p id={cableErrorId} className="notice-danger t-body" role="alert">{t("Saisissez une longueur positive ou laissez ce point à définir.")}</p> : null}</div> : null}
    </>}
    connectorChoice={connectorChoice} onConnectorChoice={choice => { setConnectorChoice(choice); setConnectorError(null); if(choice === "bare") setTermination(DEFAULT_TERMINATION); }}
    connectorFields={connectorChoice === "preference" ? <ConnectorPreferenceFields termination={termination} draft={connectorDraft} error={connectorError}
      onDraft={setConnectorDraft} onError={setConnectorError} onTermination={value => {setTermination(value);}}
      onSelect={housing => {setTermination(terminationFromHousing(housing));setConnectorDraft(d => draftFromHousing(housing,d));setConnectorError(null);}} /> : null}>
    {config.orientation === "horizontal" && config.count > 1 ? <p className="t-caption">{t("Ces options de câble et de connexion s’appliquent à chaque capteur.")}</p> : null}
  </CableConnectionPanel>;

  const reviewDossier = useMemo(() => levelDossier({...reviewBase,titleSource},context,config,{
    lengthChoice,lengthMm:chosenLength && !cableInvalid ? Number(chosenLength) : null,connectorChoice,termination,
  },projectTitle ?? t("Nouveau projet"),customRequest?{adjustments}:undefined),[reviewBase,context,config,lengthChoice,chosenLength,cableInvalid,connectorChoice,termination,projectTitle,titleSource,customRequest,adjustments]);
  const previousReview = useRef(reviewDossier);
  useEffect(() => {
    // Navigation alone must not rewrite a restored snapshot or its baseline.
    if (previousReview.current === reviewDossier) return;
    previousReview.current = reviewDossier;
    onDossierChange?.(reviewDossier);
  }, [reviewDossier,onDossierChange]);
  const scene = (productOnly = false) => <Suspense fallback={<SceneLoading />}>
    {active ? <LevelScene configuration={config} family={family} material={selected?.material === "to_define" ? family === "LS03" ? "PA" : "PP" : selected?.material ?? "PP"} levelMm={shownLevel} oil={context.fluid === "oil"} productOnly={productOnly} interactive={!productOnly} /> : null}
  </Suspense>;

  return <div className={`lv-journey${embedded ? " lv-embedded" : ""}${stage === "configure" ? " lv-config-active" : ""}`} data-readable>
    {stage === "configure" ? <WorkspacePanelHeader title={t("Configuration")} languagePicker bare backLabel={t("Retour à mon besoin")} onBack={editNeed} onClose={onCloseConfiguration ?? editNeed} /> : hideHeader ? null : !embedded ? <LevelProjectHeader title={projectTitle ?? t("Nouveau projet")} onRename={renameProject} onChoice={() => go("choice")} onClassic={classic} /> :
      <div className="lv-topbar"><ProjectTitle title={projectTitle ?? t("Nouveau projet")} onRename={renameProject} /></div>}
    {stage !== "choice" && stage !== "configure" ? <div className="project-stepper-bar lv-stepper-bar project-stepper-sticky"><nav className={`project-stepper project-stepper-${currentIndex} lv-project-stepper`} aria-label={t("Étapes du projet de niveau")}>
      <span className="project-stepper-thumb" aria-hidden="true" />
      {stages.map((s, i) => <button type="button" key={s.id} aria-label={`${i + 1}. ${s.label}`} aria-current={stage === s.id ? "step" : undefined}
        onClick={() => { if (s.id === "questions") { setQuestion(0); setReturnToConfig(false); } if (s.id === "configure") openConfigurator(); else go(s.id); }}
        className={`relative z-10 min-h-11 bg-transparent px-4 py-3 text-left transition-colors duration-[var(--d-base)] ${stage === s.id ? "text-[var(--heading)]" : "text-[var(--muted-foreground)]"}`}>
        <span className="project-stepper-content flex min-w-0 items-center gap-2 text-base font-semibold">
          <span className={`standex-bar !h-3 !w-1 transition-opacity duration-[var(--d-base)] ${stage === s.id ? "opacity-100" : "opacity-25"}`} aria-hidden="true" />
          <span className={`project-stepper-label${s.id === "configure" ? " lv-step-full" : ""}`}>{i + 1}. {s.label}</span>
          {s.id === "configure" ? <span className="project-stepper-label lv-step-short" aria-hidden="true">{i + 1}. {t("Réglages")}</span> : null}
        </span>
      </button>)}
    </nav></div> : null}
    {stage === "questions" ? <div className="lv-topbar">
      <button type="button" className="text-link t-caption" onClick={() => go("choice")}>{t("Types de capteurs")}</button>
    </div> : null}

    {stage === "choice" ? <main className="lv-intro">
      <p className="t-label">{t("Votre projet")}</p>
      <h1 className="t-display-m" ref={headingRef} tabIndex={-1}>{t("Que souhaitez-vous détecter ?")}</h1>
      <p className="t-body-l text-muted-foreground">{t("Deux situations, un parcours adapté à votre application.")}</p>
      <div className="lv-choice-grid">
        <section className="lv-type-card">
          <div className="lv-type-picture" aria-hidden="true"><img src={SENSOR_CHOICE_IMAGES.position} alt="" width={1056} height={640} loading="eager" decoding="async" fetchPriority="high" /></div>
          <div className="lv-type-copy"><p className="t-label">{t("Capteur de position")}</p><h2 className="t-title-l">{t("Position et mouvement")}</h2>
            <p className="t-body">{t("Repérer une ouverture, une présence ou le déplacement d’une pièce.")}</p>
            <Button onClick={classic}>{t("Configurer un capteur de position")}</Button></div>
        </section>
        <section className="lv-type-card">
          <div className="lv-type-picture"><img src={SENSOR_CHOICE_IMAGES.float} alt={t("Capteur à flotteur dans une cuve")} width={1056} height={640} loading="eager" decoding="async" fetchPriority="high" /></div>
          <div className="lv-type-copy"><p className="t-label">{t("Capteur à flotteur")}</p><h2 className="t-title-l">{t("Niveau de liquide")}</h2>
            <p className="t-body">{t("Détecter un niveau haut ou bas, plusieurs seuils ou suivre la hauteur du liquide.")}</p>
            <Button onClick={() => { setQuestion(0); setReturnToConfig(false); go("questions"); }}>{t("Configurer un capteur de niveau")}</Button></div>
        </section>
      </div>
    </main> : null}

    {stage === "questions" ? <main className="lv-question-main">
      <Button variant="ghost" onClick={resetSearch}>{t("Réinitialiser ma recherche")}</Button>
      <section className="questionnaire-card" aria-labelledby="level-question-title">
        <div className="questionnaire-meta"><p className="questionnaire-count t-caption">{t("Question")} {question + 1} {t("sur")} 4</p>
          <p className="questionnaire-category t-label">{t(["L’application", "Le liquide", "La cuve", "La détection"][question]!)}</p></div>
        <div className="questionnaire-progress" aria-hidden="true"><div style={{ width: `${(question + 1) / 4 * 100}%` }} /></div>
        <h1 id="level-question-title" className="t-title-l mt-5" ref={headingRef} tabIndex={-1}>
          {t(["Dans quel équipement, et pour quoi faire ?", "Quel liquide, à quelles températures ?", "Dans quelles conditions le capteur sera-t-il installé ?", "Quel niveau faut-il détecter ?"][question]!)}</h1>
        <div className="questionnaire-grid mt-6">
          <div className="questionnaire-answer lv-fields">
            {question === 0 ? <Field label={t("Votre application")}><Textarea rows={4} value={context.purpose}
              placeholder={t("Décrivez la machine, la cuve ou le réservoir, et l’action attendue.")}
              onChange={e => changeContext({ purpose: e.target.value })} /></Field> : question === 1 ? <>
              <SelectField label={t("Liquide")} value={context.fluid} options={fluids} onChange={v => changeContext({ fluid: v as LevelContext["fluid"] })} />
              {context.fluid !== "unknown" ? <Field label={context.fluid === "water" ? t("Type d’eau et éventuels additifs") : t("Nom ou référence du liquide")} hint={t("Facultatif")}>
                <Input value={context.fluidName} placeholder={context.fluid === "water" ? t("Eau du réseau, condensats, eau glycolée…") : t("Référence, composition…")} onChange={e => changeContext({ fluidName: e.target.value })} />
              </Field> : null}
              {["oil", "other"].includes(context.fluid) ? <Field label={t("Densité du liquide")} hint={t("Facultatif : indiquez la valeur, l’unité et, si connue, la température de référence.")}>
                <Input value={context.fluidDensity ?? ""} onChange={e => changeContext({ fluidDensity: e.target.value })} />
              </Field> : null}
              <div className="lv-two-fields"><Field label={t("Température minimale (°C)")}><Input type="number" value={context.temperatureMin} placeholder={t("À définir")} onChange={e => changeContext({ temperatureMin: e.target.value })} /></Field>
                <Field label={t("Température maximale (°C)")}><Input type="number" value={context.temperatureMax} placeholder={t("À définir")} onChange={e => changeContext({ temperatureMax: e.target.value })} /></Field></div>
              {errors.map(e => <p key={e} className="notice-danger t-body" role="alert">{t(e)}</p>)}
            </> : question === 2 ? <>
              <SelectField label={t("Accès pour installer le capteur")} value={context.mountingAccess} onChange={v => changeContext({ mountingAccess: v as LevelContext["mountingAccess"] })}
                options={[["unknown", t("À définir")], ["free", t("Position de fixation libre")], ["top", t("Ouverture imposée en haut")], ["side", t("Accès par une paroi latérale")], ["bottom", t("Insertion par le fond")]]} />
              <SelectField label={t("Type de fixation du capteur")} value={context.mountingMethod ?? "unknown"} onChange={v => changeContext({ mountingMethod: v as LevelContext["mountingMethod"] })}
                options={[["unknown", t("À définir")], ["push_in", t("Par insertion (push-in)")], ["threaded", t("Filetée")], ["flanged", t("Par bride")], ["other", t("Autre")]]} />
              <Field label={t("Hauteur utile de la cuve (cm)")} hint={t("Du fond au niveau maximal du liquide. Les décimales sont acceptées, par exemple : 20,5 cm.")}><DimensionInput value={context.tankHeight} onChange={tankHeight => changeContext({ tankHeight })} /></Field>
              <Field label={t("Contraintes à connaître")} hint={t("Facultatif")}><Textarea rows={3} value={context.constraints} onChange={e => changeContext({ constraints: e.target.value })}
                placeholder={t("Accès uniquement par le haut, nettoyage, liquide agité, espace étroit…")} /></Field>
              <details className="lv-details"><summary>{t("Pression et immersion")}</summary><div className="lv-fields mt-4">
              <SelectField label={t("Cuve")} value={context.tank} onChange={v => changeContext({ tank: v as LevelContext["tank"] })}
                options={[["unknown", t("À définir")], ["vented", t("À pression atmosphérique")], ["pressurised", t("Sous pression ou sous vide")]]} />
              {context.tank === "pressurised" ? <Field label={t("Pression ou vide annoncé")} hint={t("Facultatif : indiquez la valeur et l’unité, par exemple 10 bar relatifs ou −0,5 bar relatif.")}>
                <Input value={context.pressure ?? ""} placeholder={t("À définir")} onChange={event => changeContext({pressure:event.target.value})} />
              </Field> : null}
              <SelectField label={t("Immersion du corps du capteur")} value={context.bodyExposure} onChange={v => changeContext({ bodyExposure: v as LevelContext["bodyExposure"] })}
                options={[["unknown", t("À définir")], ["permanent", t("En permanence")], ["intermittent", t("Par intermittence")]]} />
              <SelectField label={t("Sortie de câble et câble")} value={context.cableExposure} onChange={v => changeContext({ cableExposure: v as LevelContext["cableExposure"] })}
                options={[["unknown", t("À définir")], ["dry", t("Restent hors du liquide")], ["wet", t("Seront immergés, même occasionnellement")]]} />
              </div></details>
            </> : <>
              <SelectField label={t("Niveau à détecter")} value={context.detectionGoal} onChange={v => changeContext({ detectionGoal: v as LevelContext["detectionGoal"] })}
                options={[["unknown", t("À définir")], ["high", t("Un niveau haut")], ["low", t("Un niveau bas")], ["multiple", t("Plusieurs niveaux")], ["continuous", t("Suivre le niveau en continu")]]} />
              {["high", "low"].includes(context.detectionGoal) ? <p className="t-caption">{t("Une position adaptée au montage sera proposée. Vous pourrez l’ajuster dans le configurateur.")}</p> : null}
              {context.detectionGoal === "multiple" ? <>
                <SelectField label={t("Combien de niveaux faut-il détecter ?")} value={String(context.detectionCount ?? 2)}
                  onChange={v => changeContext({detectionCount:Number(v), detectionHeights:(context.detectionHeights ?? []).slice(0,Number(v))})}
                  options={Array.from({length:11},(_,i)=>[String(i+2),String(i+2)] as const)} />
                <p className="t-caption">{t("Du haut vers le bas, comme dans la cuve. P1 reste le point le plus bas. Les champs vides recevront une proposition.")}</p>
                {Array.from({length:context.detectionCount ?? 2},(_,i)=>i).reverse().map(i=><div key={i} id={`lv-intake-point-${i}`} className="lv-point-entry"><p className="t-caption text-primary">{t(i === 0 ? "Niveau bas" : i === (context.detectionCount ?? 2)-1 ? "Niveau haut" : "Niveau intermédiaire")}</p><HeightInputs label={`${t("Point")} ${i+1}`} value={context.detectionHeights?.[i] ?? ""} heightMm={Number(context.tankHeight)}
                  onChange={value => changeContext({detectionHeights:Array.from({length:context.detectionCount ?? 2},(_,index)=>index===i ? value : context.detectionHeights?.[index] ?? "")})} /></div>)}
              </> : null}
              {context.detectionGoal === "multiple" ? <p className="t-caption text-muted-foreground">{t(context.tankHeight.trim() ? "Le pourcentage décrit la hauteur depuis le fond de la cuve, pas le volume de liquide." : "Renseignez la hauteur de cuve pour utiliser les pourcentages.")}</p> : null}
              {questionProblems.map(e => <p key={e} className="notice-danger t-body" role="alert">{t(e)}</p>)}
            </>}
            {question === 2 ? questionProblems.map(e => <p key={e} className="notice-danger t-body" role="alert">{t(e)}</p>) : null}
          </div>
          {question < 3 || context.detectionGoal === "multiple" ? <aside className="questionnaire-examples">
            {question === 3 && context.detectionGoal === "multiple" ? <IntakeTank context={context} onSelect={i => document.getElementById(`lv-intake-point-${i}`)?.querySelector("input")?.focus()} /> : null}
            {question < 3 ? <NeedExamples key={question} questionKey={["level_application", "level_liquid", "level_installation"][question]!} /> : null}
          </aside> : null}
        </div>
        <div className="questionnaire-navigation lv-question-nav">
          <Button variant="ghost" onClick={() => question > 0 ? setQuestion(q => q - 1) : go("choice")}>{t("Précédent")}</Button>
          <Button variant="secondary" onClick={advanceQuestion} disabled={(question === 1 && errors.length > 0) || (question >= 2 && questionProblems.length > 0)}>{t("À préciser plus tard")}</Button>
          <Button size="lg" disabled={(question === 1 && errors.length > 0) || (question >= 2 && questionProblems.length > 0)} onClick={advanceQuestion}>
            {t(returnFromLiquid ? "Revenir au configurateur" : question === 3 ? "Ouvrir le configurateur" : "Continuer")}</Button>
        </div>
      </section>
    </main> : null}

    {visibleWarnings.length > 0 && (stage === "review" || stage === "standex") ? <div className="lv-review-main lv-requirements">
      <LevelNotice title={t(correctionRequired ? "Points à préciser" : "À revoir avec Standex")} messages={visibleWarnings.map(message => t(message))}>
        {correctionRequired ? <Button variant="secondary" onClick={editNeed}>{t("Modifier le besoin")}</Button> : null}
        {(engineeringRequired || exposureReview) && stage !== "standex" ? <Button onClick={() => go("standex")}>{t("Revoir avec Standex")}</Button> : null}
      </LevelNotice>
    </div> : null}
    {stage === "configure" ? <section className="immersive lv-config-workspace simulation-workspace">
    {visibleWarnings.length > 0 && signalAvailable ? <div className="lv-review-main lv-requirements">
      <LevelNotice collapsible title={t(correctionRequired ? "Points à préciser" : "À revoir avec Standex")} messages={visibleWarnings.map(message => t(message))}>
        {correctionRequired ? <Button variant="secondary" onClick={editNeed}>{t("Modifier le besoin")}</Button> : null}
        {(engineeringRequired || exposureReview) ? <Button onClick={() => go("standex")}>{t("Revoir avec Standex")}</Button> : null}
      </LevelNotice>
    </div> : null}
    <main className="lv-config-main">
      <h1 className="sr-only" tabIndex={-1} ref={headingRef}>{t("Configuration")}</h1>
      <div className="lv-config-grid">
        <div className="lv-config-actions simulation-actions">
          <WorkshopOnboarding variant="level" active={active} onOpen={() => setPlaying(false)} />
          <button type="button" className="simulation-button simulation-run" aria-pressed={playing} disabled={reduced || !signalAvailable} onClick={togglePlayback}>{playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}{t(playing ? "Pause" : "Lancer la simulation")}</button>
          <button type="button" className="simulation-button lv-continue" onClick={() => go(specific ? "standex" : "review")}>{t(specific ? "Revoir avec Standex" : "Continuer vers le résultat")}</button>
        </div>

        <section className="lv-visual-column" aria-label={t("Simulation du niveau de liquide")}>
          <div className="lv-visual surface">
            <div className="lv-canvas" role="group" aria-label={t("Cuve, liquide et flotteurs mobiles")}>{signalAvailable ? scene() :
              <div className="lv-empty">
                <LevelNotice title={t(correctionRequired ? "Points à préciser" : "Une configuration à étudier")} messages={centralMessages.length ? centralMessages.map(message => t(message)) : [t("Votre besoin reste conservé. Décrivez les contraintes pour préparer l’étude avec Standex.")]}>
                  {correctionRequired ? <Button variant="secondary" onClick={editNeed}>{t("Modifier le besoin")}</Button> : null}
                  {!correctionRequired ? <Button onClick={() => go("standex")}>{t("Revoir avec Standex")}</Button> : null}
                  {guidance?.actions.filter(action => action !== "custom").map(action => <Button key={action} variant="secondary" onClick={() => remedy(action)}>{t(REMEDY_LABELS[action])}</Button>)}
                </LevelNotice>
              </div>}</div>
            {signalAvailable && hasIllustratedBracket(config) ? <p className="notice-info t-caption m-3" role="note">{t(BRACKET_NOTICE)}</p> : null}
            {signalAvailable ? <div className="lv-playback">
              <div className="lv-between lv-playback-reading"><h2 className="t-title-s">{t("Faire varier le liquide")}</h2><output className="t-metric t-body lv-live-reading"><span><span className="lv-live-number">{formatAnimatedNumber(cmValue(Math.round(shownLevel)))}</span> cm</span><span aria-hidden="true">·</span><span><span className="lv-live-number">{formatAnimatedNumber(shownLevel / config.tankHeightMm * 100)}</span> %</span></output></div>
              <input type="range" className="lv-range" aria-label={t("Hauteur du liquide")} aria-valuetext={formatLevel(shownLevel,config.tankHeightMm)} min={0} max={cmValue(levelMax)} value={cmValue(shownLevel)} step={.01} onChange={e => { setPlaying(false); setLevel(Math.min(levelMax,Number(dimensionFromCm(e.target.value)))); }} />
              <div className="lv-play-actions"><Choice label={t("Sens de variation")} value={direction} onChange={d => { setPlaying(false); setDirection(d); }} options={[["up", t("Remplissage")], ["down", t("Vidange")]]} />
                <details className="lv-preview-details lv-details"><summary>{t("À propos de l’aperçu")}</summary>
                  <div className="lv-preview-notes">
                    <p className="t-caption">{t("Vue en coupe · enveloppes reconstruites d’après les fiches")}</p>
                    <p className="t-caption">{t(family === "LS05" ? "Gabarit illustré : tige Ø1,2 cm, flotteur Ø3,2 cm. La cuve se poursuit à droite." : "Vue partielle de la cuve, qui se poursuit à droite. Utilisez le zoom pour examiner le capteur.")}</p>
                    {config.orientation === "vertical" && config.mounting !== "bottom" ? <p className="t-caption">{t("La démonstration s’arrête au plan de fixation du capteur, avant le raccordement du câble. Ce n’est pas une limite de remplissage de votre cuve.")}</p> : null}
                    <p className="t-caption">{t("Le pourcentage décrit la hauteur depuis le fond de la cuve, pas le volume de liquide.")}</p>
                  </div>
                </details></div>
              {reduced ? <p className="t-caption">{t("Mouvements réduits : utilisez le curseur pour changer le niveau.")}</p> : null}
            </div> : null}
          </div>
        </section>
        <div className="lv-result-column">
          <LevelMonitor configuration={config} family={family} level={shownLevel} available={signalAvailable} candidate={selected !== null} />
        </div>
        <aside ref={controlsRef} className="lv-controls panel-block" tabIndex={0} aria-label={t("Votre configuration")}>
          <h2 className="t-title-s">{t("Votre configuration")}</h2>
          {context.tankHeight === "" || context.detectionGoal === "unknown" ? <p className="t-caption text-muted-foreground">{t("Les informations encore inconnues utilisent une première proposition modifiable ci-dessous.")}</p> : null}
          <Choice label={t("Mode de détection")} value={config.mode} onChange={mode => changeConfig(fitStemToPoints({ ...config, mode }),{mode})} options={[["points", t("Par points")], ["continuous", t("En continu")]]} />
          <Field group label={t("Orientation")}><Choice label={t("Orientation")} value={config.orientation} onChange={orientation => changeConfig({ orientation })}
            options={[["vertical", t("Verticale")], ["horizontal", t("Horizontale")]]} /></Field>
          {config.orientation === "horizontal" && config.mode === "points" && config.count > 1 ? <p className="notice-info t-body">{config.count} {t("capteurs horizontaux : un à chaque point. Prévoir un accès latéral à chaque hauteur.")}</p> : null}
          {horizontalOption && !guidance ? <div className="notice-info t-body"><p>{t("Ces niveaux peuvent être détectés séparément par des capteurs horizontaux. Prévoir un accès latéral à chaque hauteur.")}</p><Button variant="secondary" className="mt-3" onClick={() => remedy("horizontal_array")}>{t(REMEDY_LABELS.horizontal_array)}</Button></div> : null}
          {config.orientation === "vertical" ? <>
            <SelectField label={t("Fixation dans la cuve")} value={config.mounting} onChange={v => changeConfig(setMounting(config, v as LevelConfiguration["mounting"]),{mounting:v as LevelConfiguration["mounting"]})}
              options={[["support", t("Capteur droit, hauteur de fixation libre")], ["top", t("Ouverture imposée en haut")], ["bottom", t("Insertion par le fond")]]} />
            <p className="t-caption text-muted-foreground">{config.mounting === "support" ? <>{t("Fixation proposée à")} {formatLevel(mountingDatum(config),config.tankHeightMm)}. {t("Le capteur reste droit. Déplacez le point pour ajuster sa position.")}</> : t(config.mounting === "bottom" ? "Le capteur est retourné. Cette construction et sa logique de contact sont à confirmer avec Standex." : "La fixation reste en haut ; la tige rejoint la zone à détecter.")}</p>
          </> : null}
          <RangeField label={t("Hauteur utile de la cuve")} value={config.tankHeightMm} min={minimumTankHeight(config)} max={MAX_TANK_HEIGHT_MM} step={1} onChange={height => {
            setPlaying(false);
            setLevel(l => l * height / config.tankHeightMm); setConfig(c => constrainPointLayout(resizeTank(c, height))); recordEdits({tankHeightMm:height});
          }} />
          <p className="t-caption text-muted-foreground">{t("Changer la hauteur recale les points et le montage ; les dimensions des flotteurs restent fixes.")}</p>
          {config.orientation === "vertical" ? <><RangeField label={t("Longueur souhaitée sous fixation")} value={config.reachMm} {...reachBounds(config)} step={0.5} onChange={reachMm => changeConfig(setReach(config, reachMm),{reachMm})} />
            <p className="t-caption text-muted-foreground">{t("La longueur de tige oriente la famille : plastique jusqu’à 25 cm, inox jusqu’à 150 cm. Le liquide et la température peuvent imposer l’inox.")}</p></> : null}
          {config.mode === "points" ? <SelectField label={t("Points de détection souhaités")} value={String(config.count)} onChange={v => { setPlaying(false); setConfig(c => constrainPointLayout(setPointCount(c, Number(v)))); recordEdits({count:Number(v)}); }}
            options={Array.from({ length: 12 }, (_, i) => [String(i + 1), `${i + 1} ${t(i === 0 ? "point" : "points")}`] as const)} /> :
            <p className="t-caption">{t("La tige est étendue à la hauteur de la cuve pour illustrer le suivi du niveau. La plage réellement mesurable reste à confirmer.")}</p>}
          {config.mode === "points" ? <p className="t-caption text-muted-foreground">{t("Changer le nombre répartit les points et allonge la tige si nécessaire.")}</p> : null}
          {config.mode === "points" && config.count === 1 ? <Field group label={t("Niveau à détecter")}><Choice label={t("Niveau à détecter")} value={config.closedWhen} onChange={goal => changeConfig(setDetectionGoal(config, goal),{closedWhen:goal})}
            options={[["high", t("Niveau haut")], ["low", t("Niveau bas")]]} /></Field> : null}

          {config.mode === "points" ? <>
            <p className="t-caption text-muted-foreground">{t("Les points restent dans la zone accessible à la tige. Raccourcir la tige recale leurs positions.")}</p>
            <div className="lv-field"><h3 className="t-body font-semibold">{t("Position des points")}</h3><p className="t-caption text-muted-foreground">{t("Du haut vers le bas, comme dans la cuve. P1 reste le point le plus bas.")}</p></div>
            {config.pointsMm.map((point,i)=>({point,i})).reverse().map(({point,i}) => <div key={i} className="lv-point-entry"><p className="t-caption text-primary">{t(i === 0 && config.count > 1 ? "Niveau bas" : i === config.count - 1 && config.count > 1 ? "Niveau haut" : config.count > 1 ? "Niveau intermédiaire" : config.closedWhen === "low" ? "Niveau bas" : "Niveau haut")}</p><RangeField label={`${t("Point")} ${i + 1}`} value={point} heightMm={config.tankHeightMm} {...pointBounds(config, i)} step={.1} onManual={v => manualPoint(i,v)}
              onChange={v => { const next = { ...config, pointsMm: config.pointsMm.map((p, index) => index === i ? v : p) }; changeConfig(config.count === 1 ? fitStemToPoints(next) : next,{}); recordPoint(i,v); }} /></div>)}
            {config.count > 1 && config.orientation === "vertical" ? <SelectField label={t("Répartition sur les flotteurs")} value={String(config.pointsPerFloat)}
              onChange={v => changeConfig({ pointsPerFloat: Number(v) as 1 | 2 })} options={[["2", t("Jusqu’à 2 points par flotteur")], ["1", t("1 point par flotteur")]]} /> : null}
            {config.count === 1 && config.orientation === "vertical" && !isCompact(family) ? <>
              <RangeField label={t("Course du flotteur entre les butées")} value={config.floatTravelMm} min={2} max={Math.min(100, config.tankHeightMm - 32)} step={.5}
                onChange={floatTravelMm => changeConfig(fitStemToPoints({ ...config, floatTravelMm }),{floatTravelMm})} />
              <p className="t-caption text-muted-foreground">{t("Les collerettes limitent le mouvement autour du niveau choisi, même avec une longue tige.")}</p>
            </> : null}
          </> : null}
          <div className="lv-study-details">
          <section className="lv-family-card" aria-live="polite">
            <p className="t-label">{t(specific ? "Demande spécifique" : "Piste à étudier")}</p>
            <p className="t-title-s">{config.custom ? t("Sur mesure") : selected ? `${config.orientation === "horizontal" && config.count > 1 ? `${config.count} × ` : ""}${selected.family}` : t("Avec Standex")}</p>
            {selected ? <><p className="t-title-s">{t(FAMILY_LABELS[selected.family])}</p><p className="t-body">{t(selected.material === "SS" ? "Tige inox" : selected.material === "PP" ? "Matériau à envisager : PP" : selected.material === "PA" ? "Matériau à envisager : PA" : "Matériau à définir")}</p></> : null}
            <p className="t-caption">{t("La famille évolue avec vos réglages. La construction exacte reste à confirmer.")}</p>
            {config.travelPreference === "long" ? <p className="t-caption">{t("Le montage proposé tient compte des petits mouvements du liquide. L’absence de déclenchement intempestif reste à vérifier dans l’application.")}</p> : null}
          </section>
          {selected?.reasons.length ? <details className="lv-details panel-block"><summary>{t("Points à préciser")}</summary><ul className="lv-notes t-caption">{selected.reasons.map(x => <li key={x}>{t(x)}</li>)}</ul></details> : null}
          <section className="panel-block lv-custom"><h2 className="t-title-s">{t("Une autre forme ?")}</h2>
            <p className="t-body">{t("Les modèles présentés sont un point de départ. Standex peut étudier d’autres formes, dimensions et contraintes.")}</p>
            <Button variant="outline" onClick={() => { if (customRequest || config.custom) { setCustomRequest(false); changeConfig({custom:false}); } else { requestCustomization(); } }}>{t(customRequest || config.custom ? "Revenir aux familles" : "Prévoir une forme spécifique")}</Button>
            {config.custom || customRequest ? <><Field label={t("Votre forme et vos contraintes")}><Textarea value={config.customDescription} onChange={e => changeConfig({ customDescription: e.target.value })} placeholder={t("Forme, accès, dimensions à respecter…")} /></Field>
              {config.customDescription.trim() ? <><Button onClick={requestCustomization}>{t("Personnaliser avec Standex")}</Button><p className="t-caption">{t("Passez à l’échange avec Standex sans retenir de modèle du catalogue.")}</p></> : null}
            </> : null}
          </section>
          <section className="lv-fields"><h3 className="t-title-s">{t("Le liquide")}</h3>
            <button type="button" className="lv-context-chip" onClick={editApplication}><Droplets size={18} aria-hidden="true" />
          <span>{context.fluidName || fluids.find(f => f[0] === context.fluid)![1]} · {context.temperatureMin || "?"} {t("à")} {context.temperatureMax || "?"} °C</span>
          <Pencil size={16} aria-hidden="true" /><span className="sr-only">{t("Modifier le liquide et les températures")}</span></button>
          </section>
          </div>
        </aside>
      </div>
    </main></section> : null}

    {stage === "review" ? <main className="lv-review-main space-y-10">
      {customRequest ? <><h1 className="t-display-m" ref={headingRef} tabIndex={-1}>{t("Votre demande de personnalisation")}</h1><LevelReviewFacts dossier={reviewDossier} technical onCustomizationChange={customDescription=>changeConfig({customDescription})}/></> : <div className="result-grid">
        <div className="space-y-5">
          <p className="t-label flex items-center gap-2"><span className="result-dot result-dot-undocumented" aria-hidden="true" />{t(specific ? "Demande spécifique" : "Piste à étudier")}</p>
          <h1 className="t-display-m" ref={headingRef} tabIndex={-1}>{productName}<br />{productDescription}</h1>
          <p className="t-body">{config.mode === "continuous" ? t("En continu") : config.count + " " + t("point(s)") + " · " + config.pointsMm.map(p => formatLevel(p,config.tankHeightMm)).join(" ; ")}</p>
          <dl className="kpi-row">
            <div className="kpi"><dt className="t-label">{t("Hauteur utile de la cuve")}</dt><dd className="t-metric">{formatCm(config.tankHeightMm)} cm</dd></div>
            <div className="kpi"><dt className="t-label">{t(config.orientation === "vertical" ? "Longueur souhaitée" : "Nombre de capteurs")}</dt><dd className="t-metric">{config.orientation === "vertical" ? formatCm(config.reachMm) + " cm" : config.count}</dd></div>
            <div className="kpi"><dt className="t-label">{t("Montage")}</dt><dd className="t-body font-semibold">{t(config.orientation === "vertical" ? "Vertical" : "Horizontal")}</dd></div>
          </dl>
          <p className="notice notice-info t-body">{t("La famille évolue avec vos réglages. La construction exacte reste à confirmer.")}</p>
          {issues.length ? <ul className="notice-warning lv-notes t-body">{issues.map(issue => <li key={issue}>{t(issue)}</li>)}</ul> : null}
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => go("configure")}>{t("Modifier la configuration")}</Button>
            <Button onClick={() => document.getElementById("section-configuration")?.scrollIntoView({behavior:reduced ? "instant" : "smooth",block:"start"})}>{t("Configurer votre capteur")} →</Button>
          </div>
        </div>
        <aside className="panel-block space-y-3">
          {selected && !config.custom ? <div className="lv-review-picture" aria-label={t("Votre capteur")}>{scene(true)}</div> : null}
          <p className="t-label">{t("Capteur")}</p><h2 className="t-title-m">{productName}</h2>
          <p className="t-body">{productDescription}</p>
          <ReviewFacts rows={[
            [t("Montage"), config.orientation === "vertical" ? t(config.mounting === "top" ? "Ouverture imposée en haut" : config.mounting === "support" ? "Capteur droit, hauteur de fixation libre" : "Insertion par le fond") : t("Montage latéral")],
            ...(config.mode === "points" && config.count === 1 ? [[t("Forme de contact proposée"), selected && proposedContactForm(config,family) ? t("Forme") + " " + proposedContactForm(config,family) : t("À confirmer avec Standex")]] as const : []),
          ]} />
          <p className="t-caption">{t("Illustration du besoin")} · {t("Seuils à confirmer par Standex")}</p>
        </aside>
      </div>}
      <section id="section-configuration" className="space-y-4">
        <h2 className="t-display-m">{t("Configurer votre capteur")}</h2>
        {cablePanel}
        <div className="flex flex-wrap gap-3">
          <Button disabled={cableInvalid} onClick={() => go("standex")}>{t("Continuer avec Standex")} →</Button>
          <Button variant="outline" onClick={() => go("configure")}>{t("Modifier la configuration")}</Button>
        </div>
      </section>
    </main> : null}

    {reviewStarted ? <div className="lv-review-main" hidden={stage !== "standex"}>
      {reviewContent ?? <Suspense fallback={<p className="t-body">{t("Chargement…")}</p>}>
        <StandexReview chrome="embedded" visible={active && stage === "standex"}
          reviewOnly={{dossier:reviewDossier,onEditProject:()=>{setQuestion(0);go("questions");},onEditConfiguration:()=>go("review"),onIdentity:acceptIdentity,onCustomizationChange:customDescription=>changeConfig({customDescription})}} />
      </Suspense>}
    </div> : null}
  </div>;
}
