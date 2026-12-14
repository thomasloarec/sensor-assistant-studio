/** Compatibilité pédagogique du BESOIN avec un capteur reed.
 *
 * Ce module est volontairement SÉPARÉ du verdict géométrique
 * (`candidates.ts`, qui ne juge que fixation, forme et encombrement). Il lit les
 * réponses réellement écrites par la personne et n'en déduit qu'une seule
 * chose : deux contraintes qu'elle a elle-même posées ne peuvent pas être vraies
 * en même temps.
 *
 * Règles non négociables :
 *  - aucune réponse n'est réécrite ici ; ce module ne renvoie que du texte ;
 *  - « inconnu » n'est jamais « incompatible » : sans preuve dans les réponses,
 *    aucun point n'est levé ;
 *  - la mention d'un moteur ou de 230 V ne suffit JAMAIS : il faut l'intention
 *    explicite de faire passer la puissance dans le capteur, et aucune interface
 *    (relais, contacteur, automate) décrite ailleurs ;
 *  - les textes sont canoniques en français et traduits au rendu par `t()`.
 */
import type { Requirement } from "./dossier";
import { explicitGapsMm, CONTACT_REVIEW, REMOTE_MAGNET_REVIEW, QUALIFICATION_REVIEW, INCOMPLETE_REVIEW, SPECIAL_MOUNT_REVIEW } from "./requirement-context";
import { ACTIVATION_GUIDE } from "@/lib/standex/activation-guide";
import { SENSOR_SPECIFICATIONS } from "@/lib/standex/sensor-specifications";

export type FitIssueId =
  | "direct_load_switching"
  | "no_magnetic_source"
  | "continuous_temperature_measurement"
  | "continuous_flow_measurement"
  | "extreme_temperature_review"
  | "extreme_gap_review"
  | "no_meaningful_requirement"
  | "hall_analog_review"
  | "requirement_clarification"
  | "continuous_quantity_review"
  | "outside_sensor_scope"
  | "invalid_dimension";

export interface FitStep {
  /** Clé d'exigence à ouvrir dans le questionnaire (jamais modifiée ici). */
  key: string;
  /** Numéro de la question tel qu'il est AFFICHÉ, null hors questionnaire. */
  number: number | null;
  /** Nom de l'étape tel qu'il est affiché dans l'interface. */
  label: string;
}

export interface FitEvidence {
  step: FitStep;
  /** Phrase de la personne, citée telle quelle : jamais traduite, jamais réécrite. */
  quote: string;
}

export interface FitChange {
  step: FitStep;
  /** Modification concrète proposée (canonique FR). */
  text: string;
}

export interface FitIssue {
  id: FitIssueId;
  title: string;
  whatWorks: string;
  whatFails: string;
  /** Trous de saisie de `whatFails`, déjà formatés (références, tensions). */
  whatFailsArgs: string[];
  why: string;
  /** Schéma pédagogique, étape par étape. Vide quand il n'apporte rien. */
  diagram: string[];
  /** Précautions à ne jamais laisser tomber (sécurité machine, etc.). */
  cautions: string[];
  changes: FitChange[];
  evidence: FitEvidence[];
  /** Étapes du questionnaire à revoir, dans l'ordre d'affichage. */
  steps: FitStep[];
}

export interface FitAssessment {
  issues: FitIssue[];
  /** Vrai dès qu'un point bloque : aucun produit n'est proposé dans cet état. */
  blocking: boolean;
  /** Points de validation NON bloquants, explicitement écrits par la personne
   *  (petit aimant, précision de position) : ils restent à vérifier avec la R&D. */
  validationPoints: string[];
  /** Plage de température AU CAPTEUR lue dans les réponses (null si aucune). */
  sensorSiteC: { min: number | null; max: number | null } | null;
  /** Seuls des choix mécaniques (montage, cotes) existent, aucun but écrit :
   *  les couples ne sont qu'une EXPLORATION du catalogue, jamais recommandés. */
  explorationOnly: boolean;
  gapsMm?: number[];
}

/* i18n-canonical : libellés d'étapes, identiques à ceux du questionnaire. */
const STEP_TABLE: Record<string, FitStep> = {
  detection_goal: { key: "detection_goal", number: 1, label: "Application" },
  target_object: { key: "target_object", number: 2, label: "Élément à détecter" },
  states_motion: { key: "states_motion", number: 3, label: "Mouvement et détection" },
  mounting: { key: "mounting", number: 4, label: "Montage" },
  // Les dimensions se saisissent SOUS Montage : la même étape est visée.
  envelope: { key: "mounting", number: 4, label: "Montage" },
  electrical: { key: "electrical", number: 5, label: "Électrique" },
  environment: { key: "environment", number: 6, label: "Environnement" },
  // Le contexte projet est une précision EN PLUS des six questions : jamais
  // numéroté, libellé comme le champ réellement affiché dans le questionnaire.
  free_constraints: { key: "free_constraints", number: null, label: "Précision supplémentaire" },
};

const stepFor = (key: string): FitStep =>
  STEP_TABLE[key] ?? { key, number: null, label: "Précision supplémentaire" };

