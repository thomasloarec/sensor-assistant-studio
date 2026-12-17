import { contactSummary } from "../standex/contact-forms";
import { levelProjectFacts, levelTechnicalFacts } from "../level/dossier";
import { levelRequirements } from "../level/requirements";
import { isIndustry } from "./industries";
import { validSiteCountry } from "./sales-contact";
import { isPcbSensor } from "./product-presentation";
import { requirementAnswer } from "./requirement-answer";
/** Soumission : instantané immuable, statut réel uniquement après succès backend. */
import { dossierHash, toClientDto, type ClientDossierDto, type DesignDossier } from "./dossier";
import type { ConsentBinding, ConsentRecord } from "./privacy";
import { INITIAL_PRIVACY, hasBoundConsent } from "./privacy";
import type { NdaState } from "./nda";
import { ndaAllowsConfidentialTransfer } from "./nda";
import { estimateCableLength, uncoveredMotionStates } from "./cabling";
import { connectorSummaryLines } from "./connectors";
import { CHOSEN_BARE_LEADS, DELEGATED_CONNECTOR } from "./project-checklist";

type Tr = (source: string) => string;
const identity: Tr = (source) => source;

function cablingSummary(dossier: DesignDossier, tr: Tr = identity): string[] {
  if (isPcbSensor(dossier.selectedSensorId)) return [tr("Montage sur PCB : câble et connecteur non applicables.")];
  const e = estimateCableLength(dossier.cabling);
  const uncovered = uncoveredMotionStates(dossier.cabling);
  return [
    `- ${tr("Longueur nécessaire")} : ${e.requiredMm === null ? tr("inconnue (trajet incomplet ou invalide)") : e.requiredMm.toFixed(1) + " mm"}`,
    `- ${tr("Plus long trajet mesuré")} : ${e.longestPathMm === null ? tr("inconnu") : e.longestPathMm.toFixed(1) + " mm"}`,
    `- ${tr("Réserve de service")} : ${dossier.cabling.serviceReserveMm} mm — ${tr("terminaison")} : ${dossier.cabling.terminationMm} mm`,
    `- ${tr("Tolérance fournisseur")} : ±${dossier.cabling.toleranceMm} mm — ${tr("surplus logeable")} : ${dossier.cabling.surplusHousingMm} mm`,
    `- ${tr("Rayon de courbure mini")} : ${dossier.cabling.minBendRadiusMm ?? tr("inconnu")} mm`,
    `- ${tr("États de mouvement couverts")} : ${dossier.cabling.declaredMotionStates.length - uncovered.length}/${dossier.cabling.declaredMotionStates.length}` +
      (dossier.cabling.motionCoverageConfirmed
        ? " (" + tr("couverture confirmée") + ")"
        : " (" + tr("couverture non confirmée") + ")"),
    `- ${tr("Choix de longueur")} : ${
      dossier.cabling.lengthChoice === "standard_to_confirm"
        ? tr("longueur catalogue, à confirmer")
        : dossier.cabling.lengthChoice === "custom_to_confirm"
          ? tr("longueur sur mesure, à confirmer")
          : tr("non décidé")
    }`,
    "- " + tr("Aucune longueur n'est approuvée ici : la R&D Standex vérifie."),
  ];
}

export interface SubmissionSnapshot {
  dossierId: string;
  revision: number;
  hash: string;
  createdAt: string;
  dto: ClientDossierDto;
  transferredFiles: { id: string; fileName: string; path: string; sha256: string }[];
  consents: ConsentRecord[];
  ndaStatus: NdaState["status"];
  /** Historical record only; no longer a submission prerequisite. */
  reviewAcknowledged: boolean;
  /** Contexte serveur réellement visé par cet envoi. */
  binding: ConsentBinding;
}

export interface SubmissionInput {
  dossier: DesignDossier;
  nda: NdaState;
  consents: ConsentRecord[];
  /** Legacy metadata: false when no separate review was requested. */
  reviewAcknowledged: boolean;
  additionalConstraints: string;
  /** Dossier serveur visé (null tant qu'aucun n'existe). */
  serverDossierId?: string | null;
  /** Révision serveur visée : celle que le serveur créera. */
  serverRevision?: number;
}

/** DTO réellement envoyé : contraintes complémentaires incluses. */
export function submissionDto(input: SubmissionInput): ClientDossierDto {
  return toClientDto({
    ...input.dossier,
    // Sending the form accepts its displayed industry, including a prefilled value.
    // Keep the server contract and consent hash aligned without mutating the draft.
    business: {
      ...input.dossier.business,
      industryConfirmed: isIndustry(input.dossier.business.industry),
    },
    freeConstraints: [input.dossier.freeConstraints, input.additionalConstraints]
      .filter((s) => s.trim())
      .join("\n"),
  });
}

/** Empreintes des fichiers réellement transférés, triées : ni plus, ni moins. */
export function transferredDigests(dossier: DesignDossier): string[] {
  return dossier.attachments
    .filter((a) => a.transferred && a.storagePath && a.sha256)
    .map((a) => (a.sha256 as string).toLowerCase())
    .sort();
}

/** Ce à quoi le consentement doit être lié pour être valable MAINTENANT. */
export async function submissionBinding(input: SubmissionInput): Promise<ConsentBinding> {
  return {
    serverDossierId: input.serverDossierId ?? null,
    revision: input.serverRevision ?? input.dossier.revision,
    contentHash: await dossierHash(submissionDto(input)),
    fileDigests: transferredDigests(input.dossier),
  };
}

/** Contexte projet ESSENTIEL : chaque champ porte soit une vraie valeur, soit
 *  le choix explicite « Non défini pour le moment ». Une valeur par défaut d'un
 *  dossier neuf (volume inconnu, phase non choisie, date vide) n'est jamais une
 *  réponse. La date d'échantillons reste facultative. Aucune valeur n'est
 *  écrite ici : la personne décide. */
/* i18n-canonical : messages renvoyés vers le champ concerné. */
export const BUSINESS_FIELD_MESSAGES = {
  annualVolume: "Volume annuel de capteurs : indiquez un nombre ou choisissez « Non défini pour le moment ».",
  projectPhase: "Phase du projet : choisissez une phase ou « Non défini pour le moment ».",
  seriesStartDate: "Date de lancement série : indiquez une date ou choisissez « Non défini pour le moment ».",
  seriesDurationYears: "Durée de série : indiquez une durée ou choisissez « Non défini pour le moment ».",
} as const;