/** Minuscules sans accents, apostrophes ouvertes : « pas d'aimant » → « pas d aimant ». */
const norm = (value: string) =>
  value
    .toLowerCase()
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’`]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

interface Fragment {
  step: FitStep;
  quote: string;
  text: string;
}

function fragments(requirements: readonly Requirement[], free: string): Fragment[] {
  const out: Fragment[] = [];
  const push = (key: string, raw: string) => {
    for (const sentence of raw.split(/(?<=[.;!?\n])\s+|\n+/)) {
      const quote = sentence.trim();
      if (quote) out.push({ step: stepFor(key), quote, text: norm(quote) });
    }
  };
  for (const r of requirements) if (r.value?.trim()) push(r.key, r.value);
  if (free.trim()) push("free_constraints", free);
  return out;
}

const anyMatch = (frags: Fragment[], patterns: readonly RegExp[]): Fragment[] =>
  frags.filter((f) => patterns.some((p) => p.test(f.text)));

/* ---------------------------------------------------------------------------
 * Point 1 — la puissance ne traverse pas le contact reed
 * ------------------------------------------------------------------------- */

/** Intention EXPLICITE de faire passer la charge dans le capteur. */
const DIRECT_SWITCH = [
  // Commande directe de puissance : « commander » n'est pas « commuter ».
  // La charge chiffrée, les négations et le câblage sûr sont vérifiés séparément.
  /\b(command(?:er|e|es|ons|ez|ent)|pilot(?:er|e|es)|actionn(?:er|e)|control(?:s|ling)?|driv(?:e|es|ing))\b[^.]{0,40}\b(directement|directly|direct)\b[^.]{0,50}\b(moteur|motor|pompe|pump|charge|load|puissance)\b/,
  /(passe|passer|passage|circule|circuler|pass|passing|flow|flows|route|routed)[^.]{0,80}(directement|direct|directly)[^.]{0,80}\b(capteur|reed|ils|sensor|interrupteur|contact)\b/,
  /(directement|directly)[^.]{0,40}(par|via|through|dans|in|into)[^.]{0,30}(le |la |the )?\b(capteur|reed|sensor|contact)\b/,
  /\b(capteur|reed|sensor|contact)\b[^.]{0,60}(coupe|couper|commute|commuter|alimente|alimenter|switch|switches|switching|carry|carries|power|powers)[^.]{0,40}(directement|direct|directly)?[^.]{0,30}(moteur|motor|charge|load|puissance)/,
  /(commuter|commute|couper|switch|switching)[^.]{0,40}(directement|directly)[^.]{0,40}(le |la |the )?(moteur|motor|charge|load)/,
  /(alimenter|alimente|power|powers|powering|energise|energize)[^.]{0,40}(directement|directly)[^.]{0,40}(le |la |the )?(moteur|motor)/,
  /(directement|directly)[^.]{0,40}(alimenter|alimente|power|powering|powers)[^.]{0,40}(le |la |the )?(moteur|motor)/,
  // « the reed should cut the motor power » : le capteur coupe lui-même la puissance.
  /\b(capteur|reed|sensor|ils)\b[^.]{0,40}\b(cut|cuts|cutting|interrupt|interrupts|break|breaks|coupe|couper|interrompt|interrompre)\b[^.]{0,30}\b(moteur|motor|power|puissance|load|charge|alimentation|mains|secteur)\b/,
  // « switch the 230 V mains load with the reed » : verbe, charge, PUIS le capteur.
  /\b(switch|switches|switching|cut|cuts|commuter|commute|couper|coupe)\b[^.]{0,50}\b(mains|secteur|load|charge|motor|moteur|power|puissance)\b[^.]{0,40}\b(with|by|using|via|avec|par)\s+(the |le |la |l |our |notre )?(reed|capteur|sensor|ils)\b/,
  // Passif : « the motor is switched by the reed ».
  /\b(motor|moteur|load|charge|power|puissance|mains|secteur)\b[^.]{0,40}\b(switched|cut|interrupted|commute|coupe|coupee|alimente)\b[^.]{0,20}\b(by|par)\s+(the |le |la |l )?(reed|capteur|sensor|ils)\b/,
];

/** Négation DANS la phrase elle-même : « le capteur ne commute pas directement
 *  le moteur ». L'intention n'est affirmée que si la phrase QUI la porte ne la
 *  nie pas et ne décrit pas elle-même le câblage sûr. Une phrase sûre écrite
 *  AILLEURS n'annule jamais une intention directe restée dans une autre
 *  réponse : la contradiction demeure jusqu'à l'édition de cette réponse. */
const NEGATED_DIRECT = [
  /\b(ne|n)\s[^.]{0,60}\bpas\b/,
  /\b(jamais|never)\b/,
  /\b(non|not|no|does not|do not|doesn t|don t|without|sans|au lieu de|instead of|plutot que)\b[^.]{0,40}(directement|directly|direct)/,
  /(sans (passer|commuter|faire passer)|without (passing|switching|carrying))/,
];

/** Refus explicite de l'interface de puissance. */
const REFUSE_INTERFACE = [
  /\b(sans|pas de|aucun|aucune|eviter|eviter d|eviter de|no|without|avoid|avoiding)\b[^.]{0,50}(relais|relay|contacteur|contactor|interface de puissance|power interface)/,
  /(ne (veux|souhaite|voudrais) pas|do not want|don t want)[^.]{0,60}(relais|relay|contacteur|contactor)/,
];

/** Câblage réellement sûr décrit quelque part : le point n'est pas levé. */
const SAFE_WIRING = [
  /(pas de commutation directe|aucune commutation directe|no direct switching|not directly switch|ne commute pas directement|ne passe pas (par|dans) le capteur|does not pass through the sensor|not through the sensor)/,
  // \b obligatoire : « with » ne doit jamais être lu dans « without ».
  // … et aucune négation entre la préposition et l'interface : « through the
  // reed, without a relay » n'est PAS un câblage sûr.
  /\b(via|a travers|au travers|through|par|with)\b(?:(?!\b(?:sans|without|no|pas|aucun|aucune)\b)[^.]){0,40}(un |une |a |an )?(relais|relay|contacteur|contactor|interface de puissance|power interface|module de puissance)/,
  /(pilote|pilotage|commande|commandes|drives|drive|driving|controls|control|controlled|actionne)[^.]{0,50}(relais|relay|contacteur|contactor)/,
  // « Separate externally rated contactor » : qualificatif AVANT l'interface.
  /\b(separate|separated|separately|external|externally|rated|dedicated|independent|separe|separee|externe|dedie|dimensionne)\b[^.,;]{0,30}\b(relais|relay|contacteur|contactor)\b/,
  /\b(reed|capteur|sensor)\b[^.]{0,20}\b(only|seulement|uniquement)\b[^.]{0,10}\b(signal\w*)\b/,
  /(relais|relay|contacteur|contactor)[^.]{0,60}(externe|external|separe|separate|dimensionne|rated|approprie|appropriate)/,
  /\b(automate|plc|api|controleur|controller|carte)\b[^.]{0,80}(contacteur|contactor|relais|relay)/,
  /(signal de commande|control signal|signal seul|signal uniquement|signal only|information de position seulement)/,
];

/** Charge réellement hors de portée d'un contact reed. */
function heavyLoad(frags: Fragment[]): { found: boolean; label: string | null } {
  const parts: string[] = [];
  for (const f of frags) {
    for (const m of f.text.matchAll(/(\d+(?:[.,]\d+)?)\s*(a|amp|amps|ampere|amperes)\b/g)) {
      const amps = Number(m[1]!.replace(",", "."));
      if (Number.isFinite(amps) && amps >= 1) parts.push(`${m[1]} A`);
    }
    for (const m of f.text.matchAll(/(\d{2,4})\s*v\s*(ac|alternatif|alternative)?\b/g)) {
      const volts = Number(m[1]);
      const ac = !!m[2];
      if (Number.isFinite(volts) && ((ac && volts >= 60) || volts >= 100))
        parts.push(ac ? `${volts} V AC` : `${volts} V`);
    }
    if (/\bvac\b/.test(f.text) && !parts.some((p) => p.includes("V AC"))) parts.push("VAC");
    if (/(triphase|three phase|three-phase)/.test(f.text)) parts.push("triphasé");
  }
  const unique = [...new Set(parts)];
  return { found: unique.length > 0, label: unique.length ? unique.join(" · ") : null };
}

/* ---------------------------------------------------------------------------
 * Point 2 — sans champ magnétique, pas de détection reed
 * ------------------------------------------------------------------------- */

/* Le refus doit porter DIRECTEMENT sur l'aimant : pas de virgule ni de
 * point-virgule entre la négation et le mot « aimant ». « Boîtier plastique non
 * magnétique, aimant sur le capot mobile » décrit un matériau, pas un refus, et
 * ne doit donc rien déclencher (`magnet\b` exclut « magnetic »). */
const REFUSE_MAGNET = [
  /\b(aucun|aucune|pas de|pas d|sans|no|without|non)\b\s?[^.,;]{0,22}\b(aimant|aimants|magnet|magnets)\b/,
  /\b(aucun|aucune|pas de|pas d|sans|no|without)\b\s?[^.,;]{0,22}(element magnetique|elements magnetiques|magnetic element|magnetic elements)\b/,
  /(aimant|aimants|magnet|magnets)\b[^.]{0,40}(interdit|interdite|interdits|impossible|not allowed|not permitted|forbidden|cannot be added|can not be added|can t be added)/,
  /\b(impossible|interdit|pas possible|not possible|cannot|can not|can t)\b[^.]{0,50}(ajouter|fixer|coller|add|adding|attach|fit)[^.]{0,30}(un |une |a |an )?(aimant|magnet)\b/,
];

/** Contexte BÉNIN, reconnu DANS LA PHRASE MÊME qui semble refuser : un aimant
 *  existe déjà et seul un aimant SUPPLÉMENTAIRE est jugé inutile. Une phrase
 *  « un aimant est déjà posé » écrite ailleurs ne suffit pas : une réponse qui
 *  interdit encore tout aimant reste une contradiction. */
const MAGNET_ALREADY_LOCAL = [
  /(aimant|magnet)\b[^.]{0,50}\b(deja|already)\b/,
  /\b(deja|already)\b[^.]{0,50}(un |une |a |an )?(aimant|magnet)\b/,
];

/** « L'aimant n'est PAS déjà posé » ne lève rien du tout. */
const NOT_ALREADY = [
  /\b(n est pas deja|nest pas deja|pas deja|is not already|isn t already|not already|no magnet is already)\b/,
];

const FERROUS = /\b(ferrous|ferreux|ferreuse|ferromagnetic|ferromagnetique|steel|acier|iron|fer|fonte|eisen|stahl|acero|acciaio)\b/;
const NEGATED_FERROUS = /\b(no|non|without|sans|pas de|aucun|aucune|not)\b[^.,;]{0,20}\b(ferrous|ferreux|ferreuse|steel|acier|iron|fer)\b|\b(nonferrous|non-ferrous|non ferreux|stainless|inox)\b/;
const INTERNAL_BIAS = /\b(?:polarisation|bias)\b[^.;]{0,45}\b(?:integre\w*|internal|integrated|built[- ]in|cote capteur|sensor side)\b|\b(?:aimant|magnet)\b[^.;]{0,45}\b(?:integre\w*|internal|integrated|built[- ]in)\b|\b(?:internal|integrated|integre\w*)\b[^.;]{0,45}\b(?:aimant|magnet|bias|polarisation)\b|\bmk02\b/;
const MAGNET_ANYWHERE = /\b(anywhere|partout|nulle part|at all|du tout|whatsoever|tout l equipement|whole equipment)\b/;

const NON_MAGNETIC = [
  /\b(aluminium|aluminum|alu)\b/,
  /\b(inox|stainless|austenitique|austenitic)\b/,
  /\b(plastique|plastic|polymere|polymer|abs|pom)\b/,
  /\b(laiton|brass|cuivre|copper)\b/,
  /\b(verre|glass|ceramique|ceramic)\b/,
  /(non magnetique|non-magnetique|non magnetic|non-magnetic|amagnetique)/,
];

const MATERIAL_LABEL: { pattern: RegExp; label: string }[] = [
  { pattern: /\b(aluminium|aluminum|alu)\b/, label: "aluminium" },
  { pattern: /\b(inox|stainless|austenitique|austenitic)\b/, label: "inox" },
  { pattern: /\b(plastique|plastic|polymere|polymer|abs|pom)\b/, label: "plastique" },
  { pattern: /\b(laiton|brass)\b/, label: "laiton" },
  { pattern: /\b(cuivre|copper)\b/, label: "cuivre" },
  { pattern: /\b(verre|glass)\b/, label: "verre" },
];

const orderedSteps = (evidence: FitEvidence[], required: FitStep[]): FitStep[] => {
  const all = [...required, ...evidence.map((e) => e.step)];
  const seen = new Map<string, FitStep>();
  for (const s of all) if (!seen.has(s.key)) seen.set(s.key, s);
  return [...seen.values()].sort(
    (a, b) => (a.number ?? 99) - (b.number ?? 99) || (a.key < b.key ? -1 : 1),
  );
};

/** Choix structurés hors texte libre : un montage choisi ou une cote saisie
 *  sont de vraies exigences, même sans phrase écrite. */
export interface StructuredIntake {
  mountingChosen: boolean;
  envelopeSet: boolean;
  invalidDimensions?: boolean;
}

/** Réponses de remplissage (« je ne sais pas », « ??? ok ») : elles ne
 *  décrivent aucun besoin. Liste volontairement courte et explicite : seules ces
 *  formules sont reconnues, aucune couverture sémantique n'est revendiquée. */
const FILLER = /\b(je ne sais pas encore|je ne sais pas|je sais pas|sais pas|aucune idee|pas d idee|je ne sais|ne sais pas encore|i don t know|i dont know|don t know|dont know|do not know|idk|no idea|not sure|unsure|unknown|inconnu|inconnue|n a|na|tbd|a definir|to be defined|nothing|rien|ok|okay|yes|no|oui|non|test|xxx|asdf|weiss nicht|keine ahnung|no lo se|no se|non lo so|nessuna idea|ne znayu|wakaranai)\b/g;
const normFill = (v: string) =>
  v.toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’`/]/g, " ");