/** Date calendaire AAAA-MM-JJ réellement existante (pas de 2026-02-31). */
export function isIsoDate(value: unknown): boolean {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function missingBusinessContext(dossier: DesignDossier): string[] {
  const b = dossier.business;
  const deferred = new Set(b.undefinedFields ?? []);
  const answered: Record<keyof typeof BUSINESS_FIELD_MESSAGES, boolean> = {
    // Mêmes règles que lead_priv.business_context_missing (migration v1.11).
    annualVolume:
      b.annualVolume.kind === "known" &&
      Number.isSafeInteger(b.annualVolume.sensorsPerYear) &&
      b.annualVolume.sensorsPerYear > 0 &&
      b.annualVolume.sensorsPerYear <= 1_000_000_000,
    projectPhase: ["exploration", "design", "prototype", "industrialisation"].includes(b.projectPhase),
    seriesStartDate: isIsoDate(b.seriesStartDate),
    seriesDurationYears:
      typeof b.seriesDurationYears === "number" &&
      Number.isFinite(b.seriesDurationYears) &&
      b.seriesDurationYears > 0 &&
      b.seriesDurationYears <= 100,
  };
  return (Object.keys(BUSINESS_FIELD_MESSAGES) as (keyof typeof BUSINESS_FIELD_MESSAGES)[])
    .filter((k) => !answered[k] && !deferred.has(k))
    .map((k) => BUSINESS_FIELD_MESSAGES[k]);
}

export type SubmissionCheck = { ok: true } | { ok: false; problems: string[] };

export async function checkSubmission(input: SubmissionInput): Promise<SubmissionCheck> {
  const problems: string[] = [];
  if (input.dossier.levelStudy) problems.push(...levelRequirements(input.dossier.levelStudy.context)
    .filter(issue => issue.id === "scope" || issue.id === "empty").map(issue => issue.message));
  if (!isIndustry(input.dossier.business.industry))
    problems.push("Choisissez une industrie.");
  if (!input.dossier.business.contactEmail?.trim())
    problems.push("Renseignez un contact pour le retour Standex.");
  if (!input.dossier.business.siteCity?.trim() || !validSiteCountry(input.dossier.business.siteCountry))
    problems.push("Renseignez la ville et le pays de votre site pour contacter le responsable Standex de votre zone.");
  problems.push(...missingBusinessContext(input.dossier));
  if (!ndaAllowsConfidentialTransfer(input.nda))
    problems.push(
      "NDA requis : aucun transfert confidentiel n'est possible sans preuve vérifiée d'un NDA en vigueur.",
    );
  const binding = await submissionBinding(input);
  if (!input.consents.some((c) => c.kind === "supabase_dossier"))
    problems.push("Consentement d'envoi du projet non recueilli.");
  else if (!hasBoundConsent({ ...INITIAL_PRIVACY, consents: input.consents }, "supabase_dossier", binding))
    problems.push(
      "Le contenu, le projet visé ou les fichiers ont changé depuis votre accord : relisez le résumé et confirmez à nouveau.",
    );
  return problems.length ? { ok: false, problems } : { ok: true };
}


/** Gel PROFOND : un instantané ne doit pas suivre les modifications ultérieures. */
export function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child);
  }
  return value;
}

export async function buildSnapshot(
  input: SubmissionInput,
  now = new Date().toISOString(),
): Promise<SubmissionSnapshot> {
  const dto: ClientDossierDto = submissionDto(input);
  // Copie détachée AVANT gel : plus aucun lien avec l'état vivant du dossier.
  const detached = structuredClone(dto);
  const binding = await submissionBinding(input);
  return deepFreeze({
    dossierId: input.dossier.id,
    revision: input.dossier.revision,
    hash: binding.contentHash,
    createdAt: now,
    dto: detached,
    // Seuls les fichiers réellement transférés ET empreintés sont listés.
    transferredFiles: input.dossier.attachments
      .filter((a) => a.transferred && a.storagePath && a.sha256)
      .map((a) => ({
        id: a.id,
        fileName: a.fileName,
        path: a.storagePath as string,
        sha256: (a.sha256 as string).toLowerCase(),
      })),
    consents: input.consents,
    ndaStatus: input.nda.status,
    reviewAcknowledged: input.reviewAcknowledged,
    binding,
  });
}

export type SubmissionOutcome =
  | { status: "submitted"; submissionId: string; at: string }
  | { status: "not_submitted"; reason: string };

export interface SubmissionBackend {
  available: boolean;
  submit?: (snapshot: SubmissionSnapshot) => Promise<{ id: string; at: string }>;
}

export async function submit(
  input: SubmissionInput,
  backend: SubmissionBackend,
): Promise<SubmissionOutcome> {
  const check = await checkSubmission(input);
  if (!check.ok) return { status: "not_submitted", reason: check.problems.join(" ") };
  if (!backend.available || !backend.submit)
    return {
      status: "not_submitted",
      reason:
        "La liaison avec l'équipe Standex n'est pas encore activée : votre projet n'a pas été envoyé. " +
        "Il reste intact dans cet onglet et vous pouvez l'exporter.",
    };
  try {
    const result = await backend.submit(await buildSnapshot(input));
    return { status: "submitted", submissionId: result.id, at: result.at };
  } catch (error) {
    return {
      status: "not_submitted",
      reason: error instanceof Error ? error.message : "Échec de l'envoi.",
    };
  }
}

/** Résumé canonique en français par défaut (snapshot, export, revue).
 * `tr` sert UNIQUEMENT à l'affichage localisé : les valeurs saisies par la
 * personne (valeurs d'exigence, contraintes libres, titre) ne passent jamais
 * par la traduction. */