/** Vrai si le texte contient une information au-delà des formules de remplissage. */
export function isSubstantive(value: string | null | undefined): boolean {
  const rest = normFill(value ?? "").replace(/^(?:capteurs?|sensors?)\s*$/i, "").replace(/不知道|不确定|わからない|未定|не знаю/gu, " ").replace(FILLER, " ");
  // Un mot sans voyelle (« qzxv ») n'est pas une information.
  return /[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/u.test(rest) || /\d\s*(?:mm|cm|ma|v|a|°c)\b/i.test(rest) ||
    rest.split(/[^\p{L}]+/u).some((w) => w.length >= 3 && (/[aeiouy]/.test(w) || /[^a-z]/.test(w)));
}

/** Vrai quand AUCUNE exigence réelle n'a été donnée (une question confiée à
 *  Standex sans texte reste une question sans réponse). */
export function intakeIsEmpty(
  requirements: readonly Requirement[],
  freeConstraints: string,
  structured: StructuredIntake,
): boolean {
  if (structured.mountingChosen || structured.envelopeSet) return false;
  if (requirements.some((r) => MECHANICAL_KEYS.has(r.key) && isSubstantive(r.value))) return false;
  return !hasStatedPurpose(requirements, freeConstraints);
}

/** Au moins une réponse écrite substantielle (pas seulement un montage ou des cotes). */
export function hasStatedPurpose(requirements: readonly Requirement[], freeConstraints: string): boolean {
  if (isSubstantive(freeConstraints)) return true;
  return requirements.some((r) => !MECHANICAL_KEYS.has(r.key) && isSubstantive(r.value));
}
/** Réponses purement mécaniques : un montage ou des cotes ne sont pas un but. */
const MECHANICAL_KEYS = new Set(["mounting", "envelope"]);

export function assessApplicationFit(
  requirements: readonly Requirement[],
  freeConstraints = "",
  structured?: StructuredIntake,
): FitAssessment {
  const frags = fragments(requirements, freeConstraints);
  const issues: FitIssue[] = [];
  if(structured?.invalidDimensions){
    const issue=clarificationIssue("invalid_dimension",[],"Une dimension reste à clarifier","Saisissez une dimension strictement positive, ou laissez le champ vide si elle est inconnue.");
    issue.changes[0]!.step=stepFor("mounting");issue.steps=[stepFor("mounting")];issues.push(issue);
  }
  if (structured && intakeIsEmpty(requirements, freeConstraints, structured)) {
    const steps = ["detection_goal", "target_object", "states_motion"].map(stepFor);
    issues.push({
      id: "no_meaningful_requirement",
      title: "Décrivez votre besoin pour voir des capteurs proposés",
      whatWorks:
        "Une seule réponse concrète suffit pour commencer : ce que vous voulez détecter, ou l'élément qui bouge. Vous pouvez aussi confier vos questions aux ingénieurs Standex.",
      whatFails:
        "Proposer des capteurs alors qu'aucune question n'a de réponse : ce serait une suggestion au hasard, pas une recommandation.",
      whatFailsArgs: [],
      why: "Les capteurs proposés sont filtrés d'après vos réponses. Sans aucune réponse, aucun filtre ne peut s'appliquer.",
      diagram: [],
      cautions: [],
      changes: [
        { step: stepFor("detection_goal"), text: "Décrire en une phrase ce que le capteur doit détecter." },
      ],
      evidence: [],
      steps,
    });
    return { issues, blocking: true, validationPoints: [], sensorSiteC: null, explorationOnly: false };
  }

  /* ---- Point 1 ---- */
  // Portée LOCALE : une phrase n'affirme l'intention directe que si elle ne la
  // nie pas et ne décrit pas elle-même le câblage sûr. Un câblage sûr écrit
  // ailleurs ne supprime pas une intention restée dans une autre réponse (par
  // exemple « alimenter directement le moteur » en Application) : la
  // contradiction demeure jusqu'à l'édition de CETTE réponse.
  const localSafe = (f: Fragment) => SAFE_WIRING.some((p) => p.test(f.text));
  const direct = anyMatch(frags, DIRECT_SWITCH).filter(
    (f) => !localSafe(f) && !NEGATED_DIRECT.some((p) => p.test(f.text)),
  );
  // « Not without a contactor » : double négation, l'interface est EXIGÉE.
  const DOUBLE_NEG = /\b(not|never|pas|jamais|nicht)\s+(without|sans|ohne)\b/;
  const refuseInterface = anyMatch(frags, REFUSE_INTERFACE).filter((f) => !localSafe(f) && !DOUBLE_NEG.test(f.text));
  const load = heavyLoad(frags.filter(f => f.step.key === "electrical" || direct.includes(f) || refuseInterface.includes(f)));
  if ((direct.length > 0 || refuseInterface.length > 0) && load.found) {
    const evidence: FitEvidence[] = [...direct, ...refuseInterface].map((f) => ({
      step: f.step,
      quote: f.quote,
    }));
    const changes: FitChange[] = [
      {
        step: stepFor("electrical"),
        text: "Décrire le capteur comme un signal de commande (par exemple 24 V continu vers un automate ou une entrée logique) et garder la puissance de la charge sur un circuit séparé.",
      },
      {
        step: stepFor("electrical"),
        text: "Prévoir un relais, un contacteur ou une interface de puissance dimensionnés pour la charge réelle et ses transitoires.",
      },
    ];
    if (refuseInterface.length)
      changes.push({
        step: refuseInterface[0]!.step,
        text: "Retirer le refus d'un relais ou d'un contacteur, ou expliquer ce qui l'empêche chez vous : sans interface, aucun capteur reed ne convient.",
      });
    if (direct.some((f) => f.step.key === "detection_goal"))
      changes.push({
        step: stepFor("detection_goal"),
        text: "Reformuler l'application si le capteur doit encore alimenter le moteur lui-même.",
      });
    issues.push({
      id: "direct_load_switching",
      title: "La commutation directe de cette charge nécessite une interface adaptée",
      whatWorks:
        "Un capteur reed convient tout à fait pour donner le SIGNAL de position : savoir si le capot est fermé, et transmettre cette information.",
      whatFails: load.label
        ? "Faire passer la puissance de la charge ({0}) directement dans le contact du capteur."
        : "Faire passer la puissance de la charge directement dans le contact du capteur.",
      whatFailsArgs: load.label ? [load.label] : [],
      why: "La charge déclarée exige une vérification simultanée de la tension, du courant, de la puissance et des transitoires, notamment le courant d'appel. Une interface séparée évite de faire passer cette puissance dans le contact de signal.",
      diagram: [
        "Capteur reed (signal de position)",
        "Entrée de commande compatible (automate, carte, entrée logique)",
        "Relais ou contacteur dimensionné pour la charge",
        "Charge (circuit de puissance séparé)",
      ],
      cautions: [
        "Le circuit de puissance de la charge et le circuit de signal du capteur restent deux circuits distincts.",
        "En présence d'une charge inductive, prévoir une protection adaptée au type d'alimentation et au courant d'appel. La nature de votre charge reste à confirmer avec Standex.",
        "Un capteur reed sur un capot donne une information de position. Il ne constitue pas à lui seul un verrouillage de sécurité machine certifié.",
      ],
      changes,
      evidence,
      steps: orderedSteps(evidence, [stepFor("electrical")]),
    });
  }

  /* ---- Point 2 ---- */
  // Portée LOCALE encore : une phrase ne cesse d'être un refus que si ELLE dit
  // qu'un aimant existe déjà et que seul un aimant SUPPLÉMENTAIRE est inutile.
  // « Aucun aimant ne peut être ajouté » en Montage reste une contradiction même
  // si une autre réponse mentionne un aimant déjà posé.
  const alreadyInstalled = frags.some(f => MAGNET_ALREADY_LOCAL.some(p=>p.test(f.text)) && !NOT_ALREADY.some(p=>p.test(f.text)));
  const remoteAllowed = frags.some(f => /\b(?:support|porte[- ]flacon|levier|linkage|carrier)\b/.test(f.text) && /\b(?:peut|possible|autorise|can|may)\b[^.;]{0,45}\b(?:aimant|magnet)\b/.test(f.text));
  const correction = frags.some(f => /\b(?:correction|finalement|actually|updated answer)\b/.test(f.text) && /\b(?:aimant|magnet)\b/.test(f.text));
  const refuseMagnet = anyMatch(frags, REFUSE_MAGNET).filter(
    (f) =>
      !(alreadyInstalled && /\b(?:supplementaire|additional|second|extra)\b/.test(f.text) && !MAGNET_ANYWHERE.test(f.text) && !/no magnet or|aucun aimant ou/.test(f.text)) &&
      !(remoteAllowed && f.step.key === "target_object" && !MAGNET_ANYWHERE.test(f.text)) &&
      !(
        MAGNET_ALREADY_LOCAL.some((p) => p.test(f.text)) &&
        !NOT_ALREADY.some((p) => p.test(f.text))
      ),
  );
  // Cible ferreuse + aimant de polarisation INTÉGRÉ au capteur (MK02) : le
  // refus porte sur un aimant EXTERNE seulement. Un « aucun aimant nulle part »
  // ou une cible non ferreuse continuent de bloquer.
  const ferrousTarget = frags.filter(f=>f.step.key === "target_object").some((f) => FERROUS.test(f.text) && !NEGATED_FERROUS.test(f.text));
  const internalBias = frags.some((f) => INTERNAL_BIAS.test(f.text));
  const absoluteRefusal = refuseMagnet.some((f) => MAGNET_ANYWHERE.test(f.text));
  const internalBiasCase = refuseMagnet.length > 0 && ferrousTarget && internalBias && !absoluteRefusal;
  if (correction && refuseMagnet.length > 0) issues.push(clarificationIssue("requirement_clarification", refuseMagnet, "Vos réponses décrivent des contraintes différentes", "Confirmez quelle contrainte d’aimant conserver. Nous pouvons étudier le montage autorisé sans réécrire vos réponses."));
  if (refuseMagnet.length > 0 && !internalBiasCase && !correction) {
    const evidence: FitEvidence[] = refuseMagnet.map((f) => ({ step: f.step, quote: f.quote }));
    const materialFrag = anyMatch(frags.filter(f=>f.step.key === "target_object" && !/\b(?:pas en|not|n est pas|is not)\b/.test(f.text)), NON_MAGNETIC)[0] ?? null;
    const material = materialFrag
      ? (MATERIAL_LABEL.find((m) => m.pattern.test(materialFrag.text))?.label ?? null)
      : null;
    issues.push({
      id: "no_magnetic_source",
      title: "Sans champ magnétique, aucun capteur reed ne peut détecter cette pièce",
      whatWorks:
        "La position peut être détectée si un champ magnétique adapté vient actionner le capteur reed : un aimant sur la pièce mobile ou sur son support suffit, convoyeur compris.",
      whatFails: material
        ? "Un capteur reed réagit à un champ magnétique. Une pièce en {0} non aimantée n'en produit aucun : le contact ne se fermera jamais."
        : "Un capteur reed réagit à un champ magnétique. Une pièce qui n'en produit aucun ne fermera jamais le contact.",
      whatFailsArgs: material ? [material] : [],
      why: "Vos réponses interdisent aujourd'hui d'ajouter un aimant ou un élément magnétique. Ces deux points ne peuvent pas être vrais en même temps.",
      diagram: [],
      cautions: [
        "Une conception sur mesure ne change rien à ce point : elle ne crée pas de champ magnétique là où il n'y en a pas.",
      ],
      changes: [
        {
          step: stepFor("target_object"),
          text: "Préciser si un aimant et son capteur peuvent être déportés sur un support lié au mouvement, hors de la zone où le champ est interdit. Sinon, étudier une autre technologie avec Standex.",
        },
        {
          step: stepFor("mounting"),
          text: "Autoriser un aimant sur la pièce mobile ou sur son support : c'est la voie la plus simple.",
        },
        {
          step: stepFor("mounting"),
          text: "Revoir aussi la réponse de montage qui interdit tout aimant, sinon la contradiction demeure.",
        },
        {
          step: stepFor("states_motion"),
          text: "Indiquer ensuite la distance réelle entre l'aimant et le capteur, aimant en place.",
        },
        {
          step: stepFor("target_object"),
          text: material === "aluminium"
            ? "Ou conserver la contrainte « aucun aimant » : il faut alors évaluer une autre technologie de détection, par exemple un détecteur inductif prévu pour l'aluminium ou une détection optique, selon la distance réelle et l'environnement. Aucun produit reed ne résout ce cas, et nous ne garantissons pas d'avance la performance d'une autre technologie."
            : "Ou conserver la contrainte « aucun aimant » : il faut alors évaluer une autre technologie de détection, par exemple inductive ou optique, selon la distance réelle et l'environnement. Aucun produit reed ne résout ce cas, et nous ne garantissons pas d'avance la performance d'une autre technologie.",
        },
      ],
      evidence,
      steps: orderedSteps(evidence, [
        stepFor("target_object"),
        stepFor("states_motion"),
        stepFor("mounting"),
      ]),
    });
  }

  issues.push(...assessModalityAndLimits(frags));
  const purpose = frags.filter(f=>f.step.key === "detection_goal");
  const outside = purpose.filter(f=>/\b(?:commander une pizza|pizza delivery|livraison de pizza|application meteo|weather app|ecrire un poeme|write a poem)\b/.test(f.text));
  if(outside.length && !purpose.some(f=>/\b(?:detect\w*|mesur\w*|measur\w*|sensor|capteur)\b/.test(f.text) && !/aucun capteur|no sensor/.test(f.text))) issues.push(clarificationIssue("outside_sensor_scope",outside,"Cette demande ne décrit pas un projet de capteur","Décrivez le phénomène à détecter si votre demande concerne un capteur. Sinon, elle sort du périmètre de Sensor Studio."));
  const badGap=frags.filter(f=>explicitGapsMm(f.text).some(n=>n<0));
  if(badGap.length)issues.push(clarificationIssue("invalid_dimension",badGap,"Une dimension reste à clarifier","Indiquez une distance réelle positive ou nulle pour un contact, ou laissez cette donnée inconnue. Une valeur négative ne définit pas un entrefer."));
  const gaps=frags.flatMap(f=>explicitGapsMm(f.text));
  if(new Set(gaps.filter(n=>n>=0)).size>1 && !issues.some(i=>i.id === "extreme_gap_review")) issues.push(clarificationIssue("requirement_clarification",frags.filter(f=>explicitGapsMm(f.text).length>0),"Vos réponses décrivent des contraintes différentes","Précisez l’entrefer à l’état détecté et les autres distances du mouvement ; aucune valeur n’est choisie à votre place."));
  const points=validationPoints(frags);
  if(remoteAllowed)points.push(REMOTE_MAGNET_REVIEW);
  if(structured && hasStatedPurpose(requirements, freeConstraints) && ["target_object","states_motion","mounting","electrical","environment"].some(k=>!isSubstantive(requirements.find(r=>r.key===k)?.value)))points.push(INCOMPLETE_REVIEW);
  return {
    issues,
    blocking: issues.length > 0,
    validationPoints: [...new Set(points)],
    gapsMm: gaps,
    sensorSiteC: sensorSiteRange(frags),
    explorationOnly: issues.length === 0 && !!structured && !hasStatedPurpose(requirements, freeConstraints),
  };
}

/* ---------------------------------------------------------------------------
 * Points 3 à 6 — modalité de mesure incompatible, limites hors documentation
 * Deux natures DISTINCTES :
 *  - modalité inadaptée : un reed + aimant donne un état tout-ou-rien, il ne
 *    mesure pas une grandeur continue (température, débit) ;
 *  - aucune correspondance standard documentée : la demande peut relever d'une
 *    étude d'ingénierie Standex, rien n'est déclaré impossible.
 * Chaque point exige une preuve écrite explicite ; l'inconnu ne bloque jamais.
 * ------------------------------------------------------------------------- */

const ANALOG_CONTINUOUS = [
  /\b4\s*(?:-|–|—|to|a)\s*20\s*ma\b/,
  /\b0\s*(?:-|–|—|to|a)\s*10\s*(?:v|vdc|v dc)\b/,
  /\banalog\w*|\banaloo\w*|模拟|连续/,
  /\b(kontinuierlich|continuamente|continua|continuo|stetig|en permanence|permanentemente)\b/,
  /\b(analog|analogue|analogique|proportionnel|proportionnelle|proportional|proportionally|continuous|continuously|continue|continu|en continu)\b/,
];
const TEMPERATURE_MEASURE = [
  /\b(mesur\w*|measur\w*|monitor\w*|suivre|suivi|relev\w*|surveill\w*|messen|misst|messung|gemessen|erfass\w*|uberwach\w*|ueberwach\w*|medir|mide|midiendo|medicion|medida|misur\w*|monitorare|meten|registr\w*)\b[^.]{0,40}\b(temperature|temperatures|temperatur|temperatura|temperaturas|temperatuur)\b/,
  /\b(temperature|temperatures|temperatur|temperatura|temperaturas|temperatuur)\b[^.]{0,30}\b(measurement|measuring|mesure|monitoring|messen|messung|medir|medicion|misura\w*|meten)\b/,
  /(测量|监测|测定|检测)[^。.]{0,8}温度|温度[^。.]{0,6}(测量|监测|测定)/,
];
const FLOW_MEASURE = [
  /\b(mesur\w*|measur\w*|monitor\w*)\b[^.]{0,50}\b(debit|flow|flow rate|flowrate)\b/,
  /\b(debit|flow rate|volumetric flow|water flow|fluid flow|flow measurement)\b/,
  /\bl\s?\/\s?min\b/,
  /\b(flow output|flow signal|flow value|debit proportionnel|sortie de debit|signal de debit)\b/,
  /\b(litres?|liters?|l) (per|par|a la) (minute|min|heure|hour)\b/,
  /\bm3\s?\/\s?h\b/,
];
/** Un détecteur de débit tout-ou-rien (contacteur de débit) reste un usage reed. */
const FLOW_SWITCH = /\b(flow switch|contacteur de debit|detecteur de debit|interrupteur de debit)\b/;
const FORBID_MOVING = [
  /\b(sans|without|no|pas de|pas d|aucun|aucune)\b[^.,;]{0,40}\b(turbine|rotor|flotteur|float|piece mobile|pieces mobiles|moving part|moving parts|moving element|moving elements|element mobile|elements mobiles|palette|paddle|aimant|magnet|magnetic marker|magnetic markers|marqueur magnetique)\b/,
  // Négation APRÈS la liste : « rotor, paddle or magnetic marker are not permitted ».
  /\b(turbine|rotor|flotteur|float|moving parts?|moving elements?|pieces? mobiles?|palette|paddle|magnetic markers?|marqueur magnetique)\b[^.]{0,60}\b(not permitted|not allowed|forbidden|prohibited|not possible|interdit\w*|exclu\w*|pas autorise\w*|must not|cannot)\b/,
];
/** Une partie mobile ou un aimant décrits positivement : la mesure n'est plus
 *  une pure grandeur continue, on ne bloque pas (flotteur magnétique, rotor). */
const MAGNETIC_MOVER = /\b(aimant|magnet|magnetique|magnetic|flotteur|float|rotor|turbine|porte|door|capot|lid|position)\b/;
const LEVEL_THRESHOLD = /\b(niveau|level|seuil|threshold|trop plein|overflow)\b/;

const negatedMover = (text: string) => FORBID_MOVING.some((p) => p.test(text));
/** But de détection explicitement nié : « door state detection is not required ». */
const NEGATED_GOAL = /\b(not required|not needed|no need|unnecessary|not necessary|isn t required|is not|pas necessaire|pas requis|pas requise|inutile|n est pas|nicht erforderlich|nicht notig|no es necesario|no se requiere|non necessari\w*|non richiest\w*)\b/;
/** But de détection tout-ou-rien réellement énoncé (seuil, position, alarme). */
const DETECT_GOAL = /\b(detect\w*|detecter|detection|signal\w*|alarm\w*|alerte|switch|interrupteur|seuil|threshold|fin de course|end position|presence|trigger\w*|declench\w*)\b/;
/** La grandeur est mesurée par un AUTRE appareil : pas une demande au capteur reed. */
const OTHER_DEVICE = /\b(another|other|separate|existing|autre|separee|separe|existante|existant)\b[^.]{0,20}\b(probe|sensor|system|device|sonde|capteur|systeme|appareil|transmitter|transmetteur)\b/;

/** Températures explicites dans une phrase, converties en °C. Les °F sont
 *  convertis ; une plage « -40 to +85°C » compte ses DEUX bornes. */
export function temperaturesC(text: string): number[] {
  const out: number[] = [];
  const num = (v: string) => Number(v.replace(",", "."));
  // Signe moins Unicode (U+2212) et tirets typographiques lus comme « - ».
  text = text.replace(/[\u2212\u2010-\u2015\ufe63\uff0d]/g, "-");
  // Plages : la première borne hérite de l'unité de la seconde.
  for (const m of text.matchAll(/(?<!\d)([+-]?\d{1,3}(?:[.,]\d+)?)\s*(?:°\s*c?)?\s*(?:to|a|-|–|\.\.|…|bis|hasta)\s*([+-]?\d{1,3}(?:[.,]\d+)?)\s*(?:°|º|deg|degres|degrees)\s*(c|f)?\b/g)) {
    const f = m[3] === "f";
    for (const v of [m[1]!, m[2]!]) {
      const n = num(v);
      if (Number.isFinite(n)) out.push(f ? ((n - 32) * 5) / 9 : n);
    }
  }
  for (const m of text.matchAll(/(?<![\d.,])([+-]?\d{1,3}(?:[.,]\d+)?)\s*(?:(?:°|º|deg|degres|degrees)\s*(c|f|fahrenheit|celsius)?\b|(c|f)\b)/g)) {
    const n = num(m[1]!);
    const unit = m[2] ?? m[3] ?? "c";
    if (!Number.isFinite(n)) continue;
    const c = unit.startsWith("f") ? ((n - 32) * 5) / 9 : n;
    if (!out.some((o) => Math.abs(o - c) < 1e-9)) out.push(Math.round(c * 10) / 10);
  }
  return out;
}
const THERMAL_OPERATING =
  /\b(continu|continue|continuous|continuously|permanent|permanente|en permanence|ambient|ambiante|ambiant|fonctionn\w*|operat\w*|withstand|resist\w*|tenir|remain|rester|reste|doit|must|expose|exposed|peak|pointe|pic|stay|survive|reach|reaches|reaching|atteint|atteindre|monte|rises|max|maxi|maximum|range|plage)\b|\b(at|au|sur|on) (the |le |la )?(capteur|reed|sensor|ils|aimant|magnet)\b|\b(capteur|reed|sensor|ils|aimant|magnet|component|composant)\b[^.]{0,30}\b(at|a|is|est)\b[^.]{0,6}\d/;
const THERMAL_COMPARISON =
  /\b(unlike|contrairement|compared|comparison|comparaison|par rapport|far below|bien en dessous|bien inferieur|next door|voisin|voisine|whereas|alors que|not exposed|pas expose|jamais expose|never exposed|isole|isolated|away from|loin de)\b/;
/** Un procédé de soudure n'est pas une température de fonctionnement. */
const THERMAL_PROCESS = /\b(soud\w*|solder\w*|reflow|brasage|refusion|wave)\b/;
/** Phrase qui décrit une zone AUTRE que le capteur (chambre, four) sans le capteur. */
const OTHER_ZONE = /\b(chamber|chambre|oven|four|enceinte|furnace|process|fluid|fluide|liquid|liquide|water|eau|oil|huile)\b/;
const SENSOR_WORD = /\b(capteur|reed|sensor|ils|aimant|magnet|component|composant|mounting point|point de montage)\b/;

/** Plus haute température de FONCTIONNEMENT vérifiée dans les fiches transcrites
 *  (`sensor-specifications.ts`). Au-delà, aucune gamme standard n'est documentée. */
export const MAX_VERIFIED_OPERATING_C = Math.max(
  ...Object.values(SENSOR_SPECIFICATIONS).flatMap((s) => s.temperatures.map((t) => t.max)),
);

const isSensorSiteTemperature = (f: Fragment) =>
  temperaturesC(f.text).length > 0 &&
  (f.step.key === "environment" || THERMAL_OPERATING.test(f.text)) &&
  !THERMAL_COMPARISON.test(f.text) &&
  !THERMAL_PROCESS.test(f.text) &&
  // « Chamber at 220°C » sans mention du capteur : zone voisine, pas le capteur.
  !(OTHER_ZONE.test(f.text) && !SENSOR_WORD.test(f.text) &&
    /\b(chamber|chambre|oven|four|enceinte|furnace|process|fluid|fluide|liquid|liquide|water|eau|oil|huile)\b[^.;]{0,20}\b(?:at|a|is|est|atteint|reaches)\b[^.;]{0,10}[+-]?\d/.test(f.text));

function sensorSiteRange(frags: Fragment[]): { min: number | null; max: number | null } | null {
  const temps = frags.filter(isSensorSiteTemperature).flatMap((f) => temperaturesC(f.text));
  if (!temps.length) return null;
  const min = Math.min(...temps);
  const max = Math.max(...temps);
  return { min: temps.length > 1 || min < 0 ? min : null, max };
}

/** Écart magnétique publié le plus grand du guide d'activation Standex : SEUIL
 *  DE REVUE, jamais une distance validée pour un couple précis. */
export const MAX_DOCUMENTED_GAP_MM = (() => {
  let max = 0;
  for (const r of ACTIVATION_GUIDE.rows)
    for (const v of [r.upMm, r.toMm]) if (typeof v === "number" && Number.isFinite(v)) max = Math.max(max, v);
  return max;
})();
/* i18n-canonical : points de validation non bloquants. */
export const VALIDATION_POINT = {
  tinyMagnet:
    "Aimant de très petite taille indiqué : sa capacité à actionner le capteur à la distance prévue doit être vérifiée par la R&D Standex.",
  precision:
    "Précision de position de l'ordre du millimètre demandée : aucune précision de commutation n'est garantie sans essai Standex.",
  internalBias:
    "Cible en acier sans aimant externe : un capteur à aimant de polarisation intégré (par exemple MK02) peut convenir, mais la distance de détection dépend de la cible réelle et doit être validée par la R&D Standex. Aucune distance n'est garantie.",
  ferrousStructure:
    "Acier ou matière ferreuse près de l'aimant, ou décalage variable : le champ magnétique peut être dévié. L'actionnement doit être vérifié par la R&D Standex sur l'assemblage réel.",
  shielding:
    "Blindage ou écran magnétique entre l'aimant et le capteur : il peut atténuer le champ jusqu'à empêcher l'actionnement. Un essai Standex est nécessaire.",
  crosstalk:
    "Aimants voisins : leur champ peut actionner ou bloquer le capteur (interférence). L'immunité n'est pas garantie sans essai Standex.",
  dualOutput:
    "Deux sorties ou positions indépendantes : prévoir deux éléments de détection distincts ou une autre architecture multi-sorties validée. Nombre d'éléments, câblage et écartement à valider avec la R&D Standex ; un capteur proposé n'est qu'un élément du système.",
} as const;

/** Deux sorties ou deux positions de détection INDÉPENDANTES. Deux états
 *  mécaniques d'une seule sortie (« ouvert / fermé ») ne comptent pas. */
const DUAL_OUTPUT = [
  /\b(two|deux|2|zwei|dos|due|twee)\b[^.]{0,20}\b(distinct\w*|independent\w*|independant\w*|separate\w*|separe\w*|unabhangig\w*|getrennt\w*|independiente\w*|indipendent\w*)\b[^.]{0,40}\b(limits?|thresholds?|seuils?|niveaux?|levels?|channels?|canaux|elements?|outputs?|sorties?|signals?|signaux|contacts?|positions?|ausgange|salidas|uscite)\b/,
  /\b(two|deux|2)\s+(normally open|no|na)\s+(outputs?|contacts?|sorties?)\b/,
  /\b(three[- ]wire|3[- ]wire|trois fils|3 fils)\b[^.]{0,60}\b(common|commun)\b|\b(common|commun)\b[^.]{0,40}\b(three[- ]wire|3[- ]wire|trois fils|3 fils)\b/,
  /\bone common wire\b[^.]{0,40}\b(two|deux)\b|\b(two|deux)\b[^.]{0,60}\b(one common|un commun|fil commun)\b/,
];
const SINGLE_OUTPUT = /\b(single output|one output|une seule sortie|un seul contact|one contact|single contact|une sortie)\b/;
function dualOutputRequested(frags: Fragment[]): boolean {
  return frags.some((f) => !SINGLE_OUTPUT.test(f.text) && !/\b(?:form c|spdt|inverseur|changeover)\b/.test(f.text) && (DUAL_OUTPUT.some((p) => p.test(f.text)) || /\b(?:deux|two|2)\s+(?:fins de course|end positions|limit switches|entrees automate)\b/.test(f.text)));
}

function validationPoints(frags: Fragment[]): string[] {
  const out: string[] = [];
  const tiny = frags.some((f) => {
    if (!/\b(aimant|magnet)\b/.test(f.text)) return false;
    for (const m of f.text.matchAll(/(\d+(?:[.,]\d+)?)\s*(?:mm)?\s*(?:x|×|\*)\s*(\d+(?:[.,]\d+)?)\s*mm/g)) {
      const a = Number(m[1]!.replace(",", "."));
      const b = Number(m[2]!.replace(",", "."));
      if (Math.max(a, b) <= 6) return true;
    }
    return /\b[1-5](?:[.,]\d+)?\s*mm\s*(diameter|diametre|dia)\b|\b(diameter|diametre|dia|ø)\s*(?:of |de )?[1-5](?:[.,]\d+)?\s*mm\b/.test(f.text);
  });
  if (tiny) out.push(VALIDATION_POINT.tinyMagnet);
  const precise = frags.some((f) =>
    /(±|\+\/-|\+-|plus or minus|plus ou moins)\s*(0(?:[.,]\d+)?|1(?:[.,]0+)?)\s*mm\b/.test(f.text),
  );
  if (precise) out.push(VALIDATION_POINT.precision);
  const has = (p: RegExp) => frags.some((f) => p.test(f.text));
  if (
    has(/\b(no|without|sans|aucun|pas d)\b[^.,;]{0,20}\b(external |externe )?(magnet|aimant)\b/) &&
    has(FERROUS) && !frags.some((f) => FERROUS.test(f.text) && NEGATED_FERROUS.test(f.text)) && has(INTERNAL_BIAS)
  )
    out.push(VALIDATION_POINT.internalBias);
  if (
    frags.some((f) => FERROUS.test(f.text) && !NEGATED_FERROUS.test(f.text) && /\b(magnet|aimant|frame|cadre|linkage|structure|chassis)\b/.test(f.text)) ||
    has(/\b(offset|decalage|desalignement|misalign\w*)\b/)
  )
    out.push(VALIDATION_POINT.ferrousStructure);
  if (has(/\b(shield|shielded|shielding|blindage|blinde|ecran magnetique|abschirmung|mu-metal)\b/))
    out.push(VALIDATION_POINT.shielding);
  if (has(/\b(cross-?talk|diaphonie|adjacent magnets?|neighbou?r\w* magnets?|aimants? voisins?|two adjacent|deux aimants)\b/) ||
    has(/\b(another|other|second|autre|second|deuxieme|weiterer|otro|altro)\b[^.]{0,30}\b(magnet|aimant|magnete|magnet|iman|magnete)\b[^.]{0,40}\b(nearby|near|close|adjacent|located|a proximite|proche|voisin\w*|in der nahe|cerca|vicino)\b/))
    out.push(VALIDATION_POINT.crosstalk);
  if (dualOutputRequested(frags)) out.push(VALIDATION_POINT.dualOutput);
  if(has(/\b(?:nf|nc|normally closed|normalement ferme|inverseur|form c|spdt|changeover)\b/))out.push(CONTACT_REVIEW);
  if(has(/\b(?:atex|sil\s*[1-4]|ossd|ip6[789]|explosi\w*|certifi\w*|immersion permanente|permanent immersion)\b|\b\d+(?:[.,]\d+)?\s*khz\b/))out.push(QUALIFICATION_REVIEW);
  if(has(/\b(?:rainure|t[- ]slot|cylinder groove)\b/))out.push(SPECIAL_MOUNT_REVIEW);
  return out;
}

function assessModalityAndLimits(frags: Fragment[]): FitIssue[] {
  const issues: FitIssue[] = [];
  const analog = anyMatch(frags, ANALOG_CONTINUOUS);
  // Une partie mobile ou un aimant décrits POSITIVEMENT quelque part (non niés
  // dans leur phrase) : la détection reed reste plausible, on ne bloque pas.
  /* Portée LIMITÉE au but énoncé : un aimant, une porte ou une position cités
   * ailleurs (« la position de la porte est connue par un autre système ») ne
   * transforment pas une mesure de température en détection reed. Seul un but
   * de détection tout-ou-rien écrit explicitement (détecter, seuil, alarme…)
   * portant sur un élément mobile ou un niveau lève le blocage. */
  const detectionGoal = (f: Fragment) =>
    DETECT_GOAL.test(f.text) && !NEGATED_GOAL.test(f.text) && (MAGNETIC_MOVER.test(f.text) || LEVEL_THRESHOLD.test(f.text)) && !negatedMover(f.text) && !OTHER_DEVICE.test(f.text);
  const positiveMover = frags.some(detectionGoal);
  const level = frags.some((f) => LEVEL_THRESHOLD.test(f.text) && DETECT_GOAL.test(f.text));
  const ask = [stepFor("detection_goal"), stepFor("states_motion"), stepFor("electrical")];

  /* ---- Mesure linéaire/analogique par effet Hall : autre technologie ---- */
  const hall = frags.filter(
    (f) =>
      /\bhall\b/.test(f.text) &&
      /\b(linear|lineaire|linearer|lineal|lineare|analog\w*|amplitude|proportional\w*|proportionnel\w*|field strength|intensite du champ|three-wire|three wire|3-wire|trois fils)\b/.test(f.text) &&
      !/\b(no|without|sans|pas de|aucun|unrelated|another|other|autre|not the)\b[^.]{0,40}\bhall\b/.test(f.text) &&
      !OTHER_DEVICE.test(f.text),
  );
  if (hall.length > 0) {
    const evidence = hall.map((f) => ({ step: f.step, quote: f.quote }));
    issues.push({
      id: "hall_analog_review",
      title: "Mesure de champ par effet Hall : étude d'ingénierie Standex",
      whatWorks:
        "Votre besoin peut être étudié par l'ingénierie Standex avec un capteur actif adapté à la mesure du champ magnétique.",
      whatFails:
        "Proposer un capteur reed à deux fils : il donne un état tout-ou-rien, pas une sortie linéaire proportionnelle au champ.",
      whatFailsArgs: [],
      why: "Un capteur à effet Hall linéaire est un composant actif à trois fils, alimenté, avec une sortie analogique. Aucun produit de ce type n'est décrit dans cet outil : aucune référence n'est proposée à sa place.",
      diagram: [],
      cautions: [
        "Ce n'est ni un refus ni une impossibilité : c'est une revue d'ingénierie Standex obligatoire avant toute proposition.",
      ],
      changes: [
        { step: stepFor("electrical"), text: "Si un signal tout-ou-rien à deux fils suffit, l'indiquer : un capteur reed peut alors être étudié." },
      ],
      evidence,
      steps: orderedSteps(evidence, [stepFor("detection_goal"), stepFor("electrical")]),
    });
  }

  const quantity = frags.filter(f => !OTHER_DEVICE.test(f.text) && (
    /\b(?:sortie|output)\b[^.;]{0,45}\b(?:4\s*[-–]\s*20\s*ma|0\s*[-–]\s*10\s*v)\b/.test(f.text) ||
    /\b(?:mesur\w*|measur\w*)\b[^.;]{0,50}\b(?:position|courant|current|pression|pressure)\b/.test(f.text) && /\b(?:continu\w*|analog\w*|proportion\w*|courant|current)\b/.test(f.text)
  ));
  if(quantity.length && !hall.length && !frags.some(f=>TEMPERATURE_MEASURE.some(p=>p.test(f.text))) && !frags.some(f=>FLOW_MEASURE.some(p=>p.test(f.text)))) issues.push(clarificationIssue("continuous_quantity_review", quantity, "Votre mesure nécessite une technologie à préciser avec Standex", "Conservez votre besoin de mesure continue : Standex peut étudier la technologie et l’interface adaptées. Un contact reed seul fournit un état, pas cette mesure analogique."));

  /* ---- Température mesurée en continu ---- */
  const tempMeasure = anyMatch(frags, TEMPERATURE_MEASURE).filter((f) => !OTHER_DEVICE.test(f.text));
  const tempModality = tempMeasure.length > 0 && analog.length > 0 && !positiveMover && !level;
  if (tempModality) {
    const evidence = [...tempMeasure, ...analog.filter((f) => !tempMeasure.includes(f))].map((f) => ({ step: f.step, quote: f.quote }));
    issues.push({
      id: "continuous_temperature_measurement",
      title: "Un capteur reed ne mesure pas une température en continu",
      whatWorks:
        "Un capteur reed associé à un aimant donne un état tout-ou-rien : présence, position, fin de course ou seuil d'un élément mobile.",
      whatFails:
        "Fournir une mesure proportionnelle et continue de température (signal analogique) : ce n'est pas le principe d'un contact reed.",
      whatFailsArgs: [],
      why: "Le contact reed s'ouvre ou se ferme sous l'effet d'un champ magnétique. Il ne produit pas de valeur proportionnelle à la température.",
      diagram: [],
      cautions: [
        "Une mesure de température continue relève d'une autre technologie (sonde de température, thermocouple, RTD) : nous ne garantissons pas d'avance sa performance.",
      ],
      changes: [
        { step: stepFor("electrical"), text: "Conservez votre besoin de mesure de température et précisez la plage ainsi que l’interface attendues pour une étude Standex." },
        { step: stepFor("detection_goal"), text: "Si votre besoin est en réalité un état (seuil atteint, position d'un élément mobile), décrivez cet état et l'élément qui bouge." },
        { step: stepFor("electrical"), text: "Indiquer si un signal tout-ou-rien convient à la place d'un signal analogique." },
      ],
      evidence,
      steps: orderedSteps(evidence, ask),
    });
  }

  /* ---- Débit mesuré en continu sans élément mobile ---- */
  const flowMeasure = anyMatch(frags, FLOW_MEASURE);
  const forbidMoving = anyMatch(frags, FORBID_MOVING);
  const flowMover = frags.some(
    (f) => /\b(rotor|turbine|flotteur|float|palette|paddle)\b/.test(f.text) && !negatedMover(f.text),
  );
  const flowSwitch = frags.some((f) => FLOW_SWITCH.test(f.text));
  if (flowMeasure.length > 0 && analog.length > 0 && forbidMoving.length > 0 && !flowMover && !level && !flowSwitch) {
    const seen = new Set<Fragment>();
    const evidence = [...flowMeasure, ...forbidMoving, ...analog]
      .filter((f) => (seen.has(f) ? false : (seen.add(f), true)))
      .map((f) => ({ step: f.step, quote: f.quote }));
    issues.push({
      id: "continuous_flow_measurement",
      title: "Un capteur reed ne mesure pas un débit en continu sans élément mobile aimanté",
      whatWorks:
        "Un capteur reed peut signaler un passage ou un seuil quand un élément aimanté bouge avec le fluide (rotor, palette ou flotteur instrumenté).",
      whatFails:
        "Mesurer un débit de façon proportionnelle et continue dans une conduite sans aucun aimant ni élément mobile : le contact n'a rien qui l'actionne.",
      whatFailsArgs: [],
      why: "Vos réponses interdisent tout élément mobile ou aimant dans la conduite et demandent un signal analogique. Un contact reed ne fournit qu'un état tout-ou-rien déclenché par un champ magnétique.",
      diagram: [],
      cautions: [
        "Une mesure de débit sans pièce mobile relève d'une autre technologie (électromagnétique, ultrasons, thermique) : nous ne garantissons pas d'avance sa performance.",
      ],
      changes: [
        { step: stepFor("target_object"), text: "Indiquer si un élément mobile aimanté (rotor, palette, flotteur) peut être intégré à la conduite." },
        { step: stepFor("electrical"), text: "Indiquer si un signal d'impulsions ou de seuil convient à la place d'un signal analogique." },
      ],
      evidence,
      steps: orderedSteps(evidence, [stepFor("target_object"), stepFor("electrical")]),
    });
  }

  /* ---- Température de fonctionnement au-delà de toute limite vérifiée ---- */
  if (!tempModality) {
    // Au-delà de la plus haute limite VÉRIFIÉE (MK21 : 150 °C) seulement. De
    // 131 à 150 °C, aucun blocage : avertissement par candidat (thermal-fit.ts).
    const hot = frags.filter(
      (f) => isSensorSiteTemperature(f) && temperaturesC(f.text).some((n) => n > MAX_VERIFIED_OPERATING_C),
    );
    if (hot.length > 0) {
      const max = Math.max(...hot.flatMap((f) => temperaturesC(f.text)));
      const evidence = hot.map((f) => ({ step: f.step, quote: f.quote }));
      issues.push({
        id: "extreme_temperature_review",
        title: "Aucune correspondance standard documentée à cette température",
        whatWorks:
          "Votre projet peut être étudié par l'ingénierie Standex : une solution adaptée à cette température n'est pas exclue.",
        whatFails:
          "Proposer ici un capteur standard pour {0} °C au point de montage : aucune limite de fonctionnement vérifiée dans cet outil ne couvre cette température.",
        whatFailsArgs: [String(max)],
        why: "Proposer une gamme standard sans limite de température vérifiée laisserait croire qu'elle convient. La tenue du capteur, de l'aimant et du câble doit être évaluée par la R&D Standex.",
        diagram: [],
        cautions: [
          "Ce n'est ni un refus ni une impossibilité : c'est une revue d'ingénierie Standex obligatoire avant toute proposition.",
        ],
        changes: [
          { step: stepFor("environment"), text: "Préciser la température réelle au point de montage du capteur et de l'aimant, en continu et en pointe." },
          { step: stepFor("environment"), text: "Si cette température concerne une autre zone de la machine, l'indiquer : le capteur peut être placé à l'écart de la source de chaleur." },
        ],
        evidence,
        steps: orderedSteps(evidence, [stepFor("environment")]),
      });
    }
  }

  /* ---- Distance de détection au-delà de toute distance publiée ---- */
  const far = frags.filter((f) => explicitGapsMm(f.text).some((mm) => mm > MAX_DOCUMENTED_GAP_MM));
  if (far.length > 0) {
    const max = Math.max(...far.flatMap((f) => explicitGapsMm(f.text)));
    const evidence = far.map((f) => ({ step: f.step, quote: f.quote }));
    issues.push({
      id: "extreme_gap_review",
      title: "Aucune distance de détection documentée à cet écart",
      whatWorks:
        "Votre besoin peut faire l'objet d'une étude de faisabilité par l'ingénierie Standex, sans engagement de résultat.",
      whatFails:
        "Annoncer un capteur standard à {0} mm de l'aimant : c'est au-delà de toutes les distances d'activation publiées par Standex.",
      whatFailsArgs: [String(max)],
      why: "La distance d'activation dépend de l'aimant, de son orientation et du capteur. Aucune distance n'est extrapolée au-delà des valeurs publiées, et aucune précision de position n'est garantie sans essai.",
      diagram: [],
      cautions: [
        "Un aimant plus gros, un écart réduit ou un autre emplacement peuvent changer la conclusion : rien n'est déclaré impossible ici.",
        "Seuil de revue : la plus grande distance publiée dans le guide d'activation Standex. Ce n'est pas une distance validée pour un couple précis ; la limite réelle est confirmée par la R&D Standex.",
      ],
      changes: [
        { step: stepFor("states_motion"), text: "Indiquer si l'aimant peut être rapproché du capteur, et la distance réelle possible." },
        { step: stepFor("target_object"), text: "Indiquer si un aimant plus grand peut être utilisé." },
      ],
      evidence,
      steps: orderedSteps(evidence, [stepFor("states_motion"), stepFor("target_object")]),
    });
  }
  return issues;
}

function clarificationIssue(id: FitIssueId, frags: Fragment[], title: string, guidance: string): FitIssue {
  const evidence=frags.map(f=>({step:f.step,quote:f.quote}));
  const step=frags[0]?.step ?? stepFor("detection_goal");
  return {id,title,whatWorks:guidance,whatFails:guidance,whatFailsArgs:[],why:guidance,diagram:[],cautions:[],changes:[{step,text:guidance}],evidence,steps:orderedSteps(evidence,[step])};
}

/* i18n-canonical : textes de l'encart pédagogique, traduits au rendu. */
export const FIT_PANEL = {
  titleOne: "Un point à revoir avant de proposer des produits",
  titleMany: "Points à revoir avant de proposer des produits",
  intro:
    "Votre objectif peut être étudié avec une architecture adaptée. Tel qu'il est décrit aujourd'hui, il ne peut pas fonctionner : voici ce qui fonctionne, ce qui ne fonctionne pas, et les adaptations possibles.",
  works: "Ce qui fonctionne",
  fails: "Ce qui ne fonctionne pas",
  why: "Pourquoi",
  diagram: "Le câblage habituel",
  changes: "Adaptations possibles",
  changeAction: "Modifier cette réponse",
  review: "Revoir vos réponses",
  yourWords: "Voir ce que vous avez écrit",
  noRewrite:
    "Vos réponses ne sont jamais modifiées à votre place. Ces boutons ouvrent la question concernée : vous décidez de ce qui change.",
  noProducts:
    "Aucun produit n'est proposé tant que ces points subsistent. Si vous ne souhaitez pas modifier ces contraintes, c'est une limite réelle de la technologie reed, pas un refus de notre part.",
  resolved:
    "Vos réponses ne présentent plus de contradiction : les couples proposés sont de nouveau affichés.",
  demoNotApplication:
    "Les distances d'une démonstration ne valent pas vérification de votre application : ce point de compatibilité reste à traiter.",
  historicalDemo:
    "Démonstration magnétique antérieure, conservée telle quelle : elle ne vaut pas validation de l'application décrite aujourd'hui.",
  /** Lien nommé : l'URL brute n'est jamais affichée dans le texte pédagogique. */
  sourceLabel: "Précautions de manipulation et de charge — Standex",
  sourceUrl:
    "https://standexdetect.com/resources/reed-technology-academy/handling-and-load-precautions/",
  resultOverline: "Point de compatibilité à traiter",
  resultHeadline: "Cette démonstration ne répond pas encore à votre besoin",
} as const;