export function technicalSummary(dossier: DesignDossier, tr: Tr = identity): string {
  const line = (r: { key: string; label: string; value: string; unit: string | null; state: string }) =>
    `- ${tr(r.label)} : ${requirementAnswer(dossier, r.key, tr) || tr("inconnu")}${r.unit ? " " + r.unit : ""} (${
      r.state === "confirmed" || (!r.value.trim() && requirementAnswer(dossier, r.key, tr))
        ? tr("confirmé")
        : r.state === "hypothesis"
          ? tr("hypothèse")
          : tr("inconnu")
    })`;
  const volume =
    dossier.business.annualVolume.kind === "known"
      ? `${dossier.business.annualVolume.sensorsPerYear} ${tr("capteurs/an")}`
      : tr("inconnu");
  return [
    `# ${dossier.title} — ${tr("révision")} ${dossier.revision}`,
    "",
    ...(dossier.workshop ? [
      `## ${tr("Atelier 3D")}`,
      `- ${tr("Capteur")} : ${dossier.workshop.sensorId}`,
      `- ${tr("Forme du contact")} · ${contactSummary(dossier.workshop, tr)}`,
      `- ${tr("Aimant")} : ${dossier.workshop.magnetModel}`,
      `- ${tr("Simulation indicative · distances à confirmer avec Standex")}`,
      "",
    ] : []),
    `## ${tr("Exigences")}`,
    ...(dossier.levelStudy ? levelProjectFacts(dossier.levelStudy,tr).map(([label,value])=>`- ${label} : ${value}`) : dossier.requirements.map(line)),
    "",
    `## ${tr("Contraintes libres")}`,
    dossier.freeConstraints || "—",
    "",
    `## ${tr("Contexte projet")}`,
    `- ${tr("Industrie")} : ${dossier.business.industry || tr("inconnu")}`,
    `- ${tr("Numéro de téléphone")} : ${dossier.business.contactPhone || tr("inconnu")}`,
    `- ${tr("Ville du site")} : ${dossier.business.siteCity || tr("inconnu")}`,
    `- ${tr("Pays du site")} : ${dossier.business.siteCountry || tr("inconnu")}`,
    `- ${tr("Phase")} : ${tr(dossier.business.projectPhase)}`,
    `- ${tr("Volume annuel")} : ${volume}`,
    `- ${tr("Démarrage série")} : ${dossier.business.seriesStartDate ?? tr("inconnu")}`,
    `- ${tr("Échantillons utiles avant")} : ${dossier.business.samplesNeededBy ?? tr("inconnu")}`,
    `- ${tr("Durée série")} : ${dossier.business.seriesDurationYears ?? tr("inconnu")} ${tr("ans")}`,
    "",
    ...(dossier.levelStudy ? [`## ${tr(dossier.levelStudy.customRequest?"Votre demande de personnalisation":"Configuration technique")}`,...levelTechnicalFacts(dossier,tr).map(([label,value])=>`- ${label} : ${value}`)] : [
    `## ${tr("Câblage")}`,
    ...cablingSummary(dossier, tr),
    "",
    `## ${tr("Terminaison")}`,
    ...(isPcbSensor(dossier.selectedSensorId)
      ? []
      : [
          // Un choix VOLONTAIRE de rester sans connecteur est dit comme tel : il ne
          // doit pas se lire comme le défaut d'un dossier neuf ni comme une
          // délégation à Standex.
          ...(dossier.termination.kind === "bare_leads" &&
          (dossier.delegatedDecisions ?? []).includes(CHOSEN_BARE_LEADS) &&
          !(dossier.delegatedDecisions ?? []).includes(DELEGATED_CONNECTOR)
            ? [`- ${tr("Choix du client : pas de connecteur, fils nus.")}`]
            : []),
          ...connectorSummaryLines(dossier.termination, tr).map((l) => `- ${l}`),
        ]),
    ]),
  ].join("\n");
}
