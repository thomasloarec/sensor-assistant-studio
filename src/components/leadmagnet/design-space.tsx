import { LevelReviewFacts } from "../level/level-review-facts";
import { MagneticEnvironmentFields } from "./magnetic-environment-fields";
import { ProjectPrivacyNotice } from "./project-privacy-notice";
import type { LevelJourneyEditor } from "../level/level-journey";
import { mergeLevelEdits } from "@/lib/level/resume";
import { dossierForReport } from "@/lib/leadmagnet/report-revision";
import { ConnectorPreferenceFields } from "./connector-preference-fields";
import { CableConnectionPanel } from "./cable-connection-panel";
import { CustomCableLength } from "./custom-cable-length";
import { ProjectContactFields } from "./project-contact-fields";
import { ProjectTitle } from "./project-title";
import { trackUsage, setUsageFlow, bindUsageSubmission, usageChoice, subscribeUsage } from "@/lib/usage/client";
import { useId, useSyncExternalStore } from "react";
import { useProjectIdentity } from "./use-project-identity";
import { currentClientTrace, recordClientTrace, traceForWorkshopEdit } from "@/lib/standex/client-pedagogical";
import { NeedExamples } from "./need-examples";
import { BookingDialog } from "./booking-dialog";
import { SubmissionProblemsDialog } from "./submission-problems-dialog";
import {
  EXTERNAL_TRANSLATION_ENABLED,
  externalTranslationAllowed,
  stripDisabledConsents,
} from "@/lib/leadmagnet/external-translation";
import { pairDemonstration } from "@/lib/standex/magnetic-workshop";
import { isPcbSensor, housingMaterial, pairCategory } from "@/lib/leadmagnet/product-presentation";
import { pairCardFor } from "@/lib/leadmagnet/pair-cards";
import { useDetectionDataRevision } from "@/lib/standex/detection-data/store";
import { requirementAnswer } from "@/lib/leadmagnet/requirement-answer";
import { projectPdfFilename } from "@/lib/leadmagnet/project-reference";
import { getLocale, isLocale, msg, setLocale, t, uiError, type Locale } from "@/lib/i18n/core";
import { createNdaSync, StaleContextError } from "@/lib/leadmagnet/nda-sync";
import { Link } from "@tanstack/react-router";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Download,
  Upload,
  AlertTriangle,
  Info,
  UserRound,
  FileText,
  Box,
  Cpu,
  Cable,
  Loader2,
  Pencil,
  Check,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CandidateThumbnail } from "@/components/leadmagnet/candidate-thumbnail";
import { PairFacts } from "./pair-facts";
import { ContactOptions } from "@/components/standex/workshop/contact-options";
import { contactSummary, selectedContact, sensorForForm, sensorForms } from "@/lib/standex/contact-forms";
import { PairThumbnail } from "@/components/leadmagnet/pair-thumbnail";
import { CUSTOM_SENSOR_ID, formatMm, sensorById, sensorDisplayTitle, sensorDisplayVariant, sizeLabel } from "@/lib/standex/sensor-catalog";
import {
  blockedBy,
  suggestionFilters,
  explorationFilters,
  mergeFilters,
  EXPLORABLE_MOUNTINGS,
  EXPLORABLE_SHAPES,
  type ExplorationChoice,
  type SuggestionFilterId,
  filterLabel,
} from "@/lib/leadmagnet/suggestion-filters";
import { rankSuggestions, suggestedOrder } from "@/lib/leadmagnet/suggestion-ranking";
import { DecimalMmInput } from "@/components/leadmagnet/decimal-mm-input";

import {
  checklistProgress,
  delegatedQuestion,
  isDelegated,
  projectChecklist,
  DELEGATED_CABLE,
  DELEGATED_CONNECTOR,
  CHOSEN_BARE_LEADS,
  DELEGATED_CONTEXT,
  DELEGATED_MOUNTING,
  TRIAL_REQUEST,
  DELEGATED_SENSOR,
} from "@/lib/leadmagnet/project-checklist";
import SensorCard from "@/components/standex/workshop/sensor-card";
import { ConnectorChoices } from "@/components/leadmagnet/connector-choices";
import SensorCatalog from "@/components/standex/workshop/sensor-catalog";
import { LanguagePicker, useLocale } from "@/lib/i18n/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  createDossier,
  currentMounting,
  confirmRequirement,
  proposeRequirement,
  parseAnnualVolume,
  toClientDto,
  REQUIREMENT_ORDER,
  REQUIREMENT_LABELS,
  type DesignDossier,
  type MountingChoice,
  type ScrewStyle,
} from "@/lib/leadmagnet/dossier";
import { detectMountingIntent } from "@/lib/leadmagnet/mounting-intent";
import { CANDIDATE_DISCLAIMER, evaluateCandidates } from "@/lib/leadmagnet/candidates";
import { assessApplicationFit, FIT_PANEL, VALIDATION_POINT } from "@/lib/leadmagnet/application-fit";
import { pairGapWarning, requestedContactForm } from "@/lib/leadmagnet/requirement-context";
import { THERMAL_SHORT, thermalWarning } from "@/lib/leadmagnet/thermal-fit";
import { detectEnvelopeFromText, ENVELOPE_TEXT, envelopeIsEmpty } from "@/lib/leadmagnet/envelope-text";
import { CompatibilityPanel } from "./compatibility-panel";
import { LocalizedValidationMessage } from "./localized-validation-message";
import {
  applyRoutingPick,
  compareStandardLengths,
  estimateCableLength,
  resetRouting,
  routingPoints,
  rangeCableLengthNote,
  uncoveredMotionStates,
  undoRoutingPick,
  type CablingConfig,
  type Point,
  type RoutingSlot,
  type RoutingTarget,
} from "@/lib/leadmagnet/cabling";

import {
  CONNECTOR_FIELD_LABELS,
  DEFAULT_TERMINATION,
  EMPTY_CONNECTOR_DRAFT,
  connectorSummaryLines,
  terminationFromDraft,
  type ConnectorDraft,
} from "@/lib/leadmagnet/connectors";
import {
  EXPORT_BINARY_NOTICE,
  buildDossierExport,
  parseDossierExport,
  parseServerSnapshot,
} from "@/lib/leadmagnet/dossier-io";
import {
  INITIAL_PRIVACY,
  MEMORY_LOSS_WARNING,
  STORAGE_BADGE,
  LOCAL_ASSISTANT_LABEL,
  grantConsent,
  hasBoundConsent,
  pruneStaleConsents,
  sameBinding,
  type ConsentBinding,
  type PrivacyState,
} from "@/lib/leadmagnet/privacy";
import {
  APPROVED_NDA_TEMPLATE,
  INITIAL_NDA,
  NDA_FIELD_LABELS,
  NDA_DISABLE_CONFIRMATION,
  disableNda,
  enableNda,
  ndaDisableNeedsConfirmation,
  planNdaToggle,
  ndaAllowsConfidentialTransfer,
  ndaDisableBlockedReason,
  ndaStatusLabel,
  prepareNda,
  type NdaState,
} from "@/lib/leadmagnet/nda";
import {
  fillNdaTemplate,
  loadNdaTemplate,
  missingNdaFields,
  type FilledNda,
} from "@/lib/leadmagnet/nda-docx";

import { checkSubmission, submissionBinding } from "@/lib/leadmagnet/submission";
import { submit, technicalSummary } from "@/lib/leadmagnet/submission";
import { applyBindingCycle, consentNoticeFor } from "@/lib/leadmagnet/submission-cycle";
import {
  sentHistory,
  statusDetail,
  statusHeadline,
  submissionStatusKind,
  submitButtonLabel,
  type SentRevisionRecord,
} from "@/lib/leadmagnet/submission-status";
import { checkLeadBackend, type LeadBackendStatus } from "@/lib/leadmagnet/backend";
import { requestEnglishReport } from "@/lib/leadmagnet/english-report.functions";
import { englishReportMessage } from "@/lib/leadmagnet/english-report-messages";
import { EnglishRunLock } from "@/lib/leadmagnet/english-run-lock";
import {
  ndaTransferGuidance,
  runGuardedSubmit,
  submitFailureMessage,
  type SubmitPhase,
  type ReviewOperation,
} from "@/lib/leadmagnet/review-submit-state";

import {
  createDossier as createServerDossier,
  createSupabaseSubmissionBackend,
  uploadDesignFile,
  downloadDesignFile,
  prepareNdaOnServer,
  fetchNdaStatus,
  setNdaRequirement,
  type NdaStatusView,
  type UploadedFile,
} from "@/lib/leadmagnet/supabase-adapter";
import { supabase } from "@/lib/standex/supabase";
import { applyVariant } from "@/lib/leadmagnet/variant";
import { AuthPanel } from "@/components/leadmagnet/auth-panel";
import { CUSTOMER_EMAIL_ACCESS, customerRequest, savePendingProject, preparePendingFile, newPendingIdentity, customerAccessMessage, type PendingIdentity } from "@/lib/leadmagnet/customer-access";
import { buildSnapshot } from "@/lib/leadmagnet/submission";
import { ClientFollowUp } from "@/components/leadmagnet/client-followup";
import { WorkspacePanel } from "@/components/leadmagnet/workspace-panel";
import { ReviewSubmitControl } from "@/components/leadmagnet/review-submit-control";
import { SubmissionFeedback, type SubmissionMessage } from "@/components/leadmagnet/submission-feedback";
import {
  DocumentViewer,
  documentFromBytes,
  documentFromFile,
  renderMarkdown,
  type ViewerDocument,
} from "@/components/leadmagnet/document-viewer";
import { machineFileBytes, restoreSharedMachineFile, machineTransferFileName } from "@/lib/standex/machine-assets";
import {
  draftFromHousing,
  terminationFromHousing,
} from "@/lib/leadmagnet/connector-library";
import { routeSamples, SEARCH_LINK_DISCLAIMER } from "@/lib/leadmagnet/samples";
import { mk06Part, type Mk06Part } from "@/lib/standex/mk06";
import { DEFAULT_WORKSHOP, applyMk06Part, applyPairSelection, contactSelectionPatch, parseWorkshopConfig } from "@/lib/standex/magnetic-workshop";
import { reviewIllustrativeNote } from "@/lib/standex/workshop-guide";
import type { WorkshopConfig } from "@/lib/standex/magnetic-workshop";
import { ProjectContextFields } from "./project-context-fields";
import { standardLengthsMm } from "@/lib/leadmagnet/cable-options";
import { BrandLogo, documentLogoSource } from "@/components/standex/brand-logo";
import { usePublishedHeaderHeight } from "@/components/standex/app-header";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { pairCards, type PairCard } from "@/lib/leadmagnet/pair-cards";
import { ResultView } from "@/components/leadmagnet/result-view";
import {
  latestTestedPair,
  recordTestedPair,
  type TestedPair,
} from "@/lib/leadmagnet/tested-pairs";
import { testedPairGuideFact } from "@/lib/leadmagnet/tested-pair-guide";

import {
  openPrivateErrorScope,
  reportPrivateError,
  PRIVATE_ERROR_CODES,
} from "@/lib/lovable-error-reporting";

const MagneticWorkshop = lazy(() => import("@/components/standex/workshop/workshop"));
const LevelJourney = lazy(() => import("@/components/level/level-journey"));

export function PrivateDesignError({ reset }: { reset: () => void }) {
  useLocale();
  useEffect(() => {
    reportPrivateError(PRIVATE_ERROR_CODES.design_workspace);
  }, []);
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md space-y-3 text-center">
        <h1 className="text-xl font-semibold">{t("L'espace de conception s'est interrompu")}</h1>
        <p className="t-caption">
          {t(
            "Le détail de l’incident reste sur votre appareil : seul un code d’incident anonyme a été signalé.",
          )}
        </p>
        <Button onClick={reset}>{t("Réessayer")}</Button>
      </div>
    </div>
  );
}

/* i18n-canonical : libellés courts de la carte « Votre projet », traduits au
   rendu. Ils ne remplacent PAS les libellés d'exigence du dossier : l'export,
   le résumé technique et l'envoi gardent les libellés techniques complets. */
const REVIEW_SHORT_LABELS: Record<string, string> = {
  detection_goal: "Besoin",
  states_motion: "Mouvement",
  mounting: "Montage",
  envelope: "Place disponible",
  electrical: "Électrique",
  environment: "Environnement",
};


const stateBadge = (state: string) =>
  state === "confirmed" ? t("Confirmé") : state === "hypothesis" ? t("Hypothèse") : "Inconnu";

const num = (raw: string): number | null => {
  const v = Number(raw.replace(",", "."));
  return raw.trim() && Number.isFinite(v) ? v : null;
};

function pointFields(label: string, value: Point | null, onChange: (p: Point | null) => void) {
  const p = value ?? [0, 0, 0];
  return (
    <div className="space-y-1">
      <Label className="t-label">{label} (mm)</Label>
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <Input
            key={i}
            className="t-metric h-11 min-w-0 w-32 text-right"
            inputMode="decimal"
            value={value ? String(p[i]) : ""}
            placeholder={["X", "Y", "Z"][i]!}
            onChange={(e) => {
              const v = num(e.target.value);
              const next: Point = [p[0], p[1], p[2]];
              next[i] = v ?? 0;
              onChange(e.target.value.trim() === "" && !value ? null : next);
            }}
          />
        ))}
      </div>
    </div>
  );
}

/** Questions du parcours guidé : une intention simple par écran, reliée à la
 * MÊME exigence du dossier que le mode détaillé (aucun second état). */
/* i18n-canonical : libellés stockés en français, traduits au rendu par t(). */
/** Six étapes : une catégorie claire, puis une question précise. Aucune question
 *  de volume, de durée de série ou de calendrier ici : ces sujets restent dans
 *  « Avec Standex ». Les dimensions ne sont demandées qu'une fois, en saisie
 *  structurée sous Montage. */
export const GUIDED_QUESTIONS: {
  key: string;
  category: string;
  prompt: string;
  example: string;
  placeholder: string;
}[] = [
  {
    key: "detection_goal",
    category: "Application",
    prompt: "Dans quel équipement, et pour quoi faire ?",
    example: "machine à café professionnelle : savoir si le réservoir est bien en place",
    placeholder: "Décrivez votre équipement…",
  },
  {
    key: "target_object",
    category: "Élément à détecter",
    prompt: "Quelle pièce doit être détectée ?",
    example: "un réservoir amovible en plastique, un tiroir métallique, un piston",
    placeholder: "Décrivez la pièce à détecter…",
  },
  {
    key: "states_motion",
    category: "Mouvement et détection",
    prompt: "Comment cette pièce bouge-t-elle, et quels états faut-il distinguer ?",
    example: "elle coulisse de 20 mm ; présente ou retirée",
    placeholder: "Décrivez le mouvement…",
  },
  {
    key: "mounting",
    category: "Montage",
    prompt: "Où placer le capteur, et comment le tenir ?",
    example: "vissé à l'intérieur du bâti, en face de la pièce mobile",
    placeholder: "Décrivez la position et la fixation…",
  },
  {
    key: "electrical",
    category: "Électrique",
    prompt: "À quoi le capteur sera-t-il relié ?",
    example: "une carte 5 V, un automate 24 V, un petit relais",
    placeholder: "Indiquez la tension ou l'entrée…",
  },
  {
    key: "environment",
    category: "Environnement",
    prompt: "Que doit-il supporter à cet endroit ?",
    example: "humidité, huile, vibrations, températures élevées, extérieur",
    placeholder: "Décrivez les conditions d'utilisation…",
  },
];

/** Avancement des questions déjà franchies. La question affichée n'est jamais
 * comptée comme terminée avant l'action explicite Continuer / Je ne sais pas. */
export const guidedQuestionProgress = (focusIndex: number, total: number): number =>
  total > 0 ? Math.min(Math.max(focusIndex, 0), total) / total : 0;

export interface DesignSpaceProps {
  /** Reuse the entire review, NDA, consent, PDF and submission flow for level studies.
   * The caller keeps this instance mounted across edits, preserving server identity. */
  reviewOnly?: { dossier: DesignDossier; onEditProject: () => void; onEditConfiguration: () => void; onIdentity?: (title:string, source:DesignDossier["titleSource"]) => void; onCustomizationChange?: (value:string) => void };

  /** "page" : route /design autonome. "embedded" : monté dans l'espace projet de l'accueil. */
  chrome?: "page" | "embedded";
  /** false : l'accueil est affiché devant. Les panneaux, eux, restent utilisables :
   * il n'existe qu'UN seul espace, jamais un second compte parallèle. */
  visible?: boolean;
  /** Compteur incrémenté par l'accueil quand l'utilisateur demande « Mon espace ». */
  accountRequest?: number;
  /** Explicit Start action; other workspace entry points keep their current route. */
  detectionChoiceRequest?: number;
  /** Appelé quand un projet est réellement ouvert, créé ou repris ici. */
  onWorkspaceOpen?: () => void;
  /** Projet demandé par un lien « /?dossier=… » : ouvert seulement s'il
   * appartient au compte connecté, avec la garde du brouillon en cours. */
  requestedDossierId?: string | null;
  /** Retour à l'accueil depuis le logo, SANS démonter cet espace : le brouillon
   * en mémoire, les panneaux et l'atelier restent intacts et on peut revenir. */
  onGoHome?: () => void;
}

export function DesignSpace({
  chrome = "page",
  visible = true,
  accountRequest = 0,
  detectionChoiceRequest = 0,
  onWorkspaceOpen,
  onGoHome,
  requestedDossierId = null,
  reviewOnly,
}: DesignSpaceProps) {
  useLocale();
  const formId = useId();
  const [dossier, setDossier] = useState<DesignDossier>(() => reviewOnly?.dossier ?? createDossier());
  const activeReview = reviewOnly?.dossier.id === dossier.id ? reviewOnly : undefined;
  const restoredLevel = Boolean(dossier.levelStudy && !activeReview);
  const levelEditorRef = useRef<LevelJourneyEditor>(null);
  const acceptLevelEdits = useCallback((edited: DesignDossier) => {
    setDossier(current => mergeLevelEdits(current, edited));
  }, []);
  useEffect(() => {
    if (!reviewOnly) return;
    // Technical edits invalidate the normal content-bound consent. Business answers,
    // NDA and server revision belong to this review instance and are never reset.
    setDossier(previous => previous.id !== reviewOnly.dossier.id ? previous : ({ ...reviewOnly.dossier, business: previous.business,
      revision: previous.revision, updatedAt: new Date().toISOString() }));
  }, [reviewOnly?.dossier]);
  useEffect(() => {
    if (activeReview && dossier.titleSource && (dossier.title !== activeReview.dossier.title || dossier.titleSource !== activeReview.dossier.titleSource))
      activeReview.onIdentity?.(dossier.title,dossier.titleSource);
  }, [dossier.title,dossier.titleSource,activeReview?.onIdentity]);
  const usageConsent = useSyncExternalStore(subscribeUsage, usageChoice, () => null);
  useEffect(() => { if (visible) { setUsageFlow(dossier.id); trackUsage("project_started", {}, true); } }, [visible, dossier.id, usageConsent]);
  /** L'espace est monté CACHÉ dès l'accueil : la langue d'origine du projet
   * n'est capturée qu'au démarrage réel, jamais à ce montage silencieux. */
  const localeCapturedRef = useRef(false);
  /** Langue d'origine du projet courant, suivie hors rendu pour pouvoir la
   * rétablir quand on revient au projet depuis l'accueil. */
  const dossierLocaleRef = useRef<Locale>("fr");

  useEffect(() => {
    dossierLocaleRef.current = dossier.sourceLocale;
  }, [dossier.sourceLocale]);

  const [privacy, setPrivacyState] = useState(INITIAL_PRIVACY);
  /** Toute écriture des accords passe par ce filtre : un accord de traduction
   *  externe restauré, importé ou hérité d'un ancien état est retiré tant que la
   *  fonction est coupée. Aucun garde-fou ne peut donc le lire ensuite. */
  const setPrivacy = useCallback(
    (update: PrivacyState | ((previous: PrivacyState) => PrivacyState)) =>
      setPrivacyState((previous) =>
        stripDisabledConsents(typeof update === "function" ? update(previous) : update),
      ),
    [],
  );
  /** Miroir synchrone de l'état des accords : l'effet de liaison est asynchrone
   * et ne doit pas relire une valeur capturée trop tôt. */
  const privacyRef = useRef(privacy);
  privacyRef.current = privacy;
  const [nda, setNda] = useState<NdaState>(INITIAL_NDA);
  const [ndaPreview, setNdaPreview] = useState<FilledNda | null>(null);
  const [ndaError, setNdaError] = useState<string | null>(null);
  /** Statut NDA faisant autorité : lu au serveur, jamais déduit d'une case cochée. */
  const [ndaServer, setNdaServer] = useState<NdaStatusView | null>(null);

  // Câblage et terminaison vivent DANS le dossier : ils suivent export, résumé et révision.
  const cabling = dossier.cabling;
  const setCabling = useCallback(
    (update: (c: CablingConfig) => CablingConfig) =>
      setDossier((d) => ({
        ...d,
        cabling: update(d.cabling),
        updatedAt: new Date().toISOString(),
      })),
    [],
  );
  const termination = dossier.termination;
  const [connectorDraft, setConnectorDraft] = useState<ConnectorDraft>(EMPTY_CONNECTOR_DRAFT);
  const [connectorError, setConnectorError] = useState<string | null>(null);
  /**
   * Intention d'exprimer une préférence de connecteur : état d'OUVERTURE, distinct
   * de la référence technique retenue (dossier.termination) et de la délégation à
   * Standex. Cocher ouvre la sélection sans choisir de connecteur ; replier ne
   * supprime jamais la référence déjà enregistrée.
   */
  const [connectorWanted, setConnectorWanted] = useState(false);

  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [backend, setBackend] = useState<LeadBackendStatus | null>(null);
  // Dossier serveur : créé à la première transmission réussie, puis réutilisé.
  const [serverDossierId, setServerDossierId] = useState<string | null>(null);
  const [serverRevision, setServerRevision] = useState(0);
  const [extraConstraints, setExtraConstraints] = useState("");
  const [submitMessage, setSubmitMessage] = useState<SubmissionMessage | null>(null);
  const [submitMessageTone, setSubmitMessageTone] = useState<"info" | "danger" | "success">("info");
  /** Dernière révision RÉELLEMENT confirmée par le serveur. Elle décrit un
   * envoi passé, jamais le brouillon ouvert à l'écran. */
  const [lastSent, setLastSent] = useState<SentRevisionRecord | null>(null);

  /** État FACTUEL de la version anglaise du rapport : jamais « envoyé en anglais »
   * tant que le serveur n'a pas publié une version prête pour cette révision. */
  const [englishMessage, setEnglishMessage] = useState<string | null>(null);
  const [englishRetry, setEnglishRetry] = useState<{
    dossierId: string;
    revisionId: string;
    contentHash: string;
  } | null>(null);
  /** Demande de version anglaise en cours : verrou par génération unique, pour
   * qu'une réponse tardive n'écrive jamais dans un autre projet ni dans une
   * demande plus récente, et ne libère pas le verrou de cette dernière. */
  const englishLockRef = useRef(new EnglishRunLock());
  const [englishBusy, setEnglishBusy] = useState(false);
  /** Abandon SYNCHRONE de toute demande en cours + remise à zéro de l'affichage. */
  const resetEnglishReport = useCallback(() => {
    englishLockRef.current.invalidate();
    setEnglishBusy(false);
    setEnglishMessage(null);
    setEnglishRetry(null);
  }, []);
  // Écran démonté : plus aucune réponse ne doit écrire quoi que ce soit.
  useEffect(() => {
    const lock = englishLockRef.current;
    return () => lock.invalidate();
  }, []);

  const [showWorkshop, setShowWorkshop] = useState(false);
  const [levelPreviewOpen, setLevelPreviewOpen] = useState(false);
  const [levelChoiceRequest, setLevelChoiceRequest] = useState(0);
  // Closing a journey returns home; selecting Position is a separate action.
  // Keep the selected journey in memory so Resume restores the same screen.
  const closeLevelJourney = () => {
    if (onGoHome) onGoHome();
    else window.location.assign("/");
  };
  const [levelConfigOpen, setLevelConfigOpen] = useState(false);
  const [restoredLevelConfigOpen, setRestoredLevelConfigOpen] = useState(false);
  /** État d'enregistrement du montage, affiché par la barre de l'atelier. */
  const [workshopSaveState, setWorkshopSaveState] = useState<"saved" | "saving" | "draft">("saved");
  /** Catalogue filtrable ouvert DIRECTEMENT depuis le sous-menu : il ne dépend
   * pas de l'atelier 3D et sa fermeture ne touche à rien du travail en cours. */
  const [catalogOpen, setCatalogOpen] = useState(false);
  /** Démarrage RÉEL du projet : c'est ici, et pas au montage caché de
   * l'espace, que la langue d'origine du projet est fixée. Changer ensuite la
   * langue de l'interface ne réécrit pas rétrospectivement celle du projet. */
  const wasVisibleRef = useRef(false);
  useEffect(() => {
    const becameVisible = visible && !wasVisibleRef.current;
    wasVisibleRef.current = visible;
    if (!visible) return;
    if (localeCapturedRef.current) {
      // Projet déjà démarré ou repris : le revoir depuis l'accueil rétablit SA
      // langue d'origine, même si la langue du site a changé entre-temps.
      if (becameVisible && dossierLocaleRef.current !== getLocale())
        setLocale(dossierLocaleRef.current);
      return;
    }
    localeCapturedRef.current = true;
    const startLocale = getLocale();
    setDossier((d) => {
      if (d.sourceLocale === startLocale) return d;
      // Le titre par défaut, écrit au montage caché, suit la langue de départ ;
      // un titre déjà saisi par l'utilisateur n'est jamais réécrit.
      const untouched = d.title === t("Nouveau projet", d.sourceLocale);
      return {
        ...d,
        sourceLocale: startLocale,
        title: untouched ? t("Nouveau projet", startLocale) : d.title,
      };
    });
  }, [visible]);

  /** Panneau contextuel : le projet reste visible derrière, rien n'est démonté. */
  const [panel, setPanel] = useState<
    null | "atelier" | "candidats" | "cablage" | "documents" | "espace"
  >(null);
  const openSensorChoice = useCallback(() => {
    setPanel(null);
    setCatalogOpen(false);
    setShowWorkshop(false);
    setLevelChoiceRequest(n => n + 1);
    setLevelPreviewOpen(true);
  }, []);
  useEffect(() => {
    if (detectionChoiceRequest > 0) openSensorChoice();
  }, [detectionChoiceRequest, openSensorChoice]);
  /** Une fois l'atelier ouvert, il reste monté (masqué) : un réglage 3D non
   * enregistré n'est jamais perdu en fermant le panneau. */
  const [workshopMounted, setWorkshopMounted] = useState(false);
  const [openDoc, setOpenDoc] = useState<ViewerDocument | null>(null);
  /** Critères de suggestion volontairement désactivés par l'utilisateur.
   * C'est un état d'EXPLORATION local : il n'écrase aucune réponse du dossier. */
  const [filtersOff, setFiltersOff] = useState<SuggestionFilterId[]>([]);
  /** Critères choisis à la main pour explorer d'AUTRES capteurs. Cet état est
   * distinct des réponses : il ne modifie ni les exigences ni le montage du
   * dossier, et chaque choix REMPLACE le critère de même nature (jamais
   * d'intersection impossible « vissé ET CMS »). */
  const [explore, setExplore] = useState<ExplorationChoice>({});

  const [selectionAnnounce, setSelectionAnnounce] = useState("");
  /** Fiche détaillée d'un capteur (cotes, sources, téléchargement STEP). */
  const [detailSensorId, setDetailSensorId] = useState<string | null>(null);
  const [workshopExploring, setWorkshopExploring] = useState(false);
  const [workshop, setWorkshop] = useState<WorkshopConfig | null>(null);
  /** Remonté à chaque chargement d'un AUTRE contenu (import, dossier serveur,
   * variante) : l'atelier est alors réellement remplacé, sans modèle fantôme. */
  const [workshopEpoch, setWorkshopEpoch] = useState(0);
  const workshopDraftRef = useRef<WorkshopConfig | null>(null);
  /** Un réglage 3D non enregistré est un vrai travail : il compte comme
   * modification, et il est signalé avant tout export ou remplacement. */
  const [workshopDraftPending, setWorkshopDraftPending] = useState(false);
  const draftPendingRef = useRef(false);
  const onWorkshopDraft = useCallback((c: WorkshopConfig) => {
    workshopDraftRef.current = c;
    if (draftPendingRef.current) return; // pas de boucle de rendu
    draftPendingRef.current = true;
    setWorkshopDraftPending(true);
  }, []);

  const [ndaDialogOpen, setNdaDialogOpen] = useState(false);
  const [bookingCityId, setBookingCityId] = useState<string | null>(null);
  const [bookingIndustry, setBookingIndustry] = useState<string | null>(null);
  const [bookingCountry, setBookingCountry] = useState<string | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [submissionProblems, setSubmissionProblems] = useState<string[] | null>(null);
  const [cablePanelOpen, setCablePanelOpen] = useState(false);
  const [volumeError, setVolumeError] = useState<string | null>(null);
  /** Le modèle 3D reste en mémoire tant que ce partage n'est pas explicitement demandé. */
  const [shareModel, setShareModel] = useState(false);
  /** Pointage du câble dans la 3D : trajet visé et rôle du prochain point. */
  const [routingTarget, setRoutingTarget] = useState<RoutingTarget>({ kind: "base" });
  const [routingSlot, setRoutingSlot] = useState<RoutingSlot>("sensor");
  const [tab, setTab] = useState(reviewOnly ? "revue" : "besoin");
  const pairsEntry = useRef<HTMLDivElement>(null);
  const pairsNavigation = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (tab !== "montage" || !visible) return;
    // A tab change must not retain the last question's scroll/anchor position.
    const frame = requestAnimationFrame(() => {
      const entry = pairsEntry.current;
      if (entry) {
        // The project header and step labels wrap on phones and in longer
        // translations. Keep the introduction below their actual height.
        const header = projectHeaderRef.current?.getBoundingClientRect().height ?? 0;
        const navigation = pairsNavigation.current?.getBoundingClientRect().height ?? 0;
        entry.style.scrollMarginTop = `${header + navigation + 16}px`;
      }
      entry?.scrollIntoView({ block: "start", behavior: "instant" });
      entry?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [tab, visible]);
  /** Divulgation progressive : les onglets détaillés restent accessibles à la demande. */
  const [showAdvanced, setShowAdvanced] = useState(false);
  /** Mode guidé : une seule question à la fois, sans rien retirer du dossier. */
  const [focusIdx, setFocusIdx] = useState(0);
  useEffect(() => {
    if (!visible) return;
    if (tab === "besoin") trackUsage("question_viewed", { step: focusIdx + 1 });
    if (tab === "revue") trackUsage("contact_viewed");
  }, [visible, tab, focusIdx, dossier.id, usageConsent]);
  /** Ce à quoi un accord d'envoi se rattache à cet instant : dossier serveur visé,
   * révision suivante, empreinte du contenu relu et empreintes des fichiers déjà déposés.
   * Dès qu'un de ces éléments change, l'accord précédent tombe.
   */
  const [binding, setBinding] = useState<ConsentBinding | null>(null);
  const [consentNotice, setConsentNotice] = useState<string | null>(null);
  /** Fichier RÉELLEMENT déposé et vérifié par le serveur, pour ce dossier et
   * cette version précise. Il est réutilisé tel quel si l'envoi doit être
   * retenté : jamais de second dépôt du même fichier.
   */
  const [preparedUpload, setPreparedUpload] = useState<{
    dossierId: string;
    revision: number;
    assetKey: string;
    file: UploadedFile;
  } | null>(null);
  const [pendingSaved, setPendingSaved] = useState<{ id: string; email: string } | null>(null);
  const questionnaireReady = focusIdx >= GUIDED_QUESTIONS.length - 1 || GUIDED_QUESTIONS.every(q =>
    dossier.requirements.some(r => r.key === q.key && r.value.trim()) || (dossier.delegatedDecisions ?? []).includes(delegatedQuestion(q.key)));
  const identityReady = dossier.levelStudy ? Boolean(dossier.levelStudy.context.purpose.trim()) : questionnaireReady;
  useProjectIdentity(dossier, setDossier, visible && identityReady && tab !== "besoin" && !pendingSaved && !nda.required);
  const pendingIdentityRef = useRef<{ localId: string; email: string; assetKey: string | null; identity: PendingIdentity } | null>(null);
  const pendingIdentity = () => {
    const email = dossier.business.contactEmail?.trim().toLowerCase() ?? "";
    const previous = pendingIdentityRef.current;
    const assetKey = dossier.workshopAsset?.assetKey ?? null;
    if (previous?.localId === dossier.id && previous.email === email && previous.assetKey === assetKey) return previous.identity;
    const identity = newPendingIdentity();
    pendingIdentityRef.current = { localId: dossier.id, email, assetKey, identity };
    return identity;
  };
  /** Version d'origine d'un contenu repris, conservée à part : elle sert à
   * l'affichage, jamais de numéro de version attendu par le serveur. */
  const [reopenedFrom, setReopenedFrom] = useState<{
    dossierId: string;
    revision: number;
  } | null>(null);
  /** Verrou d'action : empêche un double clic de créer deux versions. */
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [busyOperation, setBusyOperation] = useState<ReviewOperation>(null);
  // Verrou dédié au choix NDA : une seule bascule à la fois, relectures inhibées.
  const ndaToggleRef = useRef(false);
  const ndaSectionRef = useRef<HTMLButtonElement | null>(null);
  const [reviewSections, setReviewSections] = useState<string[]>(["resume", "projet", "envoi"]);

  /** Remplissage local du NDA : aperçu puis téléchargement, sans aucune transmission. */
  const prepareNdaDocument = useCallback(
    async (action: "preview" | "download") => {
      setNdaError(null);
      const missing = missingNdaFields(nda.fields);
      if (missing.length) {
        setNdaError(
          JSON.stringify({ kind: "nda-missing", fields: missing }),
        );
        return;
      }
      try {
        const filled = await fillNdaTemplate(await loadNdaTemplate(), nda.fields);
        setNdaPreview(filled);
        const result = prepareNda(nda);
        if (result.ok) setNda((n) => ({ ...n, status: "prepared" }));
        if (action === "download") {
          const blob = new Blob([filled.bytes as unknown as BlobPart], {
            type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = filled.fileName;
          a.click();
          URL.revokeObjectURL(url);
        }
      } catch (error) {
        setNdaPreview(null);
        setNdaError(uiError(error, "Génération impossible."));
      }
    },
    [nda],
  );

  /** Statut NDA appliqué à l'état local : le serveur fait autorité, pas cet écran. */
  const applyNdaStatus = useCallback((status: NdaStatusView) => {
    setNdaServer(status);
    setServerDossierId(status.dossier_id);
    setNda((n) => ({
      ...n,
      required: status.nda_required,
      status: status.nda_status,
      proof: status.proof
        ? {
            documentSha256: status.proof.document_sha256,
            verifiedAt: status.proof.verified_at,
            verifiedBy: status.proof.proof_reference,
          }
        : null,
    }));
  }, []);

  /** Crée UNIQUEMENT la fiche NDA côté Standex : aucune donnée de conception. */
  const prepareServerNda = useCallback(async () => {
    setNdaError(null);
    const gen = contextGenRef.current;
    try {
      const status = await prepareNdaOnServer(serverDossierId);
      // Réponse née d'un autre dossier : elle ne doit pas s'appliquer ici.
      if (contextGenRef.current !== gen) return;
      applyNdaStatus(status);
      setNdaDialogOpen(false);
      setSummaryMessage(t("Votre fiche NDA est prête. Ouvrez les informations NDA pour déposer votre document signé et suivre sa vérification."));
    } catch (error) {
      if (contextGenRef.current !== gen) return;
      setNdaError(
        uiError(error, "La préparation du NDA n'a pas abouti."),
      );
    }
  }, [applyNdaStatus, serverDossierId]);

  /** Contrôleur d'écriture/lecture du choix NDA : verrou unique, époques,
   * réponses périmées ignorées. La logique est isolée dans `nda-sync`. */
  const ndaSync = useMemo(
    () =>
      createNdaSync<NdaStatusView>({
        setError: (m) => setNdaError(m),
        setBusy: (b) => {
          busyRef.current = b;
          setBusy(b);
          setBusyOperation(b ? "nda" : null);
          ndaToggleRef.current = b;
        },
        apply: (status) => applyNdaStatus(status),
      }),
    [applyNdaStatus],
  );
  // Démontage : plus rien de ce qui est en vol ne doit s'appliquer.
  useEffect(() => () => ndaSync.invalidate(), [ndaSync]);

  const refreshNdaStatus = useCallback(async () => {
    if (!serverDossierId) return;
    const gen = contextGenRef.current;
    await ndaSync.refresh(
      async () => {
        const status = await fetchNdaStatus(serverDossierId);
        // Réponse née d'un autre dossier : elle ne doit pas s'appliquer ici.
        if (contextGenRef.current !== gen) throw new StaleContextError();
        return status;
      },
      (error) =>
        error instanceof StaleContextError
          ? ""
          : uiError(error, "Statut NDA indisponible."),
    );
  }, [ndaSync, serverDossierId]);

  /** Le NDA est optionnel : cette case porte le choix explicite du client.
   * Pour un dossier enregistré, le serveur fait autorité — l'écran garde le
   * dernier état connu jusqu'au succès, sauf pour une ACTIVATION, appliquée
   * immédiatement puisqu'elle ne fait que bloquer davantage. Un seul
   * changement à la fois ; pendant ce temps, envoi, dépôt et préparation sont
   * inhibés par le même verrou. */
  const toggleNdaRequirement = useCallback(
    async (next: boolean) => {
      if (ndaSync.busy || busyRef.current) return;
      setNdaError(null);
      const plan = planNdaToggle(nda, next, {
        serverDossier: Boolean(serverDossierId),
        backendReady: Boolean(backend?.ready),
      });
      if (plan.kind === "blocked" || plan.kind === "offline") {
        setNdaError(t(plan.reason));
        return;
      }
      if (!next && ndaDisableNeedsConfirmation(nda) && !window.confirm(t(NDA_DISABLE_CONFIRMATION)))
        return;
      if (plan.kind === "local") {
        setNda(plan.next);
        if (!next) setNdaPreview(null);
        return;
      }
      const gen = contextGenRef.current;
      const ok = await ndaSync.save(
        async () => {
          const status = await setNdaRequirement(serverDossierId!, next);
          if (contextGenRef.current !== gen) throw new StaleContextError();
          return status;
        },
        {
          optimistic: () => {
            if (plan.optimistic) setNda(plan.optimistic);
          },
          onSaved: (status) => {
            if (!status.nda_required) setNdaPreview(null);
          },
          errText: (error) =>
            error instanceof StaleContextError
              ? ""
              : uiError(error, "Le choix n'a pas pu être enregistré côté Standex."),
        },
      );
      // Le serveur fait autorité : après un échec, on relit plutôt que de
      // garder un état inventé.
      if (!ok && contextGenRef.current === gen) void refreshNdaStatus();
    },
    [backend?.ready, nda, ndaSync, refreshNdaStatus, serverDossierId],
  );

  /** À la reprise, le statut local est volontairement remis à zéro puis relu au
   * serveur. Une panne reste visible et ne fabrique jamais de preuve locale. */
  useEffect(() => {
    if (backend?.ready && serverDossierId) void refreshNdaStatus();
  }, [backend?.ready, serverDossierId, refreshNdaStatus]);

  // Tant que cet espace est monté, la télémétrie est réduite à un code anonyme.
  useEffect(() => openPrivateErrorScope(), []);

  // Un SEUL espace : « Mon espace » de l'accueil ouvre ce panneau-ci, avec les
  // mêmes états, la même session et la même liste de projets.
  useEffect(() => {
    if (accountRequest > 0) setPanel("espace");
  }, [accountRequest]);

  useEffect(() => {
    checkLeadBackend()
      .then(setBackend)
      .catch(() => setBackend(null));
  }, []);

  // Le statut de liaison doit suivre la connexion : sans cela, un client qui vient
  // de se connecter continue de voir « connectez-vous ».
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange(() => {
      checkLeadBackend()
        .then(setBackend)
        .catch(() => setBackend(null));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Un accord d'envoi ne vaut que pour le contenu exact qui a été relu.
  useEffect(() => {
    if (!CUSTOMER_EMAIL_ACCESS || !backend?.authenticated) return;
    let active = true;
    const generation = contextGenRef.current;
    void customerRequest({ action: "list" }, true).then(({ profile }) => {
      if (!active || contextGenRef.current !== generation || !profile) return;
      setDossier(current => ({ ...current, business: {
        ...current.business,
        contactName: current.business.contactName || profile.contact_name,
        contactCompany: current.business.contactCompany || profile.company,
        contactPhone: current.business.contactPhone || profile.phone,
        siteCity: current.business.siteCity || profile.city,
        siteCountry: current.business.siteCountry || profile.country,
      } }));
    }).catch(() => {});
    return () => { active = false; };
  }, [backend?.authenticated, backend?.capabilities.userId, dossier.id]);

  // Un accord d'envoi ne vaut que pour le contenu exact qui a été relu.
  // La décision (liaison, accords consommés, message) vit dans
  // `applyBindingCycle` : elle est testée sur l'enchaînement réel envoi →
  // incrément de version → recalcul.
  useEffect(() => {
    let alive = true;
    applyBindingCycle({
      input: {
        dossier,
        nda,
        consents: [],
        reviewAcknowledged: false,
        additionalConstraints: extraConstraints,
        serverDossierId,
      },
      serverRevision,
      committedRevision: committedRevisionRef.current,
      privacy: privacyRef.current,
    })
      .then((cycle) => {
        if (!alive) return;
        const next = cycle.binding;
        setBinding((previous) => (previous && sameBinding(previous, next) ? previous : next));
        setPrivacy((p) => {
          const pruned = pruneStaleConsents(p, next);
          if (pruned !== p) {
            setConsentNotice(consentNoticeFor(cycle.afterCommit));
          }
          return pruned;
        });
        committedRevisionRef.current = null;
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [dossier, extraConstraints, serverDossierId, serverRevision, nda]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  /** Réponse de montage écrite par le client. Une fixation NOMMÉE là (« vissé »,
   * « screw or adhesive ») est une contrainte dure, même sans case cochée. */
  const mountingAnswer =
    dossier.requirements.find((r) => r.key === "mounting")?.value?.trim() || null;
  /** Un client décrit souvent tout son besoin dans une seule réponse. Une
   * fixation NOMMÉE reste une contrainte donnée par lui, quelle que soit la
   * question où il l'a écrite : on lit donc l'ensemble de ses réponses écrites.
   * Ce n'est toujours pas une déduction depuis un nom d'application. */
  const answersText = useMemo(
    () =>
      dossier.requirements
        .map((r) => r.value?.trim())
        .filter((v): v is string => !!v)
        .join(". ") || null,
    [dossier.requirements],
  );
  /** La réponse de montage prime ; si elle ne nomme aucune fixation, on lit
   * l'ensemble des réponses écrites, sans jamais rien deviner. */
  const mountingText =
    mountingAnswer && detectMountingIntent(mountingAnswer).explicit ? mountingAnswer : answersText;
  /* Les cartes lisent les données de détection EFFECTIVES : une ligne saisie et
     validée par l'administration Standex change donc les couples annoncés sans
     rechargement. */
  const dataRevision = useDetectionDataRevision();
  const candidates = useMemo(
    () =>
      evaluateCandidates({
        mounting: dossier.mounting,
        envelope: dossier.envelope,
        mountingText,
        requirements:dossier.requirements,
        freeConstraints: dossier.freeConstraints,
      }),
    [dossier.mounting, dossier.envelope, dossier.requirements, dossier.freeConstraints, mountingText, dataRevision],
  );
  /** Compatibilité pédagogique du BESOIN, indépendante du verdict géométrique :
   * une contradiction posée par la personne elle-même (puissance dans le
   * capteur, aucun aimant autorisé) bloque toute proposition de produit tant
   * qu'elle n'est pas levée. Recalculée à chaque édition de réponse. */
  const fit = useMemo(
    () =>
      assessApplicationFit(dossier.requirements, dossier.freeConstraints, {
        mountingChosen: dossier.mounting.kind !== "undecided",
        invalidDimensions: Object.values(dossier.envelope).some(v=>v !== null && (!Number.isFinite(v) || v <= 0)),
        envelopeSet: [dossier.envelope.lengthMm, dossier.envelope.widthMm, dossier.envelope.heightMm].some(
          (v) => v !== null,
        ),
      }),
    [dossier.requirements, dossier.freeConstraints, dossier.mounting.kind, dossier.envelope],
  );
  const fitBlocked = fit.blocking;
  /** A05 : place capteur écrite en texte libre, PROPOSÉE seulement. Rien n'est
   * appliqué sans clic, et rien n'est proposé dès qu'une cote structurée existe. */
  const envelopeHint = useMemo(
    () => (envelopeIsEmpty(dossier.envelope) ? detectEnvelopeFromText(dossier.requirements, dossier.freeConstraints) : null),
    [dossier.requirements, dossier.freeConstraints, dossier.envelope],
  );
  const [envelopeDeclined, setEnvelopeDeclined] = useState<string | null>(null);
  const envelopeHintView =
    envelopeHint && envelopeDeclined !== envelopeHint.quote ? (
      <section
        className={envelopeHint.kind === "found" ? "notice-warning space-y-3" : "notice-warning"}
        data-testid="envelope-hint"
        data-kind={envelopeHint.kind}
        aria-labelledby="envelope-hint-title"
      >
        {envelopeHint.kind === "found" ? (
          <>
            <h3 id="envelope-hint-title" className="t-title-s">{t(ENVELOPE_TEXT.title)}</h3>
            <p className="t-body">
              {msg(ENVELOPE_TEXT.found, [
                formatMm(envelopeHint.envelope.lengthMm),
                formatMm(envelopeHint.envelope.widthMm),
                formatMm(envelopeHint.envelope.heightMm),
              ])}
            </p>
            <p className="t-body-s">« {envelopeHint.quote} »</p>
            <p className="t-body-s" data-testid="envelope-hint-warning"><strong>{t(ENVELOPE_TEXT.notYet)}</strong></p>
            <div className="flex flex-wrap gap-3">
              <Button
                className="min-h-11 text-base"
                data-testid="envelope-apply"
                onClick={() => {
                  const env = envelopeHint.envelope;
                  setDossier((d) =>
                    envelopeIsEmpty(d.envelope) ? { ...d, envelope: { ...env }, updatedAt: new Date().toISOString() } : d,
                  );
                }}
              >
                {t(ENVELOPE_TEXT.apply)}
              </Button>
              <Button variant="ghost" className="min-h-11 text-base" data-testid="envelope-decline" onClick={() => setEnvelopeDeclined(envelopeHint.quote)}>
                {t(ENVELOPE_TEXT.decline)}
              </Button>
            </div>
          </>
        ) : (
          <p className="t-body-s" id="envelope-hint-title">{t(ENVELOPE_TEXT.ambiguous)}</p>
        )}
      </section>
    ) : null;
  /** Aucune réponse réelle : le bouton final ne mène pas à des capteurs au hasard. */
  const intakeEmpty = fit.issues.some((i) => i.id === "no_meaningful_requirement");
  /** Un point a réellement été levé dans cette session : seule condition pour
   * afficher la confirmation. Aucune confirmation gratuite au premier écran. */
  const fitEverBlockedRef = useRef(false);
  if (fitBlocked && !intakeEmpty) fitEverBlockedRef.current = true;
  /** Ouvre la question visée et y place le curseur, SANS rien réécrire. */
  const goToRequirementStep = useCallback((key: string) => {
    const index = GUIDED_QUESTIONS.findIndex((q) => q.key === key);
    if (index >= 0) setFocusIdx(index);
    setTab("besoin");
    requestAnimationFrame(() => {
      const field =
        document.getElementById(`guide-${key}`) ??
        document.getElementById(`req-${key}`) ??
        // Le contexte projet n'est pas une question numérotée : on ouvre le
        // champ « Ajouter une précision », guidé ou détaillé selon le mode.
        document.getElementById("free-constraints") ??
        document.getElementById("free-constraints-advanced");
      if (field) {
        const details = field.closest("details");
        if (details) details.open = true;
        field.scrollIntoView({ behavior: "smooth", block: "center" });
        (field as HTMLTextAreaElement).focus();
      }
    });
  }, []);
  // Catalogue: la connectique produit reste visible avant tout routage projet.
  const candidatesCabled = true;
  const estimate = useMemo(() => estimateCableLength(cabling), [cabling]);
  const lengthVerdict = useMemo(
    () =>
      compareStandardLengths(
        dossier.selectedSensorId ?? "",
        estimate.requiredMm,
        cabling.surplusHousingMm,
      ),
    [dossier.selectedSensorId, estimate.requiredMm, cabling.surplusHousingMm],
  );
  const ndaOk = ndaAllowsConfidentialTransfer(nda);
  const ndaGuidance = ndaTransferGuidance(nda);
  const focusNdaSection = useCallback(() => {
    setTab("revue");
    setNdaDialogOpen(true);
    setReviewSections((sections) => (sections.includes("nda") ? sections : [...sections, "nda"]));
    requestAnimationFrame(() => {
      ndaSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      ndaSectionRef.current?.focus();
    });
  }, []);

  // Le trajet visé retombe sur le trajet de référence si l'état déclaré a disparu.
  const activeTarget: RoutingTarget = useMemo(
    () =>
      routingTarget.kind === "state" &&
      !cabling.declaredMotionStates.some((s) => s.id === routingTarget.stateId)
        ? { kind: "base" }
        : routingTarget,
    [routingTarget, cabling.declaredMotionStates],
  );
  const activeTargetLabel =
    activeTarget.kind === "base"
      ? t("Trajet de référence")
      : `État : ${cabling.declaredMotionStates.find((s) => s.id === activeTarget.stateId)?.label ?? activeTarget.stateId}`;
  const activePoints = useMemo(() => routingPoints(cabling, activeTarget), [cabling, activeTarget]);
  const cableRouting = useMemo(
    () => ({
      slot: routingSlot,
      setSlot: setRoutingSlot,
      points: activePoints as [number, number, number][],
      targetLabel: activeTargetLabel,
      onPick: (point: [number, number, number], cycleT: number) =>
        setCabling((c) =>
          applyRoutingPick(c, activeTarget, routingSlot, point, {
            cycleT,
            label: `Pose relevée à ${(cycleT * 100).toFixed(0)} % du cycle`,
          }),
        ),
      onUndo: () => setCabling((c) => undoRoutingPick(c, activeTarget)),
      onReset: () => setCabling((c) => resetRouting(c, activeTarget)),
      lengthLabel:
        estimate.requiredMm === null
          ? t(
              "Longueur mesurée : inconnue tant que le trajet est incomplet (inconnu n'est pas zéro).",
            )
          : `Longueur mesurée du tracé : ${estimate.requiredMm.toFixed(0)} mm. Aucune validation d'ingénierie n'en découle.`,
    }),
    [routingSlot, activePoints, activeTargetLabel, activeTarget, estimate.requiredMm, setCabling],
  );

  /** Remplacer un travail en cours exige un choix explicite de l'utilisateur. */
  const confirmReplaceWork = useCallback(
    (action: string) =>
      typeof window === "undefined" ||
      window.confirm(
        msg("Le projet ouvert ici n'est enregistré nulle part. Exportez-le d'abord si vous voulez le garder. Remplacer le travail en cours pour {0} ?", [action]),
      ),
    [],
  );

  /** Empreinte du travail courant, hors horodatage : elle sert uniquement à
   * savoir s'il y a quelque chose à perdre avant un remplacement. */
  const fingerprint = (d: DesignDossier) => JSON.stringify({ ...d, updatedAt: "" });
  const dossierRef = useRef(dossier);
  dossierRef.current = dossier;
  const connectorDraftRef = useRef(connectorDraft);
  connectorDraftRef.current = connectorDraft;
  const extraConstraintsRef = useRef(extraConstraints);
  extraConstraintsRef.current = extraConstraints;
  const ndaDraftRef = useRef(nda);
  ndaDraftRef.current = nda;
  const importRequestRef = useRef(0);
  const baselineRef = useRef<string | null>(null);
  if (baselineRef.current === null) baselineRef.current = fingerprint(dossier);

  /** Y a-t-il un travail réellement modifié à protéger ? */
  const workDirty = useCallback(() => {
    if (draftPendingRef.current) return true;
    if (
      ndaDraftRef.current.required !== INITIAL_NDA.required ||
      JSON.stringify(ndaDraftRef.current.fields) !== JSON.stringify(INITIAL_NDA.fields)
    )
      return true;
    if (extraConstraintsRef.current.trim() !== "") return true;
    if (JSON.stringify(connectorDraftRef.current) !== JSON.stringify(EMPTY_CONNECTOR_DRAFT))
      return true;
    return fingerprint(dossierRef.current) !== baselineRef.current;
  }, []);

  /** Garde unique de TOUS les chemins destructifs : elle ne demande rien quand
   * il n'y a rien à perdre, et « Annuler » ne modifie aucun état. */
  const guardReplace = useCallback(
    (action: string) => !workDirty() || confirmReplaceWork(action),
    [confirmReplaceWork, workDirty],
  );

  const loadWorkshop = useCallback((c: WorkshopConfig | null) => {
    setWorkshop(c);
    setWorkshopEpoch((e) => e + 1);
    // Un contenu remplacé ne doit JAMAIS laisser derrière lui l'ancien
    // brouillon 3D : il serait repris à tort dans le nouveau dossier.
    workshopDraftRef.current = null;
    draftPendingRef.current = false;
    setWorkshopDraftPending(false);
  }, []);

  /** Adopte un nouveau contenu comme référence : plus rien n'est « modifié ».
   * Ouvrir ou reprendre un projet rétablit AUSSI la langue dans laquelle il a
   * démarré : les textes déjà saisis restent lisibles dans leur contexte. */
  const adoptBaseline = useCallback(
    (d: DesignDossier) => {
      // Changement de contexte (création, import, reprise, réouverture) :
      // toute demande de version anglaise en cours cesse d'être la nôtre.
      resetEnglishReport();
      baselineRef.current = fingerprint(d);
      localeCapturedRef.current = true;
      if (d.sourceLocale !== getLocale()) setLocale(d.sourceLocale);
    },
    [resetEnglishReport],
  );

  const exportDossier = useCallback(() => {
    const blob = new Blob(
      [
        JSON.stringify(
          // Seul le CHOIX « je veux un NDA » voyage. Aucune preuve, aucun statut
          // vérifié, aucun document signé ne sort dans un fichier.
          buildDossierExport(dossier, undefined, { ndaRequested: nda.required }),
          null,
          2,
        ),
      ],
      {
        type: "application/json",
      },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dossier-conception-r${dossier.revision}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [dossier, nda.required]);

  const importDossier = useCallback(
    async (file: File | undefined) => {
      if (!file || busyRef.current) return;
      // Garde unique : elle protège TOUS les imports, d'où qu'ils partent.
      if (!guardReplace(t("reprendre ce fichier"))) return;
      const request = ++importRequestRef.current;
      const context = contextGenRef.current;
      const beforeRead = fingerprint(dossierRef.current);
      setImportMessage(null);
      try {
        const source = await file.text();
        if (
          request !== importRequestRef.current ||
          context !== contextGenRef.current ||
          busyRef.current
        )
          return;
        if (beforeRead !== fingerprint(dossierRef.current)) {
          setImportMessage(
            t(
              "Votre projet a changé pendant la lecture : relancez l'import pour remplacer ce nouveau contenu.",
            ),
          );
          return;
        }
        const parsed = parseDossierExport(JSON.parse(source));
        if (!parsed.ok) {
          setImportMessage(parsed.reason);
          return;
        }
        // Un fichier importé n'est RATTACHÉ à aucun dossier Standex : tout le
        // contexte serveur, l'atelier, le NDA et les accords repartent de zéro.
        setDossier(parsed.dossier);
        adoptBaseline(parsed.dossier);
        loadWorkshop(parsed.dossier.workshop);
        setConnectorDraft(EMPTY_CONNECTOR_DRAFT);
        setConnectorError(null);
        resetServerContext(null, 0);
        // Le CHOIX de NDA du fichier est repris : c'est une demande, pas une
        // preuve. Le statut vérifié, lui, n'est jamais rétabli depuis un fichier.
        if (parsed.ndaRequested === true) setNda((n) => enableNda(n));
        setImportMessage(
          [
            ...parsed.notices,
            parsed.ndaRequested === true
              ? t(
                  "La demande d'accord de confidentialité du fichier est reprise : elle devra être vérifiée à nouveau côté Standex.",
                )
              : t("Aucun accord de confidentialité n'est demandé dans ce fichier."),
            t(
              "Contenu importé dans un projet local : aucun projet Standex n'y est rattaché, et l'accord de confidentialité comme l'accord d'envoi sont à refaire.",
            ),
          ].join(" "),
        );

        return true;
      } catch {
        if (request !== importRequestRef.current || context !== contextGenRef.current) return;
        setImportMessage(t("Ce fichier n'a pas pu être lu."));
      }
      return false;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [guardReplace, adoptBaseline, loadWorkshop],
  );

  /** Numéro du contexte en cours. Toute réponse asynchrone née d'un contexte
   * précédent est ignorée : sans cela, le résultat du dossier A pourrait
   * s'écrire dans le dossier B ouvert entre-temps.
   */
  const contextGenRef = useRef(0);
  /** Version que NOUS venons de faire confirmer. Le compteur serveur qui avance
   * de 1 après un envoi réussi est une progression normale, pas une édition. */
  const committedRevisionRef = useRef<number | null>(null);
  /** Numéro de la dernière lecture de document demandée : une lecture tardive
   * n'ouvre jamais un fichier dans un autre dossier. */
  const docGenRef = useRef(0);

  /** Remise à zéro ATOMIQUE du contexte serveur.
   * Tout ce qui dépend d'un dossier serveur précis tombe en même temps : accord
   * d'envoi, relecture, statut NDA, fichier déjà préparé, contraintes ajoutées
   * et partage du modèle. Sans cela, un accord donné pour le dossier A pourrait
   * servir au dossier B.
   */
  const resetServerContext = useCallback(
    (dossierId: string | null, revision: number) => {
      // An account/import action opens its own project, not the previously
      // suspended level journey over it.
      setLevelPreviewOpen(false);
      setLevelConfigOpen(false);
      pendingIdentityRef.current = null;
      setPendingSaved(null);
      contextGenRef.current += 1;
      // Changement de dossier : une lecture ou une bascule NDA en vol devient périmée.
      ndaSync.invalidate();
      setNdaError(null);
      importRequestRef.current += 1;
      docGenRef.current += 1;
      committedRevisionRef.current = null;
      setServerDossierId(dossierId);
      setServerRevision(revision);
      setNdaServer(null);
      setNda(INITIAL_NDA);
    setNdaDialogOpen(false);
    setBookingOpen(false);
    setSubmissionProblems(null);
    setBookingCountry(null);
    setBookingCityId(null);
    setBookingIndustry(null);
    setVolumeError(null);
      setPrivacy((p) => ({ ...p, consents: [] }));
      setPreparedUpload(null);
      setBinding(null);
      setConsentNotice(null);
      setExtraConstraints("");
      setShareModel(false);
      setReopenedFrom(null);
      // Changement de dossier : l'historique d'envoi appartient au dossier quitté.
      setLastSent(null);
      // Un document ouvert appartient au dossier d'où il vient : il ne doit pas
      // rester affiché dans un dossier différent.
      setOpenDoc(null);
      setNdaPreview(null);
      return contextGenRef.current;
    },
    [ndaSync],
  );

  /** Ouvre un fichier RÉELLEMENT transmis, pour une version précise, via
   * l'accès authentifié existant. Rien n'est inventé : sans chemin valable ou
   * sans droit de lecture, l'erreur est affichée telle quelle. */
  const openTransferredFile = useCallback(
    async (input: { path: string; name: string; dossierId: string; revision: number }) => {
      const path = input.path.trim();
      if (!path) {
        setSubmitMessage(t("Ce fichier n'a pas de chemin de stockage : il ne peut pas être relu."));
        return;
      }
      const gen = ++docGenRef.current;
      const ctx = contextGenRef.current;
      setPanel("documents");
      setOpenDoc(null);
      try {
        const bytes = await downloadDesignFile(path);
        if (gen !== docGenRef.current || ctx !== contextGenRef.current) return;
        setOpenDoc(
          documentFromBytes(input.name, bytes, `${input.dossierId}:r${input.revision}:${path}`),
        );
      } catch (error) {
        if (gen !== docGenRef.current || ctx !== contextGenRef.current) return;
        setSubmitMessage(
          uiError(error, "Ce fichier n'a pas pu être relu."),
        );
      }
    },
    [],
  );

  /** Cocher le partage prépare automatiquement le modèle 3D.
   * Le dépôt a lieu ICI, AVANT la relecture et l'accord, une seule fois. Le
   * dossier contient ensuite le fichier réellement déposé, donc l'accord porte
   * sur ce qui partira vraiment — c'est ce qui supprime la boucle « accord
   * périmé » constatée quand le dépôt avait lieu après la case à cocher.
   */
  const prepareShare = useCallback(async () => {
    if (busyRef.current) return;
    if (!dossier.workshopAsset) {
      setSubmitMessage(t("Aucun modèle 3D à partager dans cet onglet."));
      setSubmitMessageTone("danger");
      return;
    }
    if (!backend?.ready && !(CUSTOMER_EMAIL_ACCESS && !backend?.authenticated && !nda.required)) {
      setSubmitMessage(
        backend?.message ??
          t("La liaison avec l'équipe Standex n'est pas active : rien n'a été déposé."),
      );
      setSubmitMessageTone("danger");
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setBusyOperation("upload");
    setSubmitMessage(null);
    setSubmitMessageTone("info");
    // Contexte visé au moment du dépôt : si le dossier change entre-temps,
    // ce résultat ne doit surtout pas s'écrire dans le nouveau dossier.
    const gen = contextGenRef.current;
    const stale = () => contextGenRef.current !== gen;
    try {
      const assetKey = dossier.workshopAsset.assetKey;
      const bytes = await machineFileBytes(assetKey, "memory").catch(async () => {
        await restoreSharedMachineFile(assetKey, dossier.attachments, downloadDesignFile);
        return machineFileBytes(assetKey, "memory");
      });
      if (stale()) return;
      const transferName = machineTransferFileName(dossier.workshopAsset.fileName);
      let dossierId = serverDossierId;
      let uploaded: UploadedFile;
      if (CUSTOMER_EMAIL_ACCESS && !backend?.authenticated && !nda.required) {
        const identity = pendingIdentity();
        const response = await preparePendingFile(identity, dossier.business.contactEmail, bytes, transferName);
        if (!response.file) throw new Error("BAD_FILE");
        dossierId = identity.id;
        uploaded = { ...response.file, verified: true, verificationError: null };
      } else {
      if (!dossierId) {
        dossierId = await createServerDossier(
          nda.required ? t("Préparation d'un accord de confidentialité") : dossier.title,
          nda.required,
        );
        if (stale()) return;
        setServerDossierId(dossierId);
      }
      uploaded = await uploadDesignFile(
        dossierId,
        { name: transferName, data: new Uint8Array(bytes) },
        "design_model",
        {
          kind: "supabase_files",
          statement: t("Partage du modèle 3D avec l'équipe Standex en charge du projet."),
          accepted_at: new Date().toISOString(),
          content_ref: dossier.workshopAsset.fileName,
          revision: serverRevision + 1,
        },
      );
      }
      if (stale()) return;
      if (!uploaded.verified) {
        // Un fichier non relu par le serveur ne peut PAS être annoncé : il
        // resterait refusé à la soumission. On le dit franchement ici.
        setPreparedUpload(null);
        setSubmitMessage(
          msg("Le fichier a été déposé mais le serveur n'a pas pu en vérifier le contenu ({0}). Il n'est donc pas joint à votre envoi.", [
            uploaded.verificationError ? t(uploaded.verificationError) : t("raison inconnue"),
          ]),
        );
        setSubmitMessageTone("danger");
        return;
      }
      setPreparedUpload({
        dossierId: dossierId!,
        revision: serverRevision + 1,
        assetKey: dossier.workshopAsset.assetKey,
        file: uploaded,
      });
      setDossier((d) => ({
        ...d,
        attachments: [
          ...d.attachments.filter((a) => a.fileName !== uploaded.fileName && !(!backend?.authenticated && a.storagePath?.includes("/pending/"))),
          {
            id: uploaded.path,
            fileName: uploaded.fileName,
            bytes: uploaded.bytes,
            transferred: true,
            storagePath: uploaded.path,
            sha256: uploaded.sha256,
            mimeType: uploaded.mimeType,
          },
        ],
        updatedAt: new Date().toISOString(),
      }));
      setSubmitMessage(
        t(
          "Modèle 3D déposé et vérifié par le serveur. Relisez le résumé, confirmez votre accord, puis envoyez : le fichier ne sera pas déposé une seconde fois.",
        ),
      );
      setSubmitMessageTone("success");
    } catch (error) {
      if (stale()) return;
      setSubmitMessage(
        CUSTOMER_EMAIL_ACCESS && !backend?.authenticated ? t(customerAccessMessage(error)) : uiError(error, "Le fichier 3D n'a pas pu être partagé."),
      );
      setSubmitMessageTone("danger");
    } finally {
      busyRef.current = false;
      setBusy(false);
      setBusyOperation(null);
    }
  }, [
    backend,
    dossier.workshopAsset,
    dossier.attachments,
    dossier.id,
    dossier.business.contactEmail,
    dossier.title,
    nda.required,
    serverDossierId,
    serverRevision,
  ]);

  /** Version anglaise du rapport : produite côté serveur, jamais dans ce navigateur.
   * Un nouvel appel sur la même version ne crée ni doublon ni second envoi.
   */
  const runEnglishReport = useCallback(
    async (target: { dossierId: string; revisionId: string; contentHash: string }) => {
      if (!EXTERNAL_TRANSLATION_ENABLED || !supabase) return;
      // Verrou : un double clic, ou une relance pendant qu'une autre est en
      // cours, ne déclenche pas une seconde demande au traducteur.
      const run = englishLockRef.current.start();
      if (!run) return;
      setEnglishBusy(true);
      /** Une réponse n'écrit que si elle est TOUJOURS l'exécution courante. */
      const current = () => run.isCurrent();
      try {
        const { data } = await supabase.auth.getSession();
        const accessToken = data.session?.access_token;
        if (!accessToken) {
          if (current())
            setEnglishMessage(
              t("Session expirée : reconnectez-vous pour relancer la version anglaise."),
            );
          return;
        }
        if (!current()) return;
        setEnglishMessage(
          t("Version anglaise en cours de préparation pour cette version envoyée."),
        );
        const outcome = await requestEnglishReport({ data: { accessToken, ...target } });
        if (!current()) return;
        if (outcome.state === "ready") {
          setEnglishRetry(null);
          setEnglishMessage(null);
        } else {
          setEnglishMessage(englishReportMessage(outcome.code, t));
          if (outcome.state === "pending" && !outcome.retryable) setEnglishRetry(null);
        }
      } catch {
        if (current())
          setEnglishMessage(
            t(
              "La version anglaise n'a pas pu être produite. Votre projet d'origine est bien arrivé ; vous pouvez relancer.",
            ),
          );
      } finally {
        // Ne libère QUE son propre verrou : un abandon a déjà pu en ouvrir un autre.
        if (current()) {
          run.release();
          setEnglishBusy(false);
        }
      }
    },
    [],
  );

  /** Étape 2 : envoi. Aucun dépôt ici — ce qui est joint a déjà été déposé,
   * vérifié et relu. Le verrou empêche un double clic de créer deux versions.
   */
  const onSubmit = useCallback(async () => {
    if (busyRef.current) return;
    if (pendingSaved) {
      setSubmitMessage(t(customerAccessMessage(new Error("SEALED_SUBMISSION"))));
      setSubmitMessageTone("info");
      return;
    }
    trackUsage("submission_attempted");
    const pendingFirstSubmission = CUSTOMER_EMAIL_ACCESS && !serverDossierId &&
      (!backend?.authenticated || Boolean(preparedUpload?.file.path.includes("/pending/")));
    const preparationProblems: string[] = volumeError ? [volumeError] : [];
    // i18n-canonical: these keys are translated when the problems dialog renders.
    if (shareModel && dossier.workshopAsset && !preparedUpload) {
      preparationProblems.push(
        "Préparez d'abord le partage du modèle 3D : il doit être déposé et vérifié avant votre accord d'envoi.",
      );
    }
    if (
      preparedUpload &&
      (preparedUpload.dossierId !== (pendingFirstSubmission ? pendingIdentity().id : serverDossierId) ||
        preparedUpload.revision !== serverRevision + 1)
    ) {
      setPreparedUpload(null);
      preparationProblems.push(
        "Le projet ou la version visée a changé depuis le dépôt du fichier : préparez à nouveau le partage.",
      );
    }
    const input = {
      dossier,
      nda,
      consents: privacy.consents,
      reviewAcknowledged: false,
      additionalConstraints: extraConstraints,
      serverDossierId,
      serverRevision: serverRevision + 1,
    };
    // Contexte figé à l'entrée : une réponse tardive, arrivée après un
    // changement de dossier, n'écrit plus jamais un succès ici.
    const gen = contextGenRef.current;
    // Dossier serveur RÉELLEMENT visé par cet envoi : sur un premier envoi il
    // n'existe qu'à partir du rappel de création. Le garder à null puis le
    // comparer au nouvel identifiant ferait passer l'envoi pour périmé.
    let targetDossierId = serverDossierId;
    // Phase réellement atteinte : elle interdit d'annoncer « rien n'a été
    // envoyé » après une révision déjà confirmée par le serveur.
    let phase: SubmitPhase = "before_send";
    setBusy(true);
    const outcomeKind = await runGuardedSubmit({
      lock: busyRef,
      generation: () => contextGenRef.current,
      setOperation: setBusyOperation,
      validate: async () => {
        const check = await checkSubmission(input);
        const problems = [...new Set([...preparationProblems, ...(check.ok ? [] : check.problems)])];
        return problems.length ? { ok: false, problems } : { ok: true };
      },
      onInvalid: (problems) => {
        trackUsage("submission_blocked");
        setSubmitMessage(problems);
        setSubmitMessageTone("danger");
        setNdaDialogOpen(false);
        setSubmissionProblems(problems);
      },
      onError: () => {
        trackUsage("submission_failed");
        setSubmitMessage(t(submitFailureMessage(phase)));
        setSubmitMessageTone("danger");
      },
      submit: async () => {
        setSubmissionProblems(null);
        setSubmitMessage(null);
        phase = "awaiting_confirmation";
        if (pendingFirstSubmission) {
          try {
            const response = await savePendingProject(pendingIdentity(), await buildSnapshot(input));
            if (contextGenRef.current !== gen) return;
            void bindUsageSubmission(response.id!, pendingIdentity().receipt);
            setPendingSaved({ id: response.id!, email: input.dossier.business.contactEmail! });
            setSubmitMessage(t(response.emailRequested
              ? "Votre projet est enregistré en attente de vérification pendant 24 heures maximum. Ouvrez l'email reçu pour confirmer votre adresse et transmettre le projet à Standex."
              : "Votre projet est enregistré pendant 24 heures maximum, mais l'email n'a pas pu être envoyé. Réessayez l'envoi sans modifier le projet."));
            setSubmitMessageTone("info");
          } catch (error) {
            if (contextGenRef.current !== gen) return;
            trackUsage("submission_failed");
            setSubmitMessage(t(customerAccessMessage(error)));
            setSubmitMessageTone("danger");
          }
          return;
        }
        // Envoi réel dès que l'espace serveur est disponible et la session ouverte ;
        // sinon rien n'est transmis et rien n'est simulé.
        const outcome = await submit(
          input,
          createSupabaseSubmissionBackend({
            schemaReady: Boolean(backend?.schemaReady),
            capabilities: backend?.capabilities ?? {
              authenticated: false,
              userId: null,
              role: null,
              assignedDossiers: [],
            },
            dossierId: serverDossierId,
            expectedRevision: serverRevision,
            ndaRequired: nda.required,
            // Un rappel tardif ne doit plus écrire dans un autre dossier ouvert.
            onDossierCreated: (id: string) => {
              if (contextGenRef.current !== gen) return;
              targetDossierId = id;
              setServerDossierId(id);
            },
          }),
        );
        if (contextGenRef.current !== gen) return;
        if (outcome.status === "submitted") {
          if (targetDossierId) void bindUsageSubmission(targetDossierId);
          phase = "committed";
          committedRevisionRef.current = serverRevision + 1;
          // Liaison du contenu réellement confirmé, rattachée au dossier
          // serveur exact (créé par cet envoi le cas échéant).
          const bound = await submissionBinding({ ...input, serverDossierId: targetDossierId });
          if (contextGenRef.current !== gen) return;
          setServerRevision((r) => r + 1);
          setPreparedUpload(null);
          setConsentNotice(null);
          setBookingCountry(input.dossier.business.siteCountry ?? null);
          setBookingCityId(input.dossier.business.siteCityId ?? null);
          setBookingIndustry(input.dossier.business.industry ?? null);
          setBookingOpen(true);
          // Le succès n'est PAS un message libre : il décrit la révision
          // exactement confirmée par le serveur. Dès que le brouillon change,
          // l'écran repasse de lui-même en « Modifications non envoyées ».
          setLastSent({
            dossierId: targetDossierId,
            revisionId: outcome.submissionId,
            revisionNumber: serverRevision + 1,
            submittedAt: outcome.at,
            binding: bound,
          });
          setSubmitMessage(null);
          setSubmitMessageTone("info");
          // Traduction externe COUPÉE : aucun appel automatique, aucun texte
          // transmis à un service de traduction, et aucun message à ce sujet.
          // Réactivable par `EXTERNAL_TRANSLATION_ENABLED` sans autre changement.
          const target = {
            dossierId: targetDossierId ?? "",
            revisionId: outcome.submissionId,
            contentHash: bound.contentHash,
          };
          if (
            externalTranslationAllowed(hasBoundConsent(privacy, "ai_assistant", bound)) &&
            target.dossierId
          ) {
            setEnglishRetry(target);
            await runEnglishReport(target);
          } else {
            setEnglishRetry(null);
            setEnglishMessage(null);
          }
        } else {
          trackUsage("submission_failed");
          setSubmitMessage(outcome.reason);
          setSubmitMessageTone("danger");
        }
      },
    });
    void outcomeKind;
    setBusy(false);
  }, [
    dossier,
    pendingSaved,
    nda,
    privacy,
    extraConstraints,
    backend,
    serverDossierId,
    serverRevision,
    shareModel,
    preparedUpload,
    runEnglishReport,
    ndaOk,
    focusNdaSection,
    volumeError,
  ]);

  const volume = dossier.business.annualVolume;
  // La désignation standard/custom vient du retour R&D publié, jamais de cet écran.
  const sampleRoute = routeSamples({ volume, isCustom: false });

  const embedded = chrome === "embedded";
  const projectHeaderRef = usePublishedHeaderHeight<HTMLElement>();
  const stepIndex =
    panel === "atelier" ? 2 : tab === "besoin" ? 0 : tab === "revue" ? 4 : tab === "resultat" ? 3 : 1;
  const steps = [
    { id: "besoin", label: t("Mon besoin") },
    { id: "montage", label: t("Couples proposés") },
    { id: "atelier", label: t("Atelier 3D") },
    { id: "resultat", label: t("Résultat") },
    { id: "revue", label: t("Avec Standex") },
  ];

  const question = GUIDED_QUESTIONS[focusIdx] ?? GUIDED_QUESTIONS[0]!;
  const guidedReq = dossier.requirements.find((r) => r.key === question.key) ?? null;
  const lastQuestion = focusIdx >= GUIDED_QUESTIONS.length - 1;
  /* Focus automatique dans le champ à chaque question, sur desktop seulement
   * (pointeur fin, ≥ 768 px) : sur mobile, ouvrir le clavier serait intrusif. */
  useEffect(() => {
    if (!visible || levelPreviewOpen || panel || catalogOpen || showAdvanced || activeReview || restoredLevel) return;
    if (!window.matchMedia("(min-width: 768px) and (pointer: fine)").matches) return;
    const field = document.getElementById(`guide-${question.key}`);
    if (field instanceof HTMLTextAreaElement) field.focus({ preventScroll: true });
  }, [visible, levelPreviewOpen, panel, catalogOpen, showAdvanced, question.key, activeReview, restoredLevel]);

  const questionOutcome =
    focusIdx < 4
      ? null
      : focusIdx === 4
        ? t("Encore 2 questions avant de découvrir les capteurs proposés.")
        : t("Dernière question avant de découvrir les capteurs proposés.");

  /** Bascule une décision explicitement confiée à Standex. Ajout/retrait sans
   * doublon, et sans écrire aucune valeur technique dans le dossier. */
  const toggleDelegated = (key: string) =>
    setDossier((d) => {
      const rest = (d.delegatedDecisions ?? []).filter((k) => k !== key);
      return {
        ...d,
        delegatedDecisions: (d.delegatedDecisions ?? []).includes(key) ? rest : [...rest, key],
        updatedAt: new Date().toISOString(),
      };
    });

  /** Une question mise de côté par « Je ne sais pas encore » : décision traitée,
   * jamais une valeur connue. */
  const setQuestionAside = (key: string, aside: boolean) =>
    setDossier((d) => ({
      ...d,
      delegatedDecisions: aside
        ? [
            ...(d.delegatedDecisions ?? []).filter((k) => k !== delegatedQuestion(key)),
            delegatedQuestion(key),
          ]
        : (d.delegatedDecisions ?? []).filter((k) => k !== delegatedQuestion(key)),
      updatedAt: new Date().toISOString(),
    }));

  /* Choix structurés FACULTATIFS rattachés à deux questions guidées.
   * Les six questions restent du texte libre et RIEN n'en est déduit : ni
   * fixation, ni dimension, ni négation (« pas de vis » ne vaut pas « vissé »),
   * ni interprétation d'un nom d'application ou d'une autre langue. Seul un clic
   * ou une valeur saisie ci-dessous renseigne le dossier — et donc les filtres
   * de suggestion, qui restent modifiables ensuite. */
  const mountingChips: { kind: MountingChoice["kind"]; style?: ScrewStyle; label: string }[] = [
    { kind: "screw", style: "threaded_body", label: t("Corps fileté — se visse dans un trou taraudé") },
    { kind: "screw", style: "screw_fixed", label: t("Collerette ou boîtier fixé par vis") },
    { kind: "press_fit", label: t("Emboîtement dans un trou") },
    { kind: "pcb_through_hole", label: t("PCB — traversant") },
    { kind: "pcb_smd", label: t("PCB — report CMS") },
    { kind: "other", label: t("Autre montage") },
  ];

  const guidedStructured =
    question.key === "mounting" ? (
      <div className="questionnaire-mounting mt-5">
        <p className="t-label">{t("Facultatif : comment fixer le capteur ?")}</p>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={t("Facultatif : comment fixer le capteur ?")}>
          {mountingChips.map((c) => {
            const active =
              dossier.mounting.kind === c.kind &&
              (c.kind !== "screw" || (dossier.mounting.kind === "screw" && dossier.mounting.style === c.style));
            return (
              <Button
                variant="ghost"
                key={`${c.kind}-${c.style ?? ""}`}
                type="button"
                aria-pressed={active}
                className={`answer-filter whitespace-normal text-left ${active ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "bg-[var(--surface-sunken)] text-[var(--muted-foreground)]"}`}
                onClick={() => {
                  setDossier((d) => ({
                    ...d,
                    mounting: active
                      ? { kind: "undecided" }
                      : c.kind === "press_fit"
                        ? { kind: "press_fit", holeDiameterMm: 0 }
                        : c.kind === "other"
                          ? { kind: "other", description: "" }
                          : c.kind === "screw" && c.style
                            ? { kind: "screw", style: c.style }
                            : ({ kind: c.kind } as MountingChoice),
                    updatedAt: new Date().toISOString(),
                  }));
                  if (!active) setQuestionAside(question.key, false);
                }}
              >
                {active ? "✓ " : "+ "}
                {c.label}
              </Button>
            );
          })}
          <Button
            type="button"
            variant="ghost"
            aria-pressed={dossier.mounting.kind === "undecided"}
            aria-label={`${t("Montage")} : ${t("Je ne sais pas encore")}`}
            className={`answer-filter whitespace-normal text-left ${dossier.mounting.kind === "undecided" ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "bg-[var(--surface-sunken)] text-[var(--muted-foreground)]"}`}
            onClick={() => setDossier((d) => ({
              ...d,
              mounting: { kind: "undecided" },
              updatedAt: new Date().toISOString(),
            }))}
          >
            {t("Je ne sais pas encore")}
          </Button>
        </div>
        {dossier.mounting.kind === "press_fit" ? (
          <div className="mt-3 max-w-xs">
            <Label className="t-label" htmlFor="guided-hole">
              {t("Diamètre du trou (mm)")}
            </Label>
            <DecimalMmInput
              id="guided-hole"
              value={dossier.mounting.holeDiameterMm}
              onValue={(mm) =>
                setDossier((d) => ({
                  ...d,
                  mounting: { kind: "press_fit", holeDiameterMm: mm ?? 0 },
                  updatedAt: new Date().toISOString(),
                }))
              }
            />
            <p className="t-caption mt-1">
              {t("Laissez vide si vous ne le connaissez pas : inconnu ne vaut pas zéro.")}
            </p>
          </div>
        ) : null}
        {dossier.mounting.kind === "screw" && dossier.mounting.style === "threaded_body" ? (
          <div className="mt-3" data-testid="thread-size">
            <p className="t-label" id="thread-size-label">{t("Taille du filetage (diamètre nominal extérieur)")}</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="thread-size-label">
              {[5, 6, 8].map((m) => {
                const on = dossier.mounting.kind === "screw" && dossier.mounting.threadMm === m;
                return (
                  <Button
                    key={m}
                    type="button"
                    variant="ghost"
                    aria-pressed={on}
                    className={`answer-filter ${on ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "bg-[var(--surface-sunken)] text-[var(--muted-foreground)]"}`}
                    onClick={() =>
                      setDossier((d) => ({
                        ...d,
                        mounting: on ? { kind: "screw", style: "threaded_body" } : { kind: "screw", style: "threaded_body", threadMm: m },
                        updatedAt: new Date().toISOString(),
                      }))
                    }
                  >
                    {`M${m}`}
                  </Button>
                );
              })}
              <Button
                type="button"
                variant="ghost"
                aria-pressed={dossier.mounting.kind === "screw" && !dossier.mounting.threadMm}
                className={`answer-filter ${dossier.mounting.kind === "screw" && !dossier.mounting.threadMm ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "bg-[var(--surface-sunken)] text-[var(--muted-foreground)]"}`}
                onClick={() =>
                  setDossier((d) => ({ ...d, mounting: { kind: "screw", style: "threaded_body" }, updatedAt: new Date().toISOString() }))
                }
              >
                {t("Taille inconnue — à vérifier")}
              </Button>
            </div>
            <p className="t-caption mt-1">
              {t("M5, M6, M8 : diamètre nominal du filetage, pas le diamètre de perçage avant taraudage.")}
            </p>
          </div>
        ) : null}
        {dossier.mounting.kind === "other" ? (
          <div className="mt-3">
            <Label className="t-label" htmlFor="guided-other-mounting">{t("Décrivez le montage")}</Label>
            <Textarea
              id="guided-other-mounting"
              rows={2}
              className="mt-2"
              value={dossier.mounting.description}
              onChange={(e) => setDossier((d) => ({
                ...d,
                mounting: { kind: "other", description: e.target.value },
                updatedAt: new Date().toISOString(),
              }))}
            />
          </div>
        ) : null}
        {/* Dimensions demandées UNE SEULE FOIS, ici, en saisie structurée : le
            texte de cette question ne parle que de position et de fixation. */}
        {envelopeHintView ? <div className="mt-5">{envelopeHintView}</div> : null}
        <p className="t-label mt-5">{t("Facultatif : place disponible pour le capteur")}</p>
        <div className="guided-envelope-fields mt-3">
          {(
            [
              ["lengthMm", "Longueur"],
              ["widthMm", "Largeur"],
              ["heightMm", "Hauteur"],
            ] as const
          ).map(([k, label]) => (
            <div key={k} className="guided-envelope-field">
              <Label className="t-label" htmlFor={`guided-${k}`}>
                {t(label)}
              </Label>
              <div className="guided-envelope-input">
                <Input
                  id={`guided-${k}`}
                  className="answer-field t-metric text-right"
                  inputMode="decimal"
                  value={dossier.envelope[k] ?? ""}
                  aria-invalid={dossier.envelope[k] !== null && dossier.envelope[k]! <= 0 || undefined}
                  aria-describedby={dossier.envelope[k] !== null && dossier.envelope[k]! <= 0 ? `guided-${k}-error` : undefined}
                  onChange={(e) => {
                    const v = num(e.target.value);
                    setDossier((d) => ({
                      ...d,
                      envelope: { ...d.envelope, [k]: v },
                      updatedAt: new Date().toISOString(),
                    }));
                    if (v !== null) setQuestionAside(question.key, false);
                  }}
                />
                <span className="t-metric">mm</span>
              </div>
              {dossier.envelope[k] !== null && dossier.envelope[k]! <= 0 ? <p id={`guided-${k}-error`} role="alert" className="notice-warning t-body-s">{t("Saisissez une dimension strictement positive, ou laissez le champ vide si elle est inconnue.")}</p> : null}
            </div>
          ))}
        </div>
      </div>
    ) : null;

  const resetSearch = () => {
    if (busyRef.current || !guardReplace(t("réinitialiser la recherche"))) return;
    const fresh = createDossier(undefined, getLocale());
    setDossier(fresh); adoptBaseline(fresh); loadWorkshop(null); resetServerContext(null, 0);
    setConnectorDraft(EMPTY_CONNECTOR_DRAFT); setConnectorError(null);
    setFiltersOff([]); setExplore({}); setShowAllPairs(false); setFocusIdx(0);
    setPanel(null); setTab("besoin");
  };
  const startFreshProject = () => {
    if (busyRef.current || !guardReplace(t("démarrer un nouveau projet"))) return false;
    const fresh = createDossier(undefined, getLocale());
    setDossier(fresh); adoptBaseline(fresh); loadWorkshop(null); resetServerContext(null, 0);
    setConnectorDraft(EMPTY_CONNECTOR_DRAFT); setConnectorError(null);
    setFiltersOff([]); setExplore({}); setShowAllPairs(false); setFocusIdx(0);
    setPanel(null); setTab("besoin");
    return true;
  };
  const choosePosition = () => {
    // A reopened level dossier cannot be used as a position dossier.
    if (restoredLevel && !startFreshProject()) return;
    setLevelPreviewOpen(false);
    setTab("besoin");
    setFocusIdx(0);
  };
  const besoinSection = (
    <div className="space-y-5">
      <Button variant="ghost" onClick={resetSearch}>{t("Réinitialiser ma recherche")}</Button>
      {showAdvanced ? (
        <>
          <p className="text-base text-muted-foreground">{t(LOCAL_ASSISTANT_LABEL)}</p>
          {dossier.requirements.map((r) => (
            <div
              key={r.key}
              className={`panel-block-lg ${r.state === "confirmed" ? "requirement-confirmed" : ""}`}
            >
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <Label htmlFor={`req-${r.key}`} className="t-title-s">
                  {t(r.label)}
                </Label>
                <Badge
                  variant={
                    r.state === "confirmed"
                      ? "default"
                      : r.state === "hypothesis"
                        ? "secondary"
                        : "outline"
                  }
                >
                  {stateBadge(r.state)}
                </Badge>
                <span className="t-caption">
                  {t("source :")} {r.source}
                </span>
              </div>
              <Textarea
                id={`req-${r.key}`}
                rows={2}
                className="text-base"
                value={r.value}
                placeholder={t("Décrivez ce point avec vos mots ; laissez vide s'il est inconnu.")}
                onChange={(e) =>
                  setDossier((d) =>
                    proposeRequirement(d, r.key, { value: e.target.value, source: "user" }),
                  )
                }
              />
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  className="min-h-11 text-base"
                  disabled={!r.value.trim() || r.state === "confirmed"}
                  onClick={() => setDossier((d) => confirmRequirement(d, r.key))}
                >
                  {t("Confirmer cette exigence")}
                </Button>
                {r.note ? <span className="t-caption">{r.note}</span> : null}
              </div>
            </div>
          ))}
        </>
      ) : (
        <div key={question.key} className="step-enter mx-auto max-w-[68rem]">
          {questionOutcome ? (
            <p className="questionnaire-outcome t-body">{questionOutcome}</p>
          ) : null}
          <section className="questionnaire-card" aria-labelledby={`question-title-${question.key}`}>
            <div className="questionnaire-meta">
              <p className="questionnaire-count t-caption">
                {msg("Question {0} sur {1}", [focusIdx + 1, GUIDED_QUESTIONS.length])}
              </p>
              <p className="questionnaire-category t-label">{t(question.category)}</p>
            </div>
            <div className="questionnaire-progress" aria-hidden="true">
              <div
                style={{ width: `${guidedQuestionProgress(focusIdx + 1, GUIDED_QUESTIONS.length) * 100}%` }}
              />
            </div>
            <h2 id={`question-title-${question.key}`} className="t-title-l mt-5">
              {t(question.prompt)}
            </h2>

            <div className="questionnaire-grid mt-6">
              <div className="questionnaire-answer min-w-0">
                <Label htmlFor={`guide-${question.key}`} className="questionnaire-answer-label">
                  {t("Votre réponse")}
                </Label>
                <Textarea
                  id={`guide-${question.key}`}
                  rows={4}
                  className="answer-field mt-2 min-h-[8.5rem] w-full px-5 py-[1.125rem] text-lg leading-[1.6]"
                  value={guidedReq?.value ?? ""}
                  placeholder={t(question.placeholder)}
                  onChange={(e) => {
                    setDossier((d) =>
                      proposeRequirement(d, question.key, { value: e.target.value, source: "user" }),
                    );
                    if (e.target.value.trim()) setQuestionAside(question.key, false);
                  }}
                />

                <Button
                  variant="secondary"
                  className="mt-3 min-h-11 text-base"
                  onClick={() => {
                    // Ne rien effacer et ne rien fabriquer : la question est notée
                    // comme traitée « à définir avec Standex », sans valeur.
                    trackUsage("question_skipped", { step: focusIdx + 1 }, true);
                    setQuestionAside(question.key, true);
                    if (!lastQuestion) setFocusIdx((i) => i + 1);
                    else setTab("montage");
                  }}
                >
                  {t("Je ne sais pas encore")}
                </Button>

                {isDelegated(dossier, delegatedQuestion(question.key)) ? (
                  <p className="t-caption mt-3">
                    {t(
                      "Cette question est notée « à définir avec Standex ». C'est une décision prise, pas une valeur connue.",
                    )}
                  </p>
                ) : null}

                {guidedReq && guidedReq.state === "hypothesis" && guidedReq.value.trim() ? (
                  <div className="relative mt-4 overflow-hidden rounded-[var(--r-md)] bg-[var(--warning-soft)] p-4 pl-5 before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-[var(--warning)]">
                    <p className="t-body">
                      {t(
                        "Cette réponse vient d'une reprise ou d'une déduction. Confirmez-la si elle est juste.",
                      )}
                    </p>
                    <Button
                      variant="outline"
                      className="mt-3 min-h-11 text-base"
                      onClick={() => setDossier((d) => confirmRequirement(d, question.key))}
                    >
                      {t("Oui, c'est bien cela")}
                    </Button>
                  </div>
                ) : null}

                {question.key === "environment" ? <MagneticEnvironmentFields value={dossier.magneticEnvironment} onChange={magneticEnvironment => setDossier(d => ({ ...d, magneticEnvironment, updatedAt: new Date().toISOString() }))} /> : null}
                {guidedStructured ? (
                  guidedStructured
                ) : null}
              </div>

              <aside className="questionnaire-examples min-w-0">
                <NeedExamples questionKey={question.key} />
              </aside>
            </div>

            <details className="project-answer-details mt-5">
              <summary className="t-caption flex min-h-11 cursor-pointer list-none items-center gap-2 py-2">
                {t("Ajouter une précision")}
                <span className="project-answer-chevron" aria-hidden="true">↓</span>
              </summary>
              <div className="mt-2 ml-4 flex flex-wrap items-center gap-3">
                <Badge variant="outline">{stateBadge(guidedReq?.state ?? "unknown")}</Badge>
                <span className="text-base text-muted-foreground">
                  {t("intitulé technique :")} {guidedReq?.label} {t("· source :")} {guidedReq?.source}
                </span>
                <Button
                  variant="outline"
                  className="min-h-11 text-base"
                  disabled={!guidedReq?.value.trim() || guidedReq?.state === "confirmed"}
                  onClick={() => setDossier((d) => confirmRequirement(d, question.key))}
                >
                  {t("Confirmer cette réponse")}
                </Button>
              </div>
              <div className="mt-4 ml-4">
                <Label htmlFor="free-constraints" className="t-label">
                  {t("Autre chose à nous dire")}
                </Label>
                <Textarea
                  id="free-constraints"
                  rows={3}
                  className="mt-2 text-base"
                  value={dossier.freeConstraints}
                  onChange={(e) => setDossier((d) => ({ ...d, freeConstraints: e.target.value }))}
                />
              </div>
            </details>

            <div className="questionnaire-navigation mt-6 flex items-center justify-between gap-3">
              {focusIdx > 0 ? (
                <Button
                  variant="ghost"
                  className="min-h-12 text-base"
                  onClick={() => setFocusIdx((i) => Math.max(0, i - 1))}
                >
                  {t("Question précédente")}
                </Button>
              ) : (
                <span aria-hidden="true" />
              )}
              <div className="flex flex-col items-end gap-2">
                <Button
                  size="lg"
                  className="min-h-12 px-6 text-base"
                  disabled={lastQuestion && intakeEmpty}
                  aria-describedby={lastQuestion && intakeEmpty ? "intake-empty-note" : undefined}
                  onClick={() => {
                    trackUsage("question_answered", { step: focusIdx + 1 }, true);
                    if (!lastQuestion) setFocusIdx((i) => i + 1);
                    else if (!intakeEmpty) setTab("montage");
                  }}
                >
                  {lastQuestion ? t("Voir les capteurs proposés") : t("Continuer")}
                </Button>
                {lastQuestion && intakeEmpty ? (
                  <p id="intake-empty-note" className="t-caption" role="status">
                    {t("Répondez à au moins une question pour voir des capteurs proposés.")}
                  </p>
                ) : null}
              </div>
            </div>
          </section>
        </div>
      )}

      {showAdvanced ? (
        <div className="panel-block">
          <Label htmlFor="free-constraints-advanced" className="t-label">
            {t("Ajouter une précision")}
          </Label>
          <Textarea
            id="free-constraints-advanced"
            rows={3}
            className="mt-2 text-base"
            value={dossier.freeConstraints}
            onChange={(e) => setDossier((d) => ({ ...d, freeConstraints: e.target.value }))}
          />
        </div>
      ) : null}
    </div>
  );

  /** Champs mécaniques détaillés : identiques en mode guidé et détaillé,
   * simplement repliés tant que le client ne les demande pas. */
  const mechanicalFields = (
    <>
      <div className="panel-block">
        <Label className="t-label">{t("Choix mécanique explicite")}</Label>
        <Select
          value={dossier.mounting.kind}
          onValueChange={(kind) =>
            setDossier((d) => ({
              ...d,
              mounting:
                kind === "press_fit"
                  ? { kind: "press_fit", holeDiameterMm: 0 }
                  : kind === "other"
                    ? { kind: "other", description: "" }
                    : ({ kind } as MountingChoice),
            }))
          }
        >
          <SelectTrigger className="mt-2 w-full max-w-md">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="undecided">{t("Non décidé")}</SelectItem>
            <SelectItem value="pcb_smd">{t("PCB — report CMS")}</SelectItem>
            <SelectItem value="pcb_through_hole">{t("PCB — traversant")}</SelectItem>
            <SelectItem value="screw">{t("Fixation vissée")}</SelectItem>
            <SelectItem value="press_fit">{t("Emboîtement dans un trou")}</SelectItem>
            <SelectItem value="other">{t("Autre montage")}</SelectItem>
          </SelectContent>
        </Select>
        {dossier.mounting.kind === "press_fit" ? (
          <div className="mt-2 max-w-xs">
            <Label className="t-label" htmlFor="detailed-hole">{t("Diamètre du trou (mm)")}</Label>
            <DecimalMmInput
              id="detailed-hole"
              value={dossier.mounting.holeDiameterMm}
              onValue={(mm) =>
                setDossier((d) => ({
                  ...d,
                  mounting: { kind: "press_fit", holeDiameterMm: mm ?? 0 },
                }))
              }
            />
          </div>
        ) : null}
        {dossier.mounting.kind === "other" ? (
          <Textarea
            className="mt-2"
            rows={2}
            placeholder={t("Décrivez le montage")}
            value={dossier.mounting.description}
            onChange={(e) =>
              setDossier((d) => ({
                ...d,
                mounting: { kind: "other", description: e.target.value },
              }))
            }
          />
        ) : null}
      </div>

      <div className="panel-block">
        <Label className="t-label">{t("Encombrement disponible")}</Label>
        <div className="mt-2 flex flex-wrap gap-3">
          {(["lengthMm", "widthMm", "heightMm"] as const).map((k) => (
            <div key={k} className="w-32">
              <Label className="t-label">
                {{ lengthMm: "Longueur", widthMm: "Largeur", heightMm: "Hauteur" }[k]} (mm)
              </Label>
              <Input
                className="t-metric w-32 text-right"
                inputMode="decimal"
                value={dossier.envelope[k] ?? ""}
                onChange={(e) =>
                  setDossier((d) => ({
                    ...d,
                    envelope: { ...d.envelope, [k]: num(e.target.value) },
                  }))
                }
              />
            </div>
          ))}
        </div>
      </div>
    </>
  );

  /* ---------------------------------------------------------------- */
  /* Filtres déduits des réponses structurées                          */
  /* ---------------------------------------------------------------- */
  /** Ces filtres ne viennent QUE des réponses structurées (montage déclaré,
   * diamètre de trou, encombrement chiffré). Aucun nom d'application n'est
   * interprété. Les désactiver n'écrit rien dans le dossier : c'est une aide à
   * l'exploration, pas une exigence. */
  const filterInput = { mounting: dossier.mounting, envelope: dossier.envelope };
  /** Puce dans la langue affichée : gabarit traduit PUIS valeurs placées. */
  const fl = (f: Parameters<typeof filterLabel>[0]) => filterLabel(f, t, msg);
  const answerFilters = useMemo(
    () =>
      suggestionFilters({
        mounting: dossier.mounting,
        envelope: dossier.envelope,
        // La fixation NOMMÉE dans la réponse écrite compte même quand la case
        // de montage vaut « autre » ou « à décider ».
        mountingText,
      }),
    [dossier.mounting, dossier.envelope, mountingText],
  );
  /** Critères réellement affichés : les réponses, dont chaque critère peut être
   * REMPLACÉ par un critère d'exploration de même nature. */
  const shownFilters = useMemo(
    () => mergeFilters(answerFilters, explorationFilters(explore)),
    [answerFilters, explore],
  );
  const activeFilterIds = useMemo(
    () => shownFilters.map((f) => f.id).filter((id) => !filtersOff.includes(id)),
    [shownFilters, filtersOff],
  );
  /** Chaque candidat porte les filtres ACTIFS qui l'écartent. Lever un filtre
   * fait réellement réapparaître les capteurs concernés : la liste n'est pas
   * pré-réduite en amont. */
  const candidateRows = useMemo(
    () =>
      candidates
        .map((c) => ({
          candidate: c,
          blocked: blockedBy(sensorById(c.id), shownFilters, activeFilterIds, {
            mounting: dossier.mounting,
            envelope: dossier.envelope,
          }),
        }))
        .sort(
          (a, b) =>
            (a.candidate.status === "kept" ? 0 : a.candidate.status === "to_verify" ? 1 : 2) -
            (b.candidate.status === "kept" ? 0 : b.candidate.status === "to_verify" ? 1 : 2),
        ),
    [candidates, shownFilters, activeFilterIds, dossier.mounting, dossier.envelope],
  );

  /** Les critères actifs filtrent les suggestions. Les lever permet d'explorer
   * d'autres montages sans réécrire les exigences du dossier. */
  const plausibleCandidates = useMemo(
    () => candidateRows.filter((r) => r.blocked.length === 0 && !r.candidate.electricalIncompatible && r.candidate.id !== "GENERIC"),
    [candidateRows],
  );
  const otherCandidates = useMemo(
    () => candidateRows.filter((r) => r.blocked.length > 0 || r.candidate.status === "excluded"),
    [candidateRows],
  );

  /** Trois couples au maximum, dans l'ordre décidé par `pair-cards.ts` : les
   * couples documentés au registre d'abord, l'ordre du moteur ensuite. Un
   * capteur déjà choisi dans un dossier repris ouvre la liste. */
  /** Classement traçable (suggestion-ranking.ts) : gammes spécialisées
   * réservées à la liste complète sauf exigence écrite vérifiée. */
  const requestedForm = useMemo(
    () => requestedContactForm(dossier.requirements, dossier.freeConstraints),
    [dossier.requirements, dossier.freeConstraints],
  );
  const ranking = useMemo(
    () =>
      rankSuggestions(
        plausibleCandidates.map((r) => r.candidate),
        { fit, requirements: dossier.requirements, freeConstraints: dossier.freeConstraints },
        dossier.selectedSensorId ?? null,
      ),
    [plausibleCandidates, fit, dossier.requirements, dossier.freeConstraints, dossier.selectedSensorId],
  );
  const suggestedPairs = useMemo(
    () => pairCards(suggestedOrder(ranking), { limit: 3, keepOrder: true, groupFamilies:true }),
    [ranking],
  );
  /** MK02 retenu pour une cible en acier : son aimant est INTÉGRÉ. */
  const integratedBias = fit.validationPoints.includes(VALIDATION_POINT.internalBias);
  /** Liste complète repliée : les mêmes couples, en cartes compactes. */
  const allPairs = useMemo(
    () =>
      pairCards(
        candidateRows.map((r) => r.candidate.id).sort((a, b) =>
          Number(sensorForms(b).includes(requestedForm ?? "A")) - Number(sensorForms(a).includes(requestedForm ?? "A"))),
        { limit: candidateRows.length, groupFamilies:true, keepOrder:true, preferredSensorId: dossier.selectedSensorId ?? null },
      ),
    [candidateRows, dossier.selectedSensorId, requestedForm],
  );
  const customPair = pairCardFor(sensorById(CUSTOM_SENSOR_ID));
  useEffect(() => {
    if (visible && tab === "montage") trackUsage(!fitBlocked && suggestedPairs.length ? "suggestions_viewed" : "suggestions_empty");
  }, [visible, tab, fitBlocked, suggestedPairs.length, dossier.id, usageConsent]);
  const offerCustom = suggestedPairs.length === 0 || dossier.mounting.kind.startsWith("pcb_") || plausibleCandidates.some(r => isPcbSensor(r.candidate.id) && r.candidate.id !== CUSTOM_SENSOR_ID);
  /** Liste complète dépliée ou non : un état explicite, pour que le lien soit
   * un vrai lien et non l'ergonomie par défaut d'un dépliant. */
  const additionalPairs = allPairs.filter(c => {
    const family = sensorById(c.sensorId).productFamily;
    return !suggestedPairs.some(s => s.sensorId === c.sensorId || (family && sensorById(s.sensorId).productFamily === family));
  });
  const [showAllPairs, setShowAllPairs] = useState(false);

  /** Choisir un capteur = une présélection de GAMME, jamais une commande ni une
   * validation R&D. La délégation à Standex est levée par ce choix explicite. */
  const chooseSensor = (id: string, name: string, magnetId?: string, part?: Mk06Part) => {
    // Tant qu'un point de compatibilité reste ouvert, aucune sélection de
    // produit n'est enregistrée : on ouvre la réponse à revoir. Sans cela, un
    // capteur choisi resterait affiché comme retenu pour un besoin incohérent.
    if (fitGuard()) return;
    const base = workshopDraftRef.current ?? workshop ?? dossier.workshop ?? DEFAULT_WORKSHOP;
    const pair = magnetId ? pairDemonstration(base, id, magnetId) : applyPairSelection(base, id);
    // A confirmed request can initialize the workshop. An existing explicit choice wins.
    const aligned = requestedForm && !pair.contactForm && sensorForms(id).includes(requestedForm)
      ? { ...pair, ...contactSelectionPatch(pair, requestedForm) } : pair;
    // Un montage déjà enregistré peut porter un aimant choisi volontairement.
    // La présélection du capteur aligne le reste de l'atelier sans l'écraser.
    // MAIS un couple demandé explicitement (« Tester ce couple ») impose son
    // aimant : sinon l'atelier ouvrirait un autre duo que celui de la carte.
    const configured = magnetId
      ? { ...aligned, magnetModel: magnetId }
      : dossier.workshop ? { ...aligned, magnetModel: base.magnetModel } : aligned;
    applyWorkshopConfig(applyMk06Part(configured, part));
    setWorkshopEpoch((e) => e + 1);

    setDossier((d) => ({
      ...d,
      selectedSensorId: id,
      sensorSyncConfirmed: true,
      delegatedDecisions: (d.delegatedDecisions ?? []).filter((k) => k !== DELEGATED_SENSOR),
    }));
    setSelectionAnnounce(
      msg("{0} est choisi pour votre projet. Le résumé du projet est mis à jour.", [name]),
    );
  };
  const delegateSensor = () => {
    setDossier((d) => ({
      ...d,
      selectedSensorId: null,
      sensorSyncConfirmed: true,
      delegatedDecisions: [
        ...(d.delegatedDecisions ?? []).filter((k) => k !== DELEGATED_SENSOR),
        DELEGATED_SENSOR,
      ],
    }));
    setSelectionAnnounce(
      t("Le choix du capteur est confié à Standex. Ce n'est pas une validation technique."),
    );
  };

  /** Rangée de puces : les critères réellement actifs, rien d'autre. Aucun
   * encadré : c'est une ligne de lecture posée sous le sous-titre. */
  const filterChips = shownFilters.length ? (
    <div className="flex flex-wrap items-center gap-2">
      {shownFilters.map((f) => {
        const on = !filtersOff.includes(f.id);
        return (
          <button
            key={f.id}
            type="button"
            className="answer-filter"
            data-source={f.source}
            aria-pressed={on}
            onClick={() =>
              setFiltersOff((off) =>
                off.includes(f.id) ? off.filter((x) => x !== f.id) : [...off, f.id],
              )
            }
          >
            <span aria-hidden="true">{on ? "✓" : "+"}</span>
            <span>{fl(f)}</span>
            {f.source === "exploration" ? (
              <span className="t-caption">{t("· autre critère")}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  ) : null;

  /** Tout le réglage fin des critères, replié derrière un seul lien : les
   * réponses ne sont jamais modifiées ici, seule la liste affichée change. */
  const filterAdjust = (
    <details className="filter-adjust">
      <summary className="t-body min-h-11 cursor-pointer list-none py-2">
        {t("Ajuster les critères ⌄")}
      </summary>
      <div className="mt-2 space-y-3">
        {/* Résumé des critères RÉELLEMENT utilisés, avec la réponse d'origine
            telle qu'elle a été écrite. Le bouton ramène aux questions, où les
            réponses sont préremplies et modifiables : les réponses non touchées
            sont conservées, et la liste se recalcule à la validation. */}
        <div className="panel-block space-y-2" data-testid="criteria-summary">
          <p className="t-label">{t("Critères utilisés")}</p>
          <dl className="space-y-3">
            {REQUIREMENT_ORDER.map((key) => {
              const answer = dossier.requirements.find((r) => r.key === key);
              return <div key={key}><dt className="t-label">{t(REQUIREMENT_LABELS[key]!)}</dt><dd className="t-body whitespace-pre-wrap">{requirementAnswer(dossier, key, t) || t("Non défini pour le moment")}</dd></div>;
            })}
          </dl>
          <Button
            variant="outline"
            size="sm"
            className="min-h-11"
            data-testid="edit-answers"
            onClick={() => setTab("besoin")}
          >
            {t("Modifier mes réponses")}
          </Button>
        </div>
        <p className="t-caption">
          {shownFilters.length
            ? t(
                "Vous pouvez désactiver un critère pour voir les autres capteurs. Vos réponses ne sont pas modifiées.",
              )
            : t("Aucun critère actif : tous les capteurs de l'aperçu sont affichés.")}
        </p>
        {filtersOff.length || explore.mountingKind || explore.shape ? (
          <Button
            variant="outline"
            size="sm"
            className="min-h-11"
            onClick={() => {
              setFiltersOff([]);
              setExplore({});
            }}
          >
            {t("Rétablir mes réponses")}
          </Button>
        ) : null}

        {/* Exploration volontaire : d'AUTRES critères que ses réponses, sans
            jamais modifier les réponses ni le montage du dossier. Un choix
            remplace le critère de même nature : pas de « vissé ET CMS ». */}
        <p className="t-caption">
          {t(
            "Ces critères servent seulement à regarder d'autres capteurs. Ils remplacent le critère correspondant de vos réponses, ils ne s'y ajoutent pas, et vos réponses restent intactes.",
          )}
        </p>
        <div>
          <Label className="t-label">{t("Autre fixation")}</Label>
          <div className="mt-2 flex flex-wrap gap-2">
            {EXPLORABLE_MOUNTINGS.map((m) => {
              const on = explore.mountingKind === m.kind;
              return (
                <button
                  key={m.kind}
                  type="button"
                  className="answer-filter"
                  aria-pressed={on}
                  onClick={() =>
                    setExplore(({ mountingKind: _drop, ...rest }) =>
                      on ? rest : { ...rest, mountingKind: m.kind },
                    )
                  }
                >
                  <span aria-hidden="true">{on ? "✓" : "+"}</span>
                  <span>{t(m.label)}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <Label className="t-label">{t("Autre forme de boîtier")}</Label>
          <div className="mt-2 flex flex-wrap gap-2">
            {EXPLORABLE_SHAPES.map((s) => {
              const on = explore.shape === s.shape;
              return (
                <button
                  key={s.shape}
                  type="button"
                  className="answer-filter"
                  aria-pressed={on}
                  onClick={() =>
                    setExplore(({ shape: _drop, ...rest }) =>
                      on ? rest : { ...rest, shape: s.shape },
                    )
                  }
                >
                  <span aria-hidden="true">{on ? "✓" : "+"}</span>
                  <span>{t(s.label)}</span>
                </button>
              );
            })}
          </div>
        </div>
        {explore.mountingKind || explore.shape ? (
          <>
            <p className="notice notice-info">
              {t(
                "Vous regardez des capteurs qui peuvent diverger de vos réponses. Rien n'est enregistré : vos exigences et votre montage sont inchangés.",
              )}
            </p>
            <Button variant="outline" size="sm" className="min-h-11" onClick={() => setExplore({})}>
              {t("Revenir à mes réponses")}
            </Button>
          </>
        ) : null}

        {shownFilters.length ? (
          <ul className="mt-2 space-y-1">
            {shownFilters.map((f) => (
              <li key={f.id} className="t-caption">
                <strong>{fl(f)}</strong> — {t(f.technical)}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </details>
  );

  /** Version encadrée, conservée pour la liste complète des candidats des
   * réglages avancés : même contenu, même comportement. */
  const filterControls = (
    <div className="panel-block space-y-3">
      {shownFilters.length ? (
        <p className="t-body">
          {answerFilters.length
            ? t("D'après vos réponses, nous ne montrons d'abord que les capteurs compatibles.")
            : t("Autres critères en cours. Vos réponses ne sont pas modifiées.")}
        </p>
      ) : null}
      {filterChips}
      {filterAdjust}
    </div>
  );

  /** Un nouvel essai exige de revoir les points de compatibilité. La reprise
   * d'un montage existant reste possible sans changer les réponses ni
   * présenter son résultat comme vérifié. */
  const fitGuard = () => {
    if (!fitBlocked) return false;
    const key = fit.issues[0]?.steps[0]?.key;
    if (key) goToRequirementStep(key);
    return true;
  };
  const openWorkshopPanel = () => {
    // Reopening an existing mounting must remain possible even when the
    // questionnaire is incomplete. New pair trials still use fitGuard.
    if (!workshop && fitGuard()) return;
    trackUsage("workshop_opened");
    setCablePanelOpen(false);
    setWorkshopMounted(true);
    setShowWorkshop(true);
    setPanel("atelier");
  };
  const openCableWorkshopPanel = () => {
    if (fitGuard()) return;
    openWorkshopPanel();
    setCablePanelOpen(true);
    setWorkshopEpoch((e) => e + 1);
    setTab("montage");
  };
  /** Tester un couple = présélection de gamme + ouverture de l'atelier sur ce
   * couple. Ce n'est ni une commande ni une validation R&D. */
  const testPair = (card: PairCard) => {
    if (fitGuard()) return;
    trackUsage("pair_selected", {}, true);
    setCablePanelOpen(false);
    chooseSensor(card.sensorId, t(card.sensorName), card.magnetId);
    openWorkshopPanel();
  };
  /** Toutes les questions confiées à Standex : aucun critère ne vient des
   * réponses, on annonce donc les couples les plus courants. */
  const allQuestionsAside = GUIDED_QUESTIONS.every((q) =>
    isDelegated(dossier, delegatedQuestion(q.key)),
  );
  const pairsTitle = allQuestionsAside
    ? t("Couples les plus courants")
    : suggestedPairs.length >= 3
      ? t("Trois couples pour votre projet")
      : suggestedPairs.length === 2
        ? t("Deux couples pour votre projet")
        : suggestedPairs.length === 1
          ? t("Un couple pour votre projet")
          : t("Une solution sur mesure pour votre projet");
  const previewForm = (id: string) => {
    const current = dossier.workshop?.sensorId === id ? selectedContact(dossier.workshop) : null;
    const forms = sensorForms(id);
    return current ?? (requestedForm && forms.includes(requestedForm) ? requestedForm : forms[0] ?? "A");
  };
  const previewSensitivity = (id: string) =>
    dossier.workshop?.sensorId === id ? dossier.workshop.sensitivity : undefined;
  const pairCardView = (card: PairCard, index: number, compact = false) => {
    const chosen = dossier.selectedSensorId === card.sensorId;
    const candidate = candidateRows.find(r => r.candidate.id === card.sensorId)?.candidate;
    const incompatibleContact = requestedForm && !sensorForms(card.sensorId).includes(requestedForm);
    const form = previewForm(card.sensorId);
    // Exploration never erases the requirements supplied in the questionnaire.
    const originalBlocked = blockedBy(sensorById(card.sensorId), answerFilters, answerFilters.map(f => f.id), filterInput);
    const activeBlocked = candidateRows.find(r => r.candidate.id === card.sensorId)?.blocked ?? [];
    const compromises = [...new Set([
      ...answerFilters.filter(f => originalBlocked.includes(f.id)).map(fl),
      ...shownFilters.filter(f => activeBlocked.includes(f.id)).map(fl),
    ])];
    const thermal = card.sensorId === CUSTOM_SENSOR_ID ? null : thermalWarning(card.sensorId, fit.sensorSiteC, mk06Part(card.sensorId, form, previewSensitivity(card.sensorId)) ?? null);
    const gapWarning = card.sensorId === CUSTOM_SENSOR_ID || form !== "A" ? null : pairGapWarning(fit.gapsMm ?? [], card.guideToMm ?? card.maxPullInMm);
    const recommendable = form === "A" && !incompatibleContact && card.sensorId !== CUSTOM_SENSOR_ID && !fit.explorationOnly && !thermal && !gapWarning && !fit.validationPoints.length && !compromises.length && !candidate?.electricalIncompatible;
    return (
      <div
        key={card.sensorId}
        data-testid="pair-card"
        data-sensor-id={card.sensorId}
        className={`surface-interactive p-5 ${chosen ? "candidate-selected" : ""}`}
      >
        <PairThumbnail
          sensorId={card.sensorId}
          form={form}
          magnetId={card.magnetId}
          size={compact ? "compact" : "large"}
        />
        <div className="pair-card-status mt-3 flex flex-wrap items-center gap-2">
          <p className="t-label">
            {index === 0 && !compact ? t(recommendable ? "Recommandé" : "Piste à étudier avec Standex") : t(card.familyLabel)}
          </p>
          {chosen ? <Badge className="candidate-status-badge">{t("Choisi ✓")}</Badge> : null}
        </div>
        {/* Les deux références restent séparées et alignées avec leurs images. */}
        <div className="pair-card-identities" aria-label={t("Capteur et aimant")}>
          <div><span className="t-label">{t("Capteur")}</span><strong className="t-title-m" data-testid="pair-sensor-title">{sensorDisplayTitle(card.sensorId)}</strong>{sensorDisplayVariant(card.sensorId) ? <span className="t-caption" data-testid="pair-sensor-variant">{t(sensorDisplayVariant(card.sensorId)!)}</span> : null}</div>
          {integratedBias && card.sensorId === "MK02" ? <div data-testid="pair-integrated-bias"><span className="t-label">{t("Aimant")}</span><strong className="t-title-m">{t("Intégré au capteur")}</strong><span className="t-caption">{t("Cible en acier : aucun aimant externe à ajouter.")}</span></div> : <div><span className="t-label">{t("Aimant")}</span><strong className="t-title-m">{card.magnetId}</strong></div>}
        </div>
        {card.sensorId === CUSTOM_SENSOR_ID ? <p className="notice-info t-caption">{t("Conception sur mesure : forme, fixation et distances à définir avec Standex. Schéma illustratif, sans performance validée.")}</p> : null}
        {(() => {
          const reason = compact ? null : ranking.find((r) => r.id === card.sensorId)?.reason;
          return reason ? <p className="t-caption" data-testid="rank-reason">{t(reason)}</p> : null;
        })()}
        {card.sensorId !== CUSTOM_SENSOR_ID
          ? <PairFacts card={card} form={form ?? null} />
          : <ContactOptions sensorId={card.sensorId} />}
        {incompatibleContact && <p className="notice-warning t-caption">{t("La forme de contact demandée n’est pas proposée sur cette variante.")}</p>}
        {thermal || gapWarning || compromises.length > 0 || candidate?.retention === "adapter_required" || candidate?.electricalIncompatible ? (
          <div className="notice-warning space-y-2" data-testid="pair-vigilance">
            <p className="t-body flex items-center gap-2"><AlertTriangle className="size-4 shrink-0" aria-hidden="true" /><strong>{t("Points de vigilance")}</strong></p>
            {compromises.length > 0 ? <p className="t-caption">{t("Compromis nécessaire avec vos critères")} : {compromises.join(" · ")}</p> : null}
            {gapWarning ? <p className="t-caption" data-testid="pair-gap-warning">{msg(gapWarning.text, gapWarning.args)}</p> : null}
            {thermal ? <p className="t-caption" data-testid="thermal-warning" data-status={thermal.status}>{msg(THERMAL_SHORT[thermal.status], [thermal.asked])}</p> : null}
            {candidate?.retention === "adapter_required" ? <p className="t-caption">{t("Retenue mécanique à définir : douille ou adaptateur nécessaire.")}</p> : null}
            {candidate?.electricalIncompatible ? <p className="t-caption">{t("Cette taille du MK06 ne couvre pas les valeurs électriques indiquées avec un même contact documenté.")}</p> : null}
          </div>
        ) : null}
        <div className="mt-4">
          <Button
            variant={index === 0 && !compact ? "default" : "outline"}
            className="min-h-11 text-base"
            onClick={() => testPair(card)}
          >
            {t("Tester ce couple →")}
          </Button>
        </div>
        <button
          type="button"
          className="t-caption mt-2 min-h-11 underline"
          onClick={() => setDetailSensorId(card.sensorId)}
          data-testid="pair-details"
        >
          {t("Voir les détails")}
        </button>
      </div>
    );
  };

  const pairsSection = (
    <div ref={pairsEntry} className="space-y-4" data-testid="pairs-entry">
      <p className="sr-only" role="status" aria-live="polite">
        {selectionAnnounce}
      </p>
      {/* L'encart de compatibilité passe AVANT les produits. Tant qu'un point
          subsiste, aucune carte n'est proposée : ni les couples suggérés, ni la
          liste complète, ni la conception sur mesure, et aucun réglage de
          critères ne peut contourner ce point. */}
      <CompatibilityPanel
        assessment={fit}
        onGoToStep={goToRequirementStep}
        onContactStandex={() => setTab("revue")}
        showResolved={fitEverBlockedRef.current}
      />
      {fitBlocked ? null : envelopeHintView}
      {fitBlocked ? null : (
      <div className="panel-block-lg">
        <p className="t-label">{t("D'après vos réponses")}</p>
        <h2 className="t-display-m" tabIndex={-1}>{fit.explorationOnly ? t("Exploration du catalogue uniquement") : pairsTitle}</h2>
        {fit.explorationOnly ? (
          <p className="notice-info t-body mt-2" data-testid="exploration-only">
            {t("Aucune recommandation : vous n'avez pas encore décrit ce que le capteur doit détecter. Ces couples correspondent seulement à vos choix mécaniques. Décrivez votre besoin, ou confiez la demande à Standex pour une étude sur mesure.")}
          </p>
        ) : (
          activeFilterIds.length === 0 ? <p className="t-body mt-2">{t("Aucun critère actif : testez-les dans votre montage.")}</p> : null
        )}
        {/* Les critères ne sont écrits que dans les puces ; tout le réglage fin
            est replié derrière « Ajuster les critères ». */}
        {filterChips ? <div className="mt-3">{filterChips}</div> : null}
        <div className="mt-1">{filterAdjust}</div>
      </div>
      )}
      {fit.validationPoints.length > 0 ? (
        <div className="notice-info space-y-1" data-testid="validation-points">
          <p className="t-label">{t("Points à valider avec la R&D Standex")}</p>
          <ul className="t-body list-disc pl-5">
            {fit.validationPoints.map((v) => <li key={v}>{t(v)}</li>)}
          </ul>
        </div>
      ) : null}
      {fitBlocked ? null : (
      <div className="pair-grid">{suggestedPairs.map((c, i) => pairCardView(c, i))}{offerCustom ? pairCardView(customPair, suggestedPairs.length) : null}</div>
      )}
      <div className="space-y-3">
        {fitBlocked ? null : (
        <p>
          <button
            type="button"
            className="text-link t-body min-h-11"
            aria-expanded={showAllPairs}
            onClick={() => setShowAllPairs((v) => !v)}
          >
            {showAllPairs
              ? t("Masquer les autres couples")
              : msg("Voir tous les couples possibles ({0})", [additionalPairs.length])}
          </button>
        </p>
        )}
        {showAllPairs && !fitBlocked ? (
          <div className="space-y-6">{[...new Set(additionalPairs.map(c => pairCategory(sensorById(c.sensorId))))].map(category => <section key={category} className="space-y-3"><h3 className="t-title-m">{t(category)}</h3><div className="pair-grid">{additionalPairs.filter(c => pairCategory(sensorById(c.sensorId)) === category).map((c, i) => pairCardView(c, i, true))}</div></section>)}</div>
        ) : null}
        {/* Deux décisions confiées à Standex : des liens discrets sur une même
            ligne. Une décision prise, jamais une valeur technique connue. */}
        <p className="t-caption flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="text-link t-caption min-h-11"
            aria-pressed={isDelegated(dossier, DELEGATED_SENSOR)}
            onClick={delegateSensor}
          >
            {t("Laisser Standex choisir pour moi")}
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            className="text-link t-caption min-h-11"
            aria-pressed={isDelegated(dossier, DELEGATED_MOUNTING)}
            onClick={() => toggleDelegated(DELEGATED_MOUNTING)}
          >
            {isDelegated(dossier, DELEGATED_MOUNTING)
              ? t("Placement confié à Standex")
              : t("Choisir le placement avec Standex")}
          </button>
        </p>
        {isDelegated(dossier, DELEGATED_SENSOR) ? (
          <p className="notice notice-info">
            {t(
              "Le choix du capteur est noté « à définir avec Standex ». C'est une décision prise, pas une validation technique.",
            )}
          </p>
        ) : null}
        {isDelegated(dossier, DELEGATED_MOUNTING) ? (
          <p className="notice notice-info">
            {t(
              "Le placement est noté « à définir avec Standex ». C'est une décision prise, pas une valeur connue ni une validation technique.",
            )}
          </p>
        ) : null}
        <p>
          <button
            type="button"
            className="text-link t-body min-h-11"
            onClick={() => setTab("revue")}
          >
            {t("Passer directement à Avec Standex")}
          </button>
        </p>
      </div>
    </div>
  );

  const candidatsSection = (
    <div className="space-y-4">
      <p className="notice notice-info">
        {t(
          "Ces capteurs sont des exemples à essayer. Les ingénieurs Standex vérifieront leur adaptation à votre projet après l'envoi.",
        )}
      </p>
      {/* Annonce lue par les lecteurs d'écran à chaque décision. */}
      <p className="sr-only" role="status" aria-live="polite">
        {selectionAnnounce}
      </p>
      {filterControls}

      <div className="panel-block flex flex-wrap items-center gap-3">
        <span className="t-body">{t("Vous n'êtes pas obligé de choisir une référence.")}</span>
        <Button
          variant={isDelegated(dossier, DELEGATED_SENSOR) ? "default" : "outline"}
          className="min-h-11 text-base"
          aria-pressed={isDelegated(dossier, DELEGATED_SENSOR)}
          onClick={delegateSensor}
        >
          {t("Choisir avec Standex")}
        </Button>
      </div>
      <div className="space-y-3">
        {plausibleCandidates.map(({ candidate: c }) => {
          const model = sensorById(c.id);
          const chosen = dossier.selectedSensorId === c.id;
          return (
            <div
              key={c.id}
              data-testid="candidate-card"
              className={`surface-interactive p-5 ${chosen ? "candidate-selected" : ""} ${
                c.status === "excluded" && c.id !== CUSTOM_SENSOR_ID ? "candidate-excluded" : ""
              }`}
            >
              <div className="grid gap-4 sm:grid-cols-[17rem_1fr]">
                <div>
                  <CandidateThumbnail
                    sensorId={c.id}
                    cabled={candidatesCabled}
                    fitToView
                    size="large"
                    scaleBar
                  />
                  <p className="t-caption mt-1">
                    {model.sourceFile
                      ? t(
                          "Aperçu 3D d'après les cotes de la fiche technique — ce n'est pas un modèle CAO de fabrication.",
                        )
                      : t("Schéma pédagogique proportionnel — ni modèle CAO ni cote validée.")}
                  </p>
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Les références (MK03…) traversent t() inchangées ; seul un
                        libellé descriptif comme « Sur mesure » est traduit. */}
                    <span className="t-title-s">{t(sensorDisplayTitle(c.id, c.name))}</span>
                    <ContactOptions sensorId={c.id} />
                    {sensorDisplayVariant(c.id) ? <span className="t-caption">{t(sensorDisplayVariant(c.id)!)}</span> : null}

                    <Badge
                      className="candidate-status-badge"
                      variant={
                        c.status === "kept"
                          ? "default"
                          : c.status === "to_verify"
                            ? "warning"
                            : "secondary"
                      }
                    >
                      {c.status === "kept"
                        ? t("Retenu à ce stade")
                        : c.status === "to_verify"
                          ? t("À vérifier")
                          : t("Hors des contraintes que vous avez déclarées")}
                    </Badge>
                    <span className="t-metric rounded-[var(--r-pill)] bg-[var(--surface-sunken)] px-2.5 py-1 t-caption">
                      {c.size}
                    </span>
                  </div>
                  {c.reasons[0] ? <p className="t-body mt-3">{t(c.reasons[0])}</p> : null}
                  {c.reasons.length > 1 ? (
                    <details className="mt-3">
                      <summary className="t-caption min-h-11 cursor-pointer py-2">
                        {t("Voir les détails")}
                      </summary>
                      <ul className="space-y-1.5 pl-5">
                        {c.reasons.slice(1).map((r, i) => (
                          <li key={i} className="t-caption list-disc">
                            {t(r)}
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : null}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Button
                      className="min-h-11 text-base"
                      variant={chosen ? "default" : "secondary"}
                      aria-pressed={chosen}
                      onClick={() => chooseSensor(c.id, t(c.name))}
                    >
                      {chosen ? (
                        <>
                          <Check className="mr-1.5 size-4" aria-hidden="true" />
                          {t("Choisi ✓")}
                        </>
                      ) : c.id === CUSTOM_SENSOR_ID ? (
                        t("Partir sur du sur mesure")
                      ) : (
                        t("Choisir")
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      className="min-h-11"
                      onClick={() => setDetailSensorId(c.id)}
                    >
                      {t("Voir les détails")}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {otherCandidates.length ? (
        <details className="panel-block">
          <summary className="t-title-s flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2">
            {msg("Voir les autres capteurs ({0}) — écartés par un critère actif", [
              String(otherCandidates.length),
            ])}
            <span className="technical-details-chevron" aria-hidden="true">
              ⌄
            </span>
          </summary>
          <ul className="mt-3 space-y-2">
            {otherCandidates.map(({ candidate: c, blocked }) => (
              <li key={c.id} className="panel-block">
                <p className="t-title-s">{t(sensorDisplayTitle(c.id, c.name))}</p>
                <ContactOptions sensorId={c.id} />
                {sensorDisplayVariant(c.id) ? <p className="t-caption">{t(sensorDisplayVariant(c.id)!)}</p> : null}
                <p className="t-caption t-metric">{c.size}</p>
                <ul className="mt-2 space-y-1">
                  {blocked.map((id) => {
                    const f = answerFilters.find((x) => x.id === id);
                    return f ? (
                      <li key={id} className="t-caption">
                        {msg("Écarté par le critère « {0} ». {1}", [fl(f), t(f.technical)])}
                      </li>
                    ) : null;
                  })}
                  {c.reasons.map((r, i) => (
                    <li key={i} className="t-caption">
                      {t(r)}
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="min-h-11"
                    onClick={() => chooseSensor(c.id, t(c.name))}
                  >
                    {t("Choisir ce capteur pour mon projet")}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="min-h-11"
                    onClick={() => setDetailSensorId(c.id)}
                  >
                    {t("Voir les détails")}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      <p className="t-caption">{t(CANDIDATE_DISCLAIMER)}</p>
    </div>
  );

  /** Note de longueurs de la SEULE gamme choisie, jamais le catalogue entier. */
  const selectedRangeNote = dossier.selectedSensorId
    ? rangeCableLengthNote(dossier.selectedSensorId)
    : null;
  /** Le câble n'est PAS obligatoire à ce stade : tant que rien n'est demandé,
   * une longueur inconnue est un état normal, jamais une erreur. */
  const cableDefined =
    cabling.lengthChoice !== "undecided" ||
    activePoints.length > 0 ||
    cabling.declaredMotionStates.length > 0;
  /**
   * La section est ouverte si l'utilisateur l'a demandée OU si une référence est
   * déjà enregistrée (reprise d'un dossier). Aucune auto-sélection de connecteur.
   */
  /** Choix VOLONTAIRE de ne pas mettre de connecteur. Distinct du défaut d'un
   *  dossier neuf (fils nus sans décision) et distinct de « Je ne sais pas », qui
   *  confie le choix à Standex. Il persiste dans `delegatedDecisions`, donc dans
   *  l'enregistrement, l'export, la reprise et le résumé. */
  const noConnectorChosen =
    termination.kind === "bare_leads" &&
    isDelegated(dossier, CHOSEN_BARE_LEADS) &&
    !isDelegated(dossier, DELEGATED_CONNECTOR);
  const connectorPreference =
    !noConnectorChosen &&
    (connectorWanted ||
      (termination.kind !== "bare_leads" && !isDelegated(dossier, DELEGATED_CONNECTOR)));

  const cablageSection = (
    <div className="space-y-4">
      <div className="panel-block">
        <Label className="t-label">{t("Longueur du câble")}</Label>
        <p className="t-caption mt-1">
          {t(
            "Un choix non décidé reste inconnu : il ne vaut ni zéro, ni « sans câble ». Vous pouvez continuer sans le fixer.",
          )}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {/* i18n-canonical : libellés traduits par t() au rendu. */}
          {(
            [
              ["undecided", "À définir avec Standex"],
              ["standard_to_confirm", "Longueur catalogue, à confirmer"],
              ["custom_to_confirm", "Longueur sur mesure, à confirmer"],
            ] as const
          ).map(([value, label]) => (
            <Button
              key={value}
              variant={cabling.lengthChoice === value ? "default" : "outline"}
              className="min-h-11 text-base"
              aria-pressed={cabling.lengthChoice === value}
              onClick={() => {
                setCabling((c) => ({ ...c, lengthChoice: value }));
                const current = workshopDraftRef.current ?? workshop ?? dossier.workshop;
                if (current && value !== cabling.lengthChoice) {
                  const retained = value === "custom_to_confirm" || (value === "standard_to_confirm" && standardLengthsMm(current.sensorId).includes(current.cableLengthMm ?? -1));
                  applyWorkshopConfig({...current, cableLengthMm: retained ? current.cableLengthMm : null});
                }
                setDossier((d) => ({
                  ...d,
                  delegatedDecisions:
                    value === "undecided"
                      ? [
                          ...(d.delegatedDecisions ?? []).filter((k) => k !== DELEGATED_CABLE),
                          DELEGATED_CABLE,
                        ]
                      : (d.delegatedDecisions ?? []).filter((k) => k !== DELEGATED_CABLE),
                }));
              }}
            >
              {t(label)}
            </Button>
          ))}
        </div>
        <Button
          variant="outline"
          className="mt-3 min-h-11"
          onClick={openCableWorkshopPanel}
        >
          {t("Ouvrir l'étape câble de l'atelier 3D")}
        </Button>
      </div>

      {/* Récapitulatif automatique du VRAI montage : rien n'est ressaisi ici. */}
      <div className="panel-block">
        <Label className="t-label">{t("Ce que votre montage indique aujourd'hui")}</Label>
        <p className="t-body mt-2">
          {activePoints.length > 1
            ? msg("Longueur mesurée : {0}", [cableRouting.lengthLabel])
            : t("Longueur non mesurée : le trajet n'est pas encore tracé.")}
        </p>
        <p className="mt-1">
          {t("Longueur minimale demandée, marges comprises :")}{" "}
          <strong className="t-metric">
            {estimate.requiredMm === null
              ? cableDefined
                ? t("inconnue tant que le trajet n'est pas complet")
                : t("non demandée à ce stade")
              : `${estimate.requiredMm.toFixed(1)} mm`}
          </strong>
        </p>
        <p className="t-caption">
          {t(
            "Cette longueur n'est jamais une longueur approuvée : elle est vérifiée par les ingénieurs Standex.",
          )}
        </p>
        {cableDefined && estimate.warnings.length ? (
          <ul className="notice notice-warning mt-2 list-disc pl-8">
            {estimate.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        ) : null}
        {cableDefined ? <p className="mt-2">{lengthVerdict.message}</p> : null}
      </div>

      {/* Connecteur : divulgation progressive. Replier ne supprime RIEN. */}
      <div className="panel-block">
        <label className="t-body flex min-h-11 items-center gap-3">
          <Checkbox
            checked={connectorPreference}
            onCheckedChange={(v) => {
              if (v === true) {
                // Ouvre la sélection, sans choisir aucun connecteur.
                setConnectorWanted(true);
                setDossier((d) => ({
                  ...d,
                  delegatedDecisions: (d.delegatedDecisions ?? []).filter(
                    (k) => k !== DELEGATED_CONNECTOR,
                  ),
                }));
                return;
              }
              // Repli volontaire : la référence enregistrée reste dans le dossier,
              // seule la décision est confiée à Standex.
              setConnectorWanted(false);
              setDossier((d) => ({
                ...d,
                delegatedDecisions: [
                  ...(d.delegatedDecisions ?? []).filter((k) => k !== DELEGATED_CONNECTOR),
                  DELEGATED_CONNECTOR,
                ],
              }));
            }}
          />
          {t("J'ai une préférence de connecteur")}
        </label>
        {!connectorPreference ? (
          <p className="t-caption mt-2">
            {t("Sans préférence, le choix du connecteur est confié à Standex.")}
          </p>
        ) : (
          <div className="mt-3">
            <ConnectorChoices termination={termination} onSelect={(found) => {
              setConnectorError(null);
              setConnectorDraft((d) => draftFromHousing(found, d));
              setDossier((d) => ({ ...d, termination: terminationFromHousing(found),
                delegatedDecisions: (d.delegatedDecisions ?? []).filter(k => k !== DELEGATED_CONNECTOR),
              }));
              setSelectionAnnounce(msg("Connecteur {0} retenu comme préférence, à vérifier par les ingénieurs Standex.", [found.housingMpn]));
            }} />
            <details className="mt-3">
              <summary className="t-caption min-h-11 cursor-pointer list-none py-2">
                {t("Saisir une référence précise")}
              </summary>
              <div className="mt-2 grid gap-3 md:grid-cols-2">
                {CONNECTOR_FIELD_LABELS.map(([key, label]) => (
                  <div key={key}>
                      <Label className="t-label">{t(label)}</Label>
                    <Input
                      value={connectorDraft[key]}
                      onChange={(e) => setConnectorDraft((d) => ({ ...d, [key]: e.target.value }))}
                    />
                  </div>
                ))}
              </div>
              {connectorError ? (
                <p className="notice notice-danger mt-2"><LocalizedValidationMessage value={connectorError} /></p>
              ) : null}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="min-h-11"
                  onClick={() => {
                    setConnectorError(null);
                    setDossier((d) => ({ ...d, termination: DEFAULT_TERMINATION }));
                  }}
                >
                  {t("Fils nus")}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="min-h-11"
                  onClick={() => {
                    const result = terminationFromDraft(connectorDraft);
                    if (!result.ok) {
                      setConnectorError(
                        JSON.stringify({ kind: "connector-missing", fields: result.missing }),
                      );
                      return;
                    }
                    setConnectorError(null);
                    setDossier((d) => ({ ...d, termination: result.termination }));
                  }}
                >
                  {t("Enregistrer en « à vérifier par les ingénieurs Standex »")}
                </Button>
              </div>
              <p className="t-caption mt-1">
                {t(
                  "Aucune combinaison connecteur/capteur qualifiée n'est documentée dans ce projet : toute référence saisie, sa contrepartie et son brochage restent à vérifier par les ingénieurs Standex.",
                )}
              </p>
            </details>
          </div>
        )}
      </div>

      {/* Réglages avancés : coordonnées, réserves, tolérances, états. Repliés
          par défaut, JAMAIS effacés par le repli. */}
      <details className="panel-block" data-testid="routing-target-panel">
        <summary className="t-title-s flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2">
          {t("Réglages avancés du câble")}
          <span className="technical-details-chevron" aria-hidden="true">
            ⌄
          </span>
        </summary>
        <p className="t-caption mt-2">
          {t(
            "Ouvrez l'atelier 3D, activez « Pointer dans la 3D », puis cliquez la sortie de câble, les passages et le point de connexion sur les surfaces réellement affichées. Sans modèle 3D, la saisie numérique ci-dessous reste la voie exacte : une valeur inconnue reste inconnue, elle ne vaut pas zéro.",
          )}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={activeTarget.kind === "base" ? "default" : "outline"}
            onClick={() => setRoutingTarget({ kind: "base" })}
          >
            {t("Trajet de référence")}
          </Button>
          {cabling.declaredMotionStates.map((st) => (
            <Button
              key={st.id}
              size="sm"
              variant={
                activeTarget.kind === "state" && activeTarget.stateId === st.id
                  ? "default"
                  : "outline"
              }
              onClick={() => setRoutingTarget({ kind: "state", stateId: st.id })}
            >
              {st.label || st.id}
            </Button>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={openWorkshopPanel}
          >
            {t("Vérifier la détection dans mon montage")}
          </Button>
        </div>
        {activeTarget.kind === "state" ? (
          <p className="t-caption mt-2">
            {t(
              "Chaque état déclaré a son propre trajet complet et sa pose de relevé. Les états non relevés ne sont jamais présentés comme couverts.",
            )}
          </p>
        ) : null}

        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {pointFields(t("Point capteur"), cabling.sensorEndpoint, (p) =>
            setCabling((c) => ({ ...c, sensorEndpoint: p })),
          )}
          {pointFields(t("Point de connexion"), cabling.connectionEndpoint, (p) =>
            setCabling((c) => ({ ...c, connectionEndpoint: p })),
          )}
        </div>
        <div className="mt-3">
          <div className="flex items-center justify-between">
            <Label className="t-label">{t("Waypoints du trajet")}</Label>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setCabling((c) => ({ ...c, waypoints: [...c.waypoints, [0, 0, 0]] }))}
            >
              {t("Ajouter un point")}
            </Button>
          </div>
          <div className="mt-2 space-y-2">
            {cabling.waypoints.map((w, index) => (
              <div key={index} className="flex items-end gap-2">
                {pointFields(`Point ${index + 1}`, w, (p) =>
                  setCabling((c) => ({
                    ...c,
                    // Un point effacé rend le trajet incomplet : il n'est jamais remplacé par 0,0,0.
                    waypoints: p
                      ? c.waypoints.map((q, i) => (i === index ? p : q))
                      : c.waypoints.filter((_, i) => i !== index),
                  })),
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    setCabling((c) => ({
                      ...c,
                      waypoints: c.waypoints.filter((_, i) => i !== index),
                    }))
                  }
                >
                  {t("Retirer")}
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* États de mouvement : le trajet doit être couvert pour chaque état. */}
        <div className="mt-4">
          <div className="flex items-center justify-between">
            <Label className="t-label">{t("États de mouvement")}</Label>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                setCabling((c) => ({
                  ...c,
                  declaredMotionStates: [
                    ...c.declaredMotionStates,
                    {
                      id: `etat-${c.declaredMotionStates.length + 1}-${Date.now()}`,
                      label: `État ${c.declaredMotionStates.length + 1}`,
                    },
                  ],
                  motionCoverageConfirmed: false,
                }))
              }
            >
              {t("Ajouter un état")}
            </Button>
          </div>
          <div className="mt-2 space-y-2">
            {cabling.declaredMotionStates.map((st) => {
              const covered = !uncoveredMotionStates(cabling).some((u) => u.id === st.id);
              return (
                <div key={st.id} className="flex flex-wrap items-center gap-2">
                  <Input
                    className="max-w-xs"
                    value={st.label}
                    onChange={(e) =>
                      setCabling((c) => ({
                        ...c,
                        declaredMotionStates: c.declaredMotionStates.map((m) =>
                          m.id === st.id ? { ...m, label: e.target.value } : m,
                        ),
                      }))
                    }
                  />
                  <span
                    className={
                      covered
                        ? "t-caption text-[var(--success)]"
                        : "t-caption text-[var(--warning)]"
                    }
                  >
                    {covered ? t("trajet renseigné") : t("trajet manquant pour cet état")}
                  </span>
                  {!covered ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setCabling((c) => ({
                          ...c,
                          statePaths: [
                            ...c.statePaths,
                            {
                              stateId: st.id,
                              label: st.label,
                              points: [
                                ...(c.sensorEndpoint ? [c.sensorEndpoint] : []),
                                ...c.waypoints,
                                ...(c.connectionEndpoint ? [c.connectionEndpoint] : []),
                              ],
                            },
                          ],
                          motionCoverageConfirmed: false,
                        }))
                      }
                    >
                      {t("Reprendre le trajet courant")}
                    </Button>
                  ) : null}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      setCabling((c) => ({
                        ...c,
                        declaredMotionStates: c.declaredMotionStates.filter((m) => m.id !== st.id),
                        statePaths: c.statePaths.filter((sp) => sp.stateId !== st.id),
                        motionCoverageConfirmed: false,
                      }))
                    }
                  >
                    {t("Retirer")}
                  </Button>
                </div>
              );
            })}
            {cabling.declaredMotionStates.length === 0 ? (
              <p className="t-caption">
                {t("Aucun état déclaré : si la machine bouge, déclarez chaque position extrême.")}
              </p>
            ) : null}
          </div>
          <label className="t-caption mt-3 flex items-center gap-2">
            <input
              type="checkbox"
              checked={cabling.motionCoverageConfirmed}
              disabled={
                cabling.declaredMotionStates.length === 0 ||
                uncoveredMotionStates(cabling).length > 0
              }
              onChange={(e) =>
                setCabling((c) => ({ ...c, motionCoverageConfirmed: e.target.checked }))
              }
            />
            {t("Je confirme que tous les états déclarés sont couverts par un trajet.")}
          </label>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-5">
          {(
            [
              ["serviceReserveMm", t("Réserve de service")],
              ["terminationMm", "Terminaison"],
              ["toleranceMm", t("Tolérance fournisseur")],
              ["surplusHousingMm", t("Surplus logeable")],
              ["minBendRadiusMm", t("Rayon de courbure mini")],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="w-32">
              <Label className="t-label">{label} (mm)</Label>
              <Input
                className="t-metric w-32 text-right"
                inputMode="decimal"
                value={cabling[key] ?? ""}
                onChange={(e) =>
                  setCabling((c) => ({
                    ...c,
                    [key]:
                      key === "minBendRadiusMm"
                        ? num(e.target.value)
                        : Math.max(0, num(e.target.value) ?? 0),
                  }))
                }
              />
            </div>
          ))}
        </div>
        <p className="t-caption mt-2">
          {t(
            "La tolérance fournisseur et le volume disponible pour loger le surplus sont deux informations différentes.",
          )}
        </p>
        <p className="mt-3">
          {t("Plus long trajet mesuré (polyligne) :")}{" "}
          <strong className="t-metric">
            {estimate.longestPathMm === null
              ? "inconnu"
              : `${estimate.longestPathMm.toFixed(1)} mm`}
          </strong>
        </p>
        {/* Uniquement la note de gamme du capteur RÉELLEMENT choisi : le
            catalogue des autres gammes n'a rien à faire dans votre projet. */}
        {selectedRangeNote ? (
          <p className="t-caption mt-2">
            {selectedRangeNote.range} : {selectedRangeNote.lengths}{" "}
            {selectedRangeNote.source.startsWith("http") ? (
              <a
                className="underline"
                href={selectedRangeNote.source}
                target="_blank"
                rel="noreferrer"
              >
                {t("voir la source fabricant")}
              </a>
            ) : (
              t("source interne Standex, à confirmer par les ingénieurs Standex")
            )}
          </p>
        ) : null}
      </details>
    </div>
  );

  /** Les couples sont dans « Couples proposés », le câble et le connecteur dans
   * « Résultat » : le lien mène à l'onglet où la saisie existe réellement,
   * pas dans un panneau, donc aucun cul-de-sac. */
  const goToInlineSection = (id: string) => {
    setTab(id === "section-cablage" ? "resultat" : "montage");
    requestAnimationFrame(() => {
      const node = document.getElementById(id);
      if (node instanceof HTMLDetailsElement) node.open = true;
      node?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  /** États partagés entre « Résultat » et le récapitulatif « Avec Standex ».
   * Aucun pourcentage automatique, aucune case cochée parce qu'un objet par
   * défaut existe : une délégation est une étape traitée, pas une validation. */
  const checklist = projectChecklist(dossier);
  const checklistState = checklistProgress(checklist);

  /** Onglet 2 : les COUPLES à tester, et rien au-dessus. Le placement se fait
   * dans l'atelier, le câble est dans « Résultat », le résumé de projet
   * reste dans « Avec Standex ». Le mode réglages détaillés garde ses champs. */
  const montageSection = (
    <div className="space-y-4">
      {pairsSection}
      {showAdvanced ? mechanicalFields : null}
      {showAdvanced ? (
        <>
          <section id="section-candidats" className="space-y-4 scroll-mt-24">
            <h2 className="t-title-m">{t("Capteurs possibles")}</h2>
            {candidatsSection}
          </section>
          <div className="panel-block">
            <div className="flex flex-wrap items-center gap-3">
              <Label className="text-base font-medium">{t("Atelier 3D (facultatif)")}</Label>
              <Button variant="outline" className="min-h-11 text-base" onClick={openWorkshopPanel}>
                {t("Vérifier la détection dans mon montage")}
              </Button>
              <span className="t-caption">
                {t(
                  "Formats acceptés : GLB autonome uniquement. Les fichiers STEP/IGES ne sont pas lus. Unités, échelle et pièce mobile restent à confirmer par vous. Vos réglages restent en mémoire même si vous refermez le panneau.",
                )}
              </span>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );

  /** Libellé du couple réellement testé : reprise du verdict enregistré, jamais
   * un recalcul, jamais une validation technique. */
  const reviewTrace = currentClientTrace(dossier);
  const reviewTested = reviewTrace ? null : latestTestedPair(dossier.testedPairs);
  /** Ligne du guide réellement enregistrée avec l'essai : même source que le
   *  PDF et l'historique. Les bornes « up »/« to » restent documentaires. */
  const reviewGuideFact = reviewTested ? testedPairGuideFact(reviewTested, t, msg) : null;
  const reviewTestedLabel = reviewTrace ? `${reviewTrace.sensorId} + ${reviewTrace.magnetId} · ${t('Estimation indisponible')}` : reviewTested
    ? [
        `${reviewTested.sensorId} + ${reviewTested.magnetId}`,
        `${
          reviewTested.approach === "F1"
            ? t("face à face")
            : reviewTested.approach === "D3"
              ? t("perpendiculaire")
              : t("parallèle")
        } (${reviewTested.approach})`,
        ...(reviewGuideFact ? [reviewGuideFact.label] : []),
        reviewTested.verdict === "expected" && reviewTested.pullInMm !== null
          ? msg("détection prévue (ferme {0} mm, ouvre {1} mm)", [
              formatMm(reviewTested.pullInMm),
              reviewTested.dropOutMm === null ? "?" : formatMm(reviewTested.dropOutMm),
            ])
          : reviewTested.verdict === "none"
            ? t("pas de détection sur ce cycle")
            : reviewTested.verdict === "unpublished"
              ? // Aucune ligne publiée pour ce couple : on nomme l'absence, sans
                // laisser croire que la plage existe ailleurs.
                reviewGuideFact
                ? t("seuils de ce montage non caractérisés")
                : t("distances de ce couple non publiées")
              : t("position non documentée"),
        // Le mode illustratif est écrit dans le résumé du projet, jamais tu.
        // Avec une ligne du guide enregistrée, on rappelle la prudence réelle
        // (bornes « up »/« to » ≠ seuils du montage) au lieu du message
        // « distance non caractérisée », qui contredirait la plage affichée.
        ...(reviewTested.illustrative
          ? [t(reviewIllustrativeNote(reviewTested.sensorId, reviewGuideFact !== null))]
          : []),
        // La conclusion de revue dit la même vérité que l'écran Résultat.
        ...(fitBlocked ? [t(FIT_PANEL.demoNotApplication)] : []),
      ].join(" · ")
    : null;

  const [summaryMessage, setSummaryMessage] = useState<string | null>(null);
  /** Résumé technique complet : PDF quand la fiche de revue existe réellement,
   * sinon le Markdown déjà exporté aujourd'hui. Aucun envoi. */
  const downloadTechnicalSummary = useCallback(async () => {
    setSummaryMessage(null);
    try {
      const { projectPdf } = await import("@/lib/leadmagnet/project-report");
      const reportDossier = dossierForReport(dossier, { serverDossierId, serverRevision,
        reopenedRevision: reopenedFrom?.revision, sentRevision: lastSent?.revisionNumber });
      const bytes = await projectPdf(reportDossier, documentLogoSource(), {
        requis: nda.required, statut: ndaStatusLabel(nda), champs: nda.fields,
        preuve: nda.proof, contraintesComplementaires: extraConstraints,
      }, t, serverDossierId);
      const url = URL.createObjectURL(new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }));
      const a = document.createElement("a"); a.href = url;
      a.download = projectPdfFilename(reportDossier.title, reportDossier.id, reportDossier.revision, serverDossierId); a.click();
      trackUsage("pdf_generated");
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setSummaryMessage(t("Le rapport PDF n'a pas pu être produit sur cet appareil."));
    }
  }, [dossier, nda, extraConstraints, serverDossierId, serverRevision, reopenedFrom, lastSent, t]);

  const projectContextFields = <ProjectContextFields key={`${dossier.id}-${contextGenRef.current}`} business={dossier.business}
    onInvalid={setVolumeError} onChange={business => setDossier(d => ({ ...d, business }))} />;

  /** Flux NDA existant, déplié sous la case de confidentialité. */
  const ndaFlow = (
    <div className="space-y-3">
            {/* Une erreur de choix reste visible même quand les champs NDA sont
                masqués : sans cela, un refus serveur passerait inaperçu. */}
            {ndaError ? (
              <p className="notice notice-warning flex items-start gap-2" role="alert">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <LocalizedValidationMessage value={ndaError} />
              </p>
            ) : null}

            {busyOperation === "nda" ? (
              <p className="notice notice-info" role="status">
                {t("Enregistrement de votre choix de confidentialité en cours…")}
              </p>
            ) : null}

            {!nda.required ? (
              <p className="notice notice-info" role="status">
                {t(
                  "Aucun accord de confidentialité n'est demandé pour ce projet. Cochez la case ci-dessus si vous en voulez un.",
                )}
              </p>
            ) : null}

            {nda.required ? (
              <>
                <div className="grid gap-2 md:grid-cols-2">
                  {NDA_FIELD_LABELS.map(([key, label]) => (
                    <div key={key}>
                      <Label htmlFor={formId + "-nda-" + key} className="t-label">{t(label)}</Label>
                      <Input
                        id={formId + "-nda-" + key}
                        value={nda.fields[key]}
                        onChange={(e) =>
                          setNda((n) => ({
                            ...n,
                            fields: { ...n.fields, [key]: e.target.value },
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => {
                      void prepareNdaDocument("preview");
                    }}
                  >
                    {t("Aperçu du document rempli")}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!ndaPreview || busy}
                    onClick={() => {
                      void prepareNdaDocument("download");
                    }}
                  >
                    <Download className="mr-1 h-4 w-4" />
                    {t("Télécharger le .docx non signé")}
                  </Button>
                  <Button
                    size="sm"
                    disabled={!backend?.ready || busy}
                    onClick={() => {
                      void prepareServerNda();
                    }}
                  >
                    {t("Préparer mon NDA pour vérification")}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!backend?.ready || !serverDossierId || busy}
                    onClick={() => {
                      void refreshNdaStatus();
                    }}
                  >
                    {t("Actualiser le statut")}
                  </Button>
                </div>
                <p className="t-caption">
                  {t(
                    "« Préparer mon NDA » n'envoie aucune donnée de conception : seule une fiche vide est créée côté Standex pour que vous puissiez déposer le document signé et que l'équipe puisse le vérifier.",
                  )}{" "}
                  {ndaServer
                    ? msg("Statut côté Standex : {0}{1}.", [
                        t(ndaStatusLabel({
                          ...nda,
                          required: ndaServer.nda_required,
                          status: ndaServer.nda_status,
                          proof: ndaServer.proof
                            ? {
                                documentSha256: ndaServer.proof.document_sha256,
                                verifiedAt: ndaServer.proof.verified_at,
                                verifiedBy: ndaServer.proof.proof_reference,
                              }
                            : null,
                        })),
                        ndaServer.allows_transfer
                          ? t(" — transfert autorisé")
                          : t(" — transfert bloqué"),
                      ])
                    : t("Aucune fiche NDA créée pour l'instant.")}
                </p>

                {ndaPreview ? (
                  <div className="space-y-2">
                    <p className="t-caption">
                      {t("Aperçu local des clauses du document rempli (non signé) —")}{" "}
                      {ndaPreview.fileName}
                    </p>
                    <pre className="code-block max-h-80 overflow-auto whitespace-pre-wrap">
                      {ndaPreview.paragraphs.filter((p) => p.trim()).join("\n\n")}
                    </pre>
                  </div>
                ) : null}
                <p className="t-caption">
                  {t(
                    "Générer un document n'est pas une signature : aucune signature ni tampon n'est ajouté, le document reste non signé. Le statut « en vigueur » n'est accordé que sur preuve vérifiée côté Standex ; tant qu'il n'est pas atteint, aucun contenu confidentiel n'est transmis.",
                  )}
                </p>
              </>
            ) : null}
    </div>
  );

  /** Contraintes supplémentaires : champ de contexte, il vit maintenant dans le
   *  dépliant « Plus de détails sur le projet ». Même état, même écriture. */
  const extraConstraintsField = (
    <div>
      <Label htmlFor={formId + "-constraints"} className="t-label">{t("Contraintes supplémentaires")}</Label>
      <Textarea
        id={formId + "-constraints"}
        rows={3}
        className="mt-2"
        value={extraConstraints}
        onChange={(e) => setExtraConstraints(e.target.value)}
      />
    </div>
  );

  const transferredFiles = dossier.attachments.filter((a) => a.transferred);

  /** Accords, pièces réellement transmises et action d'envoi : logique inchangée.
   *  Seule la présentation change : deux accords courts, leur texte complet dans
   *  « Détails », et l'action d'envoi juste dessous. */
  const sendBlock = (
    <div className="space-y-3">
            {/* Aucune ligne « aucun fichier » : on ne parle des fichiers que
                lorsqu'il y en a réellement un. */}
            {transferredFiles.length > 0 ? (
              <p className="t-body">
                {t("Fichiers réellement transmis :")}{" "}
                {transferredFiles.map((a) => a.fileName).join(", ")}
              </p>
            ) : null}
            <p className="t-label">{t("Avant l'envoi")}</p>
            {!dossier.levelStudy ? <>
            <label className="t-caption flex items-center gap-2">
              <Checkbox
                checked={shareModel}
                disabled={!dossier.workshopAsset || busy}
                onCheckedChange={(v) => {
                  setShareModel(Boolean(v));
                  if (v && preparedUpload?.assetKey !== dossier.workshopAsset?.assetKey) void prepareShare();
                  if (!v) {
                    setPreparedUpload(null);
                    if (CUSTOMER_EMAIL_ACCESS && !backend?.authenticated) {
                      pendingIdentityRef.current = null;
                      setDossier(d => ({ ...d, attachments: d.attachments.filter(a => !a.storagePath?.includes("/pending/")) }));
                    }
                  }
                }}
              />
              {dossier.workshopAsset
                ? msg("Je partage aussi le fichier 3D « {0} » avec l'équipe en charge.", [
                    machineTransferFileName(dossier.workshopAsset.fileName),
                  ])
                : t("Aucun fichier 3D importé : rien à partager.")}
            </label>
            {shareModel && dossier.workshopAsset ? (
              <div className="space-y-1" role="status" aria-live="polite">
                {busyOperation === "upload" ? <p className="t-caption">{t("Préparation automatique du fichier 3D…")}</p>
                  : preparedUpload?.assetKey === dossier.workshopAsset.assetKey
                    ? <p className="t-caption">{t("Fichier 3D déposé et vérifié")}</p>
                    : <Button variant="outline" disabled={busy} onClick={() => void prepareShare()}>{t("Réessayer le partage du modèle 3D")}</Button>}
              </div>
            ) : null}
            </> : null}
            <label className="t-body flex min-h-11 items-center gap-3">
              <Checkbox
                checked={binding !== null && hasBoundConsent(privacy, "supabase_dossier", binding)}
                disabled={binding === null || busy || (shareModel && !!dossier.workshopAsset && !preparedUpload)}
                onCheckedChange={(v) => {
                  setConsentNotice(null);
                  setPrivacy((p) =>
                    v && binding
                      ? grantConsent(p, {
                          kind: "supabase_dossier",
                          contentSummary: t(
                            "Exigences, montage, câblage, contraintes et contexte projet.",
                          ),
                          recipients: [t("Ingénieurs Standex"), t("Standex commercial")],
                          binding,
                        })
                      : {
                          ...p,
                          consents: p.consents.filter((c) => c.kind !== "supabase_dossier"),
                        },
                  );
                }}
              />
              {t("J'autorise l'envoi de ce projet aux ingénieurs Standex.")}
            </label>
            {consentNotice && submissionStatusKind(lastSent, binding) !== "sent" ? <p className="notice notice-warning">{t(consentNotice)}</p> : null}

            {/* Traduction externe COUPÉE pour ce parcours : ni case d'accord, ni
                détails, ni relance, et aucun texte transmis à un service de
                traduction. Le code reste réactivable par
                `EXTERNAL_TRANSLATION_ENABLED`. */}
            {EXTERNAL_TRANSLATION_ENABLED ? (
              <>
                {englishMessage ? <p className="notice notice-info">{englishMessage}</p> : null}
                {englishRetry ? (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busy || englishBusy}
                    onClick={() => void runEnglishReport(englishRetry)}
                  >
                    {englishBusy
                      ? t("Version anglaise en cours…")
                      : t("Relancer la version anglaise")}
                  </Button>
                ) : null}
              </>
            ) : null}

            {CUSTOMER_EMAIL_ACCESS && !backend?.authenticated && !nda.required ? (
              <p className="t-caption">{t("À l'envoi, votre espace client sera créé sans mot de passe. Un email vous permettra de vérifier votre adresse et de retrouver ce projet.")}</p>
            ) : !backend?.authenticated && !backend?.ready ? (
              <div className="space-y-2">
                <p className="t-caption">
                  {t(backend?.message ?? "Vérification du backend en cours…")}
                </p>
                <AuthPanel
                  backend={backend}
                  allowCreate={CUSTOMER_EMAIL_ACCESS && nda.required}
                  onChanged={() => {
                    checkLeadBackend()
                      .then(setBackend)
                      .catch(() => setBackend(null));
                  }}
                />
              </div>
            ) : !backend?.authenticated ? (
              <AuthPanel backend={backend} allowCreate={CUSTOMER_EMAIL_ACCESS && nda.required} />
            ) : null}
            {reopenedFrom ? (
              <p className="t-caption">
                {/* Le compteur interne de versions n'est pas une information
                    utile au client : seul le fait de repartir d'un envoi l'est. */}
                {t(
                  "Contenu repris d'un envoi précédent. Le prochain envoi créera une nouvelle version de ce projet.",
                )}
              </p>
            ) : null}
            <ReviewSubmitControl
              busy={busy}
              operation={busyOperation}
              ndaGuidance={ndaGuidance}
              canRefreshNda={Boolean(serverDossierId && backend?.ready)}
              authenticated={Boolean(backend?.authenticated)}
              message={submitMessage}
              messageTone={submitMessageTone}
              status={submissionStatusKind(lastSent, binding)}
              lastSent={lastSent}
              onSubmit={() => void onSubmit()}
              onOpenNda={focusNdaSection}
              onRefreshNda={() => void refreshNdaStatus()}
            />
            <ProjectPrivacyNotice />
            {pendingSaved ? <SubmissionFeedback message={t("Projet en attente de vérification de votre email.")}>
              <div className="flex flex-col items-stretch gap-3">
                <Button type="button" variant="outline" className="h-auto min-h-11 whitespace-normal py-3 t-body" disabled={busy} onClick={async () => {
                  if (busyRef.current) return;
                  busyRef.current = true;
                  setBusy(true);
                  try {
                    await customerRequest({ action: "register", email: pendingSaved.email });
                    setSubmitMessage(t("Si cette adresse peut recevoir un lien, un email de connexion vous sera envoyé. Vérifiez aussi vos courriers indésirables."));
                  } catch(error) { setSubmitMessage(t(customerAccessMessage(error))); }
                  finally { busyRef.current = false; setBusy(false); }
                }}>{t("Renvoyer le lien par email")}</Button>
                <Button asChild variant="outline" className="h-auto min-h-11 whitespace-normal py-3 t-body"><Link to="/account" search={{pending:pendingSaved.id}}>{t("Retrouver mon projet")}</Link></Button>
              </div>
            </SubmissionFeedback> : null}
    </div>
  );

  /** Confidentialité : la carte NDA est posée AVANT le bloc d'envoi, pour que le
   *  choix de confidentialité soit fait avant la dernière action. La garde NDA
   *  et les états côté serveur sont inchangés : seul l'ordre de lecture change. */
  const ndaCard = (
    <div className="panel-block-lg space-y-3" data-testid="nda-card">
      <label className="flex min-h-11 cursor-pointer items-start gap-3">
        <Checkbox
          ref={ndaSectionRef}
          className="mt-1"
          checked={nda.required}
          disabled={busy}
          onCheckedChange={(v) => {
            void toggleNdaRequirement(v === true);
            if (v === true) setNdaDialogOpen(true);
          }}
          aria-describedby="nda-optional-help"
        />
        <span className="space-y-1">
          <span className="t-body block font-medium">
            {t("Mon projet est confidentiel (NDA Standex)")}
          </span>
          <span id="nda-optional-help" className="t-caption block">
            {t(
              "Uniquement si votre entreprise en a besoin. Sans NDA, vous pouvez remplir et transmettre votre projet normalement : les accords de partage restent séparés et inchangés.",
            )}
          </span>
          <span className="t-caption block">{t(ndaStatusLabel(nda))}</span>
        </span>
      </label>
      {nda.required ? (
        <Button variant="outline" onClick={() => setNdaDialogOpen(true)}>
          {t("Ouvrir les informations NDA")}
        </Button>
      ) : null}
      <Dialog open={ndaDialogOpen} onOpenChange={setNdaDialogOpen}>
        <DialogContent
          className="max-w-3xl max-h-[85dvh] overflow-y-auto"
          aria-describedby="nda-dialog-description"
        >
          <DialogTitle>{t("Confidentialité du projet · NDA Standex")}</DialogTitle>
          <DialogDescription id="nda-dialog-description">
            {t("Complétez et vérifiez votre demande de confidentialité.")}
          </DialogDescription>
          {ndaFlow}
        </DialogContent>
      </Dialog>
    </div>
  );



  /** Trois questions facultatives : chaque puce pilote un choix DÉJÀ existant. */
  const optionalQuestions = (
    <CableConnectionPanel
      lengthChoice={cabling.lengthChoice}
      onLengthChoice={value => {
                setCabling((c) => ({ ...c, lengthChoice: value }));
                const current = workshopDraftRef.current ?? workshop ?? dossier.workshop;
                if (current && value !== cabling.lengthChoice) {
                  const retained = value === "custom_to_confirm" || (value === "standard_to_confirm" && standardLengthsMm(current.sensorId).includes(current.cableLengthMm ?? -1));
                  applyWorkshopConfig({...current, cableLengthMm: retained ? current.cableLengthMm : null});
                }
                setDossier((d) => ({
                  ...d,
                  delegatedDecisions:
                    value === "undecided"
                      ? [
                          ...(d.delegatedDecisions ?? []).filter((k) => k !== DELEGATED_CABLE),
                          DELEGATED_CABLE,
                        ]
                      : (d.delegatedDecisions ?? []).filter((k) => k !== DELEGATED_CABLE),
                }));
      }}
      lengthFields={<>
        {cabling.lengthChoice === "standard_to_confirm" ? <div className="mt-3">
          <Label htmlFor="standard-length">{t("Longueurs standard documentées")}</Label>
          <select id="standard-length" className="t-metric min-h-11 w-full"
            value={dossier.workshop?.cableLengthMm ?? ""}
            onChange={e => applyWorkshopConfig({...workshopDraftRef.current ?? workshop ?? dossier.workshop ?? DEFAULT_WORKSHOP, cableLengthMm:e.target.value ? Number(e.target.value) : null})}>
            <option value="">{t("Choisir une longueur")}</option>
            {standardLengthsMm(dossier.selectedSensorId ?? "").map(mm => <option key={mm} value={mm}>{mm / 10} cm</option>)}
          </select>
          <p className="t-caption">{standardLengthsMm(dossier.selectedSensorId ?? "").length ? t("Selon la version du capteur, à confirmer par Standex.") : t("Aucune longueur standard documentée pour cette gamme. À définir avec Standex.")}</p>
        </div> : null}
        {cabling.lengthChoice === "custom_to_confirm" ? <CustomCableLength
          value={dossier.workshop?.cableLengthMm ?? null}
          onChange={cableLengthMm => applyWorkshopConfig({...workshopDraftRef.current ?? workshop ?? dossier.workshop ?? DEFAULT_WORKSHOP, cableLengthMm})}
        /> : null}
      </>}
      connectorChoice={connectorPreference ? "preference" : noConnectorChosen ? "bare" : "undecided"}
      onConnectorChoice={choice => {
        if (choice === "undecided") {
              setConnectorWanted(false);
              setDossier((d) => ({
                ...d,
                delegatedDecisions: [
                  ...(d.delegatedDecisions ?? []).filter(
                    (k) => k !== DELEGATED_CONNECTOR && k !== CHOSEN_BARE_LEADS,
                  ),
                  DELEGATED_CONNECTOR,
                ],
              }));
        } else if (choice === "preference") {
              setConnectorWanted(true);
              setDossier((d) => ({
                ...d,
                delegatedDecisions: (d.delegatedDecisions ?? []).filter(
                  (k) => k !== DELEGATED_CONNECTOR && k !== CHOSEN_BARE_LEADS,
                ),
              }));
        } else {
              // Choix volontaire : fils nus, marqueur explicite conservé, et le
              // choix n'est PAS confié à Standex.
              setConnectorWanted(false);
              setConnectorError(null);
              setDossier((d) => ({
                ...d,
                termination: DEFAULT_TERMINATION,
                delegatedDecisions: [
                  ...(d.delegatedDecisions ?? []).filter(
                    (k) => k !== DELEGATED_CONNECTOR && k !== CHOSEN_BARE_LEADS,
                  ),
                  CHOSEN_BARE_LEADS,
                ],
              }));
        }
      }}
      connectorFields={<>
        {connectorPreference ? <ConnectorPreferenceFields termination={termination} draft={connectorDraft} error={connectorError}
          onDraft={setConnectorDraft} onError={setConnectorError}
          onTermination={value => setDossier(d => ({...d, termination:value}))}
          onSelect={found => {
            setConnectorError(null); setConnectorDraft(d => draftFromHousing(found,d));
            setDossier(d => ({...d, termination:terminationFromHousing(found), delegatedDecisions:(d.delegatedDecisions ?? []).filter(k => k !== DELEGATED_CONNECTOR)}));
            setSelectionAnnounce(msg("Connecteur {0} retenu comme préférence, à vérifier par les ingénieurs Standex.", [found.housingMpn]));
          }} /> : null}
      </>}
    />
  );

  /** Étape 4 : la configuration technique en LECTURE SEULE. Les états viennent
   * de la checklist partagée : une terminaison par défaut n'y vaut jamais un
   * choix, et une longueur de gamme n'est jamais présentée comme une MPN. */
  const pcbSelected = isPcbSensor(dossier.selectedSensorId);
  const cableItem = checklist.find((i) => i.id === "cable");
  const connectorItem = checklist.find((i) => i.id === "connecteur");
  const reviewLengthMm = dossier.workshop?.cableLengthMm ?? null;
  const reviewLengthKind =
    cabling.lengthChoice === "standard_to_confirm"
      ? t("Standard")
      : cabling.lengthChoice === "custom_to_confirm"
        ? t("Sur mesure")
        : null;
  const reviewCableText = !cableItem
    ? ""
    : cableItem.state === "delegated"
      ? t("Longueur à définir avec Standex.")
      : cableItem.state === "todo"
        ? t("Longueur non définie : ce n'est pas obligatoire à ce stade.")
        : reviewLengthMm !== null
          ? `${reviewLengthKind ? `${reviewLengthKind} — ` : ""}${msg("{0} mm, à confirmer par Standex.", [reviewLengthMm])}`
          : cabling.lengthChoice === "standard_to_confirm"
            ? t("Longueur de gamme, valeur exacte à confirmer en revue.")
            : t("Longueur sur mesure, valeur exacte à confirmer en revue.");
  const reviewTermination = dossier.termination;
  const reviewConnectorValue =
    reviewTermination.kind === "unqualified_connector"
      ? `${reviewTermination.spec.manufacturer} ${reviewTermination.spec.mpn}`.trim()
      : reviewTermination.kind === "qualified_connector"
        ? `${reviewTermination.combo.connector.manufacturer} ${reviewTermination.combo.connector.mpn}`.trim()
        : reviewTermination.kind === "free_reference"
          ? reviewTermination.text.trim()
          : null;
  const reviewConnectorText = !connectorItem
    ? ""
    : connectorItem.state === "delegated"
      ? t("Choix du connecteur confié à Standex.")
      : connectorItem.state === "todo"
        ? t("Aucune préférence de connecteur exprimée.")
        : reviewConnectorValue
          ? msg("{0} — à vérifier par les ingénieurs Standex.", [reviewConnectorValue])
          : t("Fils nus, sans connecteur");
  const reviewSensorText = dossier.selectedSensorId
    ? msg("Gamme {0}, pas encore une référence commandable.", [dossier.selectedSensorId])
    : isDelegated(dossier, DELEGATED_SENSOR)
      ? t("À définir avec Standex : aucune gamme n'est présélectionnée.")
      : t("Aucun capteur choisi, et aucun choix confié à Standex.");
  const reviewConfiguration = dossier.levelStudy ? <LevelReviewFacts dossier={dossier} technical onEdit={activeReview?.onEditConfiguration ?? (() => levelEditorRef.current?.editConfiguration())} onCustomizationChange={value=>{
    setDossier(previous=>previous.levelStudy?{...previous,levelStudy:{...previous.levelStudy,configuration:{...previous.levelStudy.configuration,customDescription:value}}}:previous);
    if (activeReview) activeReview.onCustomizationChange?.(value);
    else levelEditorRef.current?.editCustomization(value);
  }} /> : (
    <div className="panel-block-lg" data-testid="review-configuration">
      <h3 className="t-title-m">{t("Configuration technique")}</h3>
      <dl className="review-facts mt-3">
        <div className="review-fact">
          <dt className="review-fact-label">{t("Capteur")}</dt>
          <dd className="t-body" data-testid="review-config-sensor">{reviewSensorText}</dd>
        </div>
        {dossier.workshop && dossier.workshop.sensorId === dossier.selectedSensorId && (
          <div className="review-fact">
            <dt className="review-fact-label">{t("Forme du contact")}</dt>
            <dd className="t-body" data-testid="review-config-contact">{contactSummary(dossier.workshop, t)}</dd>
          </div>
        )}
        {pcbSelected ? (
          <div className="review-fact">
            <dt className="review-fact-label">{t("Câble et connexion")}</dt>
            <dd className="t-body" data-testid="review-config-pcb">
              {t("Non applicable : capteur pour circuit imprimé.")}
            </dd>
          </div>
        ) : (
          <>
            <div className="review-fact">
              <dt className="review-fact-label">{t("Longueur de câble")}</dt>
              <dd className="t-body" data-testid="review-config-cable">{reviewCableText}</dd>
            </div>
            <div className="review-fact">
              <dt className="review-fact-label">{t("Connecteur")}</dt>
              <dd className="t-body" data-testid="review-config-connector">{reviewConnectorText}</dd>
            </div>
          </>
        )}
      </dl>
      <button
        type="button"
        className="text-link mt-3 min-h-11"
        onClick={() => goToInlineSection("section-cablage")}
      >
        {t("Modifier la configuration")}
      </button>
    </div>
  );

  const revueSection = (
    <div className="space-y-5">
      <div>
        <h2 className="t-display-m">{t("Envoyer à Standex pour confirmation.")}</h2>
        <p className="t-body mt-2">
          {t("Voici ce que nos ingénieurs recevront. Le dossier leur sera envoyé uniquement après votre confirmation.")}
        </p>
      </div>
      <div className="review-grid">
        <div className="space-y-4">
          {dossier.levelStudy ? <LevelReviewFacts dossier={dossier} onEdit={activeReview?.onEditProject ?? (() => levelEditorRef.current?.editProject())} /> : <div className="panel-block-lg">
            <h3 className="t-title-m">{t("Votre projet")}</h3>
            <dl className="review-facts mt-3">
              {REQUIREMENT_ORDER.map((key) => {
                const requirement = dossier.requirements.find((r) => r.key === key);
                return (
                  <div key={key} className="review-fact">
                    {/* Libellé court À L'AFFICHAGE seulement : l'exigence garde son
                        libellé technique dans le dossier, l'export et l'envoi. */}
                    <dt className="review-fact-label">
                      {t(REVIEW_SHORT_LABELS[key] ?? REQUIREMENT_LABELS[key] ?? key)}
                    </dt>
                    <dd className="t-body">
                      {requirementAnswer(dossier, key, t) || t("Non défini pour le moment")}
                    </dd>
                  </div>
                );
              })}
              <div className="review-fact">
                <dt className="review-fact-label">{t("Couple testé")}</dt>
                <dd className="t-body">
                  {isDelegated(dossier, TRIAL_REQUEST) ? (
                    <strong>{t("Demande d'essai réel")}</strong>
                  ) : reviewTestedLabel ? (
                    reviewTestedLabel
                  ) : (
                    t("aucun couple testé pour l'instant")
                  )}
                </dd>
              </div>
            </dl>
          </div>}

          {reviewConfiguration}

          <section className="panel-block-lg space-y-4">
            <h3 className="t-title-m">{t("Détails du projet")}</h3>
            {projectContextFields}
            {extraConstraintsField}
          </section>
          <Button variant="outline" className="h-auto min-h-11 max-w-full whitespace-normal py-3" disabled={Boolean(volumeError)} onClick={() => void downloadTechnicalSummary()}>{t("Télécharger le rapport complet du projet (PDF)")}</Button>
          {summaryMessage ? <p className="notice notice-info">{summaryMessage}</p> : null}
        </div>

        <div className="space-y-4">
          {/* Confidentialité d'abord, envoi ensuite. */}
          {ndaCard}
          <div className="panel-block-lg space-y-3">
            <h3 className="t-title-m">{t("Vos coordonnées")}</h3>
            <ProjectContactFields business={dossier.business} onChange={patch => setDossier(d => ({ ...d, business: { ...d.business, ...patch } }))} />
            {/* La confidentialité est traitée AVANT : ici ne reste que la
                dernière action logique, l'envoi. */}
            <hr className="standex-rule" />
            {sendBlock}
          </div>

          {lastSent ? (
            <div className="panel-block-lg space-y-3" data-testid="project-followup">
              <h3 className="t-title-m">{t("Suivi de mon projet")}</h3>
              {/* Les trois actions d'après-envoi sont regroupées ici : espace,
                  rendez-vous, déconnexion. Elles ne sont plus dispersées dans le
                  formulaire. Les règles métier des échantillons restent
                  appliquées en arrière-plan, sans texte de seuil ici. */}
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="outline"
                  className="min-h-11 text-base"
                  onClick={() => setPanel("espace")}
                >
                  {t("Ouvrir mon espace (mes projets, suivi, variantes)")}
                </Button>
                {lastSent ? (
                  <Button
                    variant="outline"
                    className="min-h-11 text-base"
                    onClick={() => setBookingOpen(true)}
                  >
                    {t("Voir la confirmation d'envoi")}
                  </Button>
                ) : null}
              </div>
              <AuthPanel backend={backend} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );

  /** Applique un montage 3D au dossier avec la même logique de provenance.
   * Aucun réseau, aucune écriture sur l'appareil : tout reste en mémoire. */
  const applyWorkshopConfig = useCallback((c: WorkshopConfig) => {
    setWorkshop(c);
    setDossier((d) => {
      // Changing NO ↔ NC on MK15/MK24 changes the housing within the selected
      // product. Choosing a different product still requires synchronization.
      const selectedSensorId = d.selectedSensorId && c.contactForm &&
        sensorForForm(d.selectedSensorId, c.contactForm) === c.sensorId
        ? c.sensorId : d.selectedSensorId;
      const clientPedagogical = traceForWorkshopEdit(d, c);
      return {
        ...d,
        selectedSensorId,
        workshop: c,
        clientPedagogical,
        cabling: {...d.cabling, lengthChoice: c.cableLengthMm !== null &&
          (d.cabling.lengthChoice === "undecided" || (d.cabling.lengthChoice === "standard_to_confirm" && !standardLengthsMm(c.sensorId).includes(c.cableLengthMm)))
            ? "custom_to_confirm" : d.cabling.lengthChoice},
        delegatedDecisions: c.cableLengthMm !== null && c.cableLengthMm !== d.workshop?.cableLengthMm
          ? (d.delegatedDecisions ?? []).filter(k=>k!==DELEGATED_CABLE) : d.delegatedDecisions ?? [],
        // Contrat recalculé à l'enregistrement sur l'état COURANT du dossier :
        // configuration d'atelier, besoin exprimé et câble réellement relevé.
        // Jamais repris d'un import.
        guidedMounting: currentMounting({ ...d, selectedSensorId, workshop: c, clientPedagogical }),
        // Provenance explicite : un vrai import n'est jamais compté comme exemple.
        workshopSource: c.machine ? "user_asset" : "example",
        workshopAsset: c.machine
          ? { assetKey: c.machine.assetKey, fileName: c.machine.fileName, storage: "memory" }
          : null,
        workshopSensorId: c.sensorId,
        sensorSyncConfirmed: selectedSensorId === null || selectedSensorId === c.sensorId,
        updatedAt: new Date().toISOString(),
      };
    });
    workshopDraftRef.current = null;
    draftPendingRef.current = false;
    setWorkshopDraftPending(false);
  }, []);

  /** Essai enregistré dans le dossier : verdict et distances tels quels. */
  const recordResult = (result: TestedPair) =>
    setDossier((d) => ({
      ...d,
      testedPairs: recordTestedPair(d.testedPairs, result),
      selectedSensorId: result.sensorId,
      sensorSyncConfirmed: d.workshop?.sensorId === result.sensorId,
      updatedAt: new Date().toISOString(),
    }));

  /** Étape 3 : après le résultat, la configuration câble/connecteur du capteur
   * RÉELLEMENT retenu. Les mêmes champs et handlers qu'avant (aucun état
   * dupliqué) ; tout reste facultatif et rien ne bloque la suite. */
  const configureSection = (
    <section
      id="section-configuration"
      aria-labelledby="configure-sensor-title"
      className="space-y-4"
      data-testid="configure-sensor"
    >
      <h2 id="configure-sensor-title" className="t-display-m">
        {t("Configurer votre capteur")}
      </h2>
      {dossier.selectedSensorId ? (
        optionalQuestions
      ) : (
        <div className="notice notice-info space-y-3" data-testid="configure-no-sensor">
          <p>
            {t(
              "Aucun capteur n'est encore choisi. Choisissez un couple pour configurer son câble et son connecteur.",
            )}
          </p>
          <Button variant="outline" className="min-h-11" onClick={() => setTab("montage")}>
            {t("Voir les couples proposés")}
          </Button>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <Button className="min-h-11" onClick={() => setTab("revue")}>
          {t("Continuer avec Standex →")}
        </Button>
        <Button variant="outline" className="min-h-11" onClick={() => setTab("montage")}>
          {t("Retour aux couples")}
        </Button>
      </div>
    </section>
  );

  const resultatSection = (
    <div className="space-y-10">
    {(workshop || dossier.selectedSensorId) && <Button variant="secondary" className="min-h-11" onClick={openWorkshopPanel}>
      {t("Retour à l’atelier 3D")}
    </Button>}
    <ResultView
      pedagogicalResult={currentClientTrace(dossier)}
      pair={latestTestedPair(dossier.testedPairs)}
      // Un point de compatibilité ouvert interdit un résultat positif : la
      // démonstration ne vérifie pas l'application.
      applicationBlocked={fitBlocked}
      // Le MÊME encart pédagogique qu'au-dessus des couples, avec ses liens
      // exacts : il s'affiche aussi quand aucun couple n'a été essayé.
      fit={fit}
      onGoToStep={goToRequirementStep}
      detectionGoal={dossier.requirements.find((r) => r.key === "detection_goal")?.value ?? null}
      tested={dossier.testedPairs ?? []}
      proposals={suggestedPairs}
      onSeePairs={() => setTab("montage")}
      onConfirmWithStandex={() => setTab("revue")}
      // Le bouton principal d'un résultat documenté mène d'abord à la
      // configuration ci-dessous, qui porte « Continuer avec Standex ».
      // Capteur PCB : aucune configuration à faire, la section est masquée ;
      // le bouton principal mène donc directement à Standex.
      onContinue={pcbSelected ? undefined : () =>
        document
          .getElementById("section-configuration")
          ?.scrollIntoView({ behavior: "smooth", block: "start" })
      }
      onRequestTrial={() => {
        if (!isDelegated(dossier, TRIAL_REQUEST)) toggleDelegated(TRIAL_REQUEST);
        setTab("revue");
      }}
      // « Replacer l'aimant » rouvre l'atelier : la pose documentée y est
      // proposée par le moteur, jamais écrite ici.
      onReplaceMagnet={() => openWorkshopPanel()}
      onTestPair={(sensorId) => {
        const card = allPairs.find((c) => c.sensorId === sensorId);
        if (card) testPair(card);
      }}
    />
    {pcbSelected ? null : configureSection}
    </div>
  );

  const workshopSection = (
    <div>
      <Suspense fallback={<p className="text-base">{t("Chargement de l'atelier…")}</p>}>
        <MagneticWorkshop
          usageVisible={visible && panel === "atelier"}
          externalHelpAllowed={!nda.required}
          clientPedagogical
          onExplorationChange={setWorkshopExploring}
          onClientPedagogicalResult={result=>{
            const config=parseWorkshopConfig(JSON.parse(result.configKey));
            if(config){applyWorkshopConfig(config);setDossier(d=>recordClientTrace(d,config,result.indicative?.progress));}
            setShowWorkshop(false);setPanel(null);setTab('resultat');
          }}
          embedded
          initialCableOpen={cablePanelOpen}
          initialStudy={dossier.studioV2}
          dossierId={dossier.id}
          revision={dossier.revision}
          onStudyChange={(studioV2, designFreeze) =>
            setDossier((d) => ({ ...d, studioV2, designFreeze }))
          }
          key={`workshop-${workshopEpoch}`}
          initialConfig={workshop ?? DEFAULT_WORKSHOP}
          storageLabel={t("ce projet, en mémoire de l'onglet")}
          storageMode="memory"
          restoreModel={key => restoreSharedMachineFile(key, dossier.attachments, downloadDesignFile)}
          cableRouting={cableRouting}
          onDraftChange={onWorkshopDraft}
          onSaveState={setWorkshopSaveState}
          onResult={(result) => {
            // Commit the exact draft before recording its result and leaving the workshop.
            if (workshopDraftRef.current) applyWorkshopConfig(workshopDraftRef.current);
            recordResult(result);
            setShowWorkshop(false);
            setPanel(null);
            setTab("resultat");
          }}
          onRequestTrial={(result) => {
            recordResult(result);
            if (!isDelegated(dossier, TRIAL_REQUEST)) toggleDelegated(TRIAL_REQUEST);
            setShowWorkshop(false);
            setPanel(null);
            setTab("revue");
          }}
          onClose={() => {
            setShowWorkshop(false);
            setPanel(null);
          }}
          onSave={async (c: WorkshopConfig) => {
            applyWorkshopConfig(c);
          }}
        />
      </Suspense>
    </div>
  );

  const documentsSection = (
    <div className="space-y-5">
      <div className="space-y-3">
        <Button
          variant="outline"
          className="surface-interactive min-h-11 w-full justify-start gap-3 p-5 text-left text-base"
          onClick={() => {
            docGenRef.current += 1;
            setOpenDoc({
              id: `summary-${Date.now()}`,
              name: t("Résumé de mon projet.md"),
              kind: "markdown",
              text: technicalSummary(dossier, (x) => t(x)),
            });
          }}
        >
          <FileText className="h-5 w-5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
          {t("Résumé de mon projet")}
        </Button>
        {ndaPreview ? (
          <Button
            variant="outline"
            className="surface-interactive min-h-11 w-full justify-start gap-3 p-5 text-left text-base"
            onClick={() => {
              docGenRef.current += 1;
              setOpenDoc({
                id: `nda-${ndaPreview.fileName}`,
                name: ndaPreview.fileName.replace(/\.docx$/i, "-apercu.txt"),
                kind: "text",
                text: ndaPreview.paragraphs.filter((p) => p.trim()).join("\n\n"),
              });
            }}
          >
            <FileText className="h-5 w-5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
            {t("Aperçu de l'accord de confidentialité")}
          </Button>
        ) : null}
        <Button
          variant="outline"
          className="surface-interactive min-h-11 max-w-full justify-start whitespace-normal p-5 text-base"
          asChild
        >
          <label className="block w-full max-w-full cursor-pointer text-center sm:w-auto">
            <span className="flex items-center gap-3">
              <Upload className="h-5 w-5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
              {t("Ouvrir un fichier de mon appareil")}
            </span>
            <input
              type="file"
              accept=".md,.markdown,.txt,application/pdf"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                // Lecture locale : numérotée et rattachée au dossier courant,
                // pour qu'un fichier lu lentement n'apparaisse pas ailleurs.
                const gen = ++docGenRef.current;
                const ctx = contextGenRef.current;
                setOpenDoc(null);
                void documentFromFile(f)
                  .then((doc) => {
                    if (gen !== docGenRef.current || ctx !== contextGenRef.current) return;
                    setOpenDoc(doc);
                  })
                  .catch((error: unknown) => {
                    if (gen !== docGenRef.current || ctx !== contextGenRef.current) return;
                    setOpenDoc({
                      id: `local-error-${gen}`,
                      name: f.name,
                      kind: "binary",
                      note:
                        uiError(error, "Ce fichier n'a pas pu être lu dans cet onglet."),
                    });
                  });
              }}
            />
          </label>
        </Button>
      </div>
      <p className="t-caption">
        {t("Les fichiers ouverts ici restent en mémoire de cet onglet : rien n'est envoyé.")}
      </p>
      <div className="panel-block">
        <DocumentViewer document={openDoc} />
      </div>
    </div>
  );

  const espaceSection = (
    <div className="space-y-5">
      <div className="panel-block-lg">
        <AuthPanel
          backend={backend}
          onChanged={() => {
            checkLeadBackend()
              .then(setBackend)
              .catch(() => setBackend(null));
          }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {!embedded ? (
          <>
            <Button variant="outline" className="min-h-11 text-base" onClick={exportDossier}>
              <Download className="mr-1 h-4 w-4" /> {t("Exporter mon projet")}
            </Button>
            <Button
              variant="outline"
              className="min-h-11 max-w-full whitespace-normal text-base"
              asChild
            >
              <label className="block w-full max-w-full cursor-pointer text-center sm:w-auto">
                {t("Reprendre un fichier")}
                <input
                  type="file"
                  accept="application/json"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (!f) return;
                    void importDossier(f).then((imported) => {
                      if (imported && !busyRef.current) {
                        setPanel(null);
                        onWorkspaceOpen?.();
                      }
                    });
                  }}
                />
              </label>
            </Button>
          </>
        ) : null}
        <Button
          variant="ghost"
          className="min-h-11 text-base"
          onClick={() => {
            if (!startFreshProject()) return;
            openSensorChoice();
            onWorkspaceOpen?.();
            setSubmitMessage(t("Nouveau projet ouvert en mémoire de cet onglet."));
          }}
        >
          {t("Nouveau projet")}
        </Button>
      </div>

      {backend?.role ? (
        <section className="surface-interactive space-y-2 rounded-[var(--r-lg)] p-4">
          <h3 className="t-title-s">{t("Espace de travail Standex")}</h3>
          <p className="t-caption">
            {msg("Projets, tâches et revues de l'équipe — accès {0}", [backend.role])}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <Link to="/standex">{t("Ouvrir l'espace de travail")}</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/internal">{t("Banc de test interne")}</Link>
            </Button>
          </div>
        </section>
      ) : null}
      {submitMessage ? <SubmissionFeedback tone={submitMessageTone} message={submitMessage} /> : null}
      <div className="panel-block-lg">
        <ClientFollowUp
          backend={backend}
          serverDossierId={serverDossierId}
          contextGeneration={contextGenRef.current}
          onOpenTransferredFile={(f) => void openTransferredFile(f)}
          requestedDossierId={requestedDossierId}
          onSelectDossier={({ id, revision, title, snapshot }) => {
            if (busyRef.current) return { ok: false };
            if (!guardReplace(t("ouvrir ce projet"))) return { ok: false };
            // Le dossier CONSULTÉ ne devient le dossier ÉDITÉ que si son
            // dernier contenu envoyé a pu être chargé : sinon l'ancien
            // contenu resterait à l'écran sous une nouvelle étiquette.
            const parsed = snapshot ? parseServerSnapshot(snapshot) : null;
            if (snapshot && (!parsed || !parsed.ok)) {
              setSubmitMessage(
                parsed && !parsed.ok
                  ? parsed.reason
                  : t(
                      "Le dernier contenu envoyé de ce projet n'a pas pu être relu : le projet ouvert ici reste inchangé.",
                    ),
              );
              return { ok: false };
            }
            if (parsed && parsed.ok) {
              const next = { ...parsed.dossier, storage: "memory" as const };
              setDossier(next);
              adoptBaseline(next);
              loadWorkshop(parsed.dossier.workshop ?? null);
            } else {
              // Dossier sans contenu envoyé : contenu VIDE, jamais l'ancien.
              const next = { ...createDossier(undefined, getLocale()), title };
              setDossier(next);
              adoptBaseline(next);
              loadWorkshop(null);
            }
            setConnectorDraft(EMPTY_CONNECTOR_DRAFT);
            setConnectorError(null);
            resetServerContext(id, revision);
            setPanel(null);
            onWorkspaceOpen?.();
            // La numérotation interne des versions ne s'affiche plus au client :
            // seul le nom du projet et l'état du contenu rechargé le concernent.
            setSubmitMessage(
              msg("Projet « {0} » ouvert{1}. Votre accord d'envoi est à renouveler pour ce projet.", [
                title,
                parsed && parsed.ok
                  ? t(", contenu envoyé rechargé")
                  : t(", aucun contenu envoyé à recharger"),
              ]),
            );
            return { ok: true };
          }}
          onReopenSnapshot={({ dossierId, sourceRevision, currentRevision, snapshot }) => {
            if (busyRef.current) return { ok: false };
            if (!guardReplace(t("reprendre cette version"))) return { ok: false };
            const parsed = parseServerSnapshot(snapshot);
            if (!parsed.ok) {
              setSubmitMessage(parsed.reason);
              return { ok: false };
            }
            // Reprise ATOMIQUE : contenu, contexte serveur, accords,
            // relecture et partage de fichier changent d'un seul tenant.
            // La version attendue par le serveur est la version COURANTE
            // du dossier, pas l'ancienne version reprise.
            const reopened = { ...parsed.dossier, storage: "memory" as const };
            setDossier(reopened);
            adoptBaseline(reopened);
            loadWorkshop(parsed.dossier.workshop ?? null);
            setConnectorDraft(EMPTY_CONNECTOR_DRAFT);
            setConnectorError(null);
            resetServerContext(dossierId, currentRevision);
            setReopenedFrom({ dossierId, revision: sourceRevision });
            setPanel(null);
            onWorkspaceOpen?.();
            setSubmitMessage(
              msg("Contenu de la version {0} repris. Le prochain envoi créera la version {1} du dossier. {2}", [
                sourceRevision,
                currentRevision + 1,
                parsed.notices.map((notice) => t(notice)).join(" "),
              ]),
            );
            return { ok: true };
          }}
          onApplyVariant={async ({ dossierId, revision, snapshot, variant, commit }) => {
            if (busyRef.current)
              return {
                applied: [],
                notApplied: [],
                refused: t("Une opération est en cours. Réessayez après sa fin."),
              };
            if (!guardReplace(t("reprendre cette proposition")))
              return {
                applied: [],
                notApplied: [],
                refused: t("Reprise annulée : votre travail en cours est intact."),
              };
            // La variante s'applique au contenu de LA version relue par
            // Standex, jamais à un contenu resté d'un autre dossier.
            const parsed = parseServerSnapshot(snapshot);
            if (!parsed.ok) {
              return { applied: [], notApplied: [], refused: parsed.reason };
            }
            const out = applyVariant({ ...parsed.dossier, storage: "memory" }, variant);
            if (!out.applied.length) {
              return {
                applied: [],
                notApplied: out.notApplied,
                refused: t(
                  "Aucune modification de cette proposition n'a pu être appliquée : rien n'a été repris.",
                ),
              };
            }
            try {
              // Le serveur enregistre la reprise AVANT que l'écran change.
              busyRef.current = true;
              setBusy(true);
              setBusyOperation("variant");
              await commit();
            } catch (error) {
              return {
                applied: [],
                notApplied: out.notApplied,
                refused:
                  uiError(error, "La reprise de cette proposition n'a pas été enregistrée."),
              };
            } finally {
              busyRef.current = false;
              setBusy(false);
              setBusyOperation(null);
            }
            setDossier(out.dossier);
            adoptBaseline(out.dossier);
            loadWorkshop(out.dossier.workshop ?? null);
            setConnectorDraft(EMPTY_CONNECTOR_DRAFT);
            setConnectorError(null);
            resetServerContext(dossierId, revision);
            setReopenedFrom({ dossierId, revision });
            setPanel(null);
            onWorkspaceOpen?.();
            setSubmitMessage(
              t(
                "Proposition Standex reprise dans le contenu ouvert ici. Elle n'est ni validée ni envoyée : relisez, confirmez l'accord, puis envoyez une nouvelle version.",
              ),
            );
            return { applied: out.applied, notApplied: out.notApplied };
          }}
        />
      </div>
    </div>
  );

  const navigation = (
    <div className="studio-header-navigation">
      <LanguagePicker />
      <details className="studio-navigation">
        <summary>{t("Menu")}</summary>
        <nav aria-label={t("Navigation principale")}>
          {/* Ordre du menu : l'accueil, puis ce qui agit sur LE projet ouvert ;
              l'atelier, le catalogue, les documents et le compte après le trait. */}
          {onGoHome ? (
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.closest("details")?.removeAttribute("open");
                onGoHome();
              }}
            >
              {t("Accueil")}
            </button>
          ) : (
            <Link to="/" onClick={(e) => e.currentTarget.closest("details")?.removeAttribute("open")}>
              {t("Accueil")}
            </Link>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.closest("details")?.removeAttribute("open");
              exportDossier();
            }}
          >
            {t("Exporter mon projet")}
          </button>
          <label className="studio-navigation-file">
            {t("Reprendre un fichier")}
            <input
              type="file"
              accept="application/json"
              className="sr-only"
              onChange={(e) => {
                void importDossier(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
          <p className="studio-navigation-note">
            <strong>{t("Conservation et reprise de ce projet")}</strong>
            <span>
              {t(MEMORY_LOSS_WARNING)} {t(EXPORT_BINARY_NOTICE)}
            </span>
            {importMessage ? <span>{importMessage}</span> : null}
          </p>
          <hr className="studio-navigation-rule" />
          {(
            [
              [
                t("Atelier 3D"),
                () => {
                  setCatalogOpen(false);
                  setWorkshopMounted(true);
                  setShowWorkshop(true);
                  setPanel("atelier");
                },
              ],
              [
                t("Catalogue des capteurs"),
                () => {
                  setPanel(null);
                  setCatalogOpen(true);
                },
              ],
              [
                t("Documents"),
                () => {
                  setCatalogOpen(false);
                  setPanel("documents");
                },
              ],
              [
                t("Mon espace"),
                () => {
                  setCatalogOpen(false);
                  setPanel("espace");
                },
              ],
            ] as [string, () => void][]
          ).map(([label, action]) => (
            <button
              key={label}
              type="button"
              onClick={(e) => {
                e.currentTarget.closest("details")?.removeAttribute("open");
                action();
              }}
            >
              {label}
            </button>
          ))}
        </nav>
      </details>
    </div>
  );
  return (
    <div
      data-readable
      className={embedded ? "text-foreground" : "min-h-screen bg-background text-foreground"}
    >
      {/* La barre publie sa hauteur réelle : c'est elle qui cale le rail des
          étapes juste en dessous, sans chevauchement. */}
      {!activeReview ? <><header
        ref={projectHeaderRef}
        className={`project-header material sticky top-0 z-30${visible && !restoredLevelConfigOpen ? "" : " hidden"}`}
      >
        <div className="project-header-row mx-auto grid max-w-[76rem] items-center gap-3 px-4">
          <div className="project-header-brand flex shrink-0 items-center gap-3 self-center">
            {onGoHome ? (
              <button
                type="button"
                onClick={onGoHome}
                aria-label={t("Revenir à l'accueil Standex DETECT")}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--r-sm)] transition-colors duration-[var(--d-fast)] hover:bg-[var(--surface-tint)]"
              >
                <BrandLogo variant="mark" tone="light" height={32} clearance={false} alt="" />
              </button>
            ) : (
              <Link
                to="/"
                aria-label={t("Revenir à l'accueil Standex DETECT")}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--r-sm)] transition-colors duration-[var(--d-fast)] hover:bg-[var(--surface-tint)]"
              >
                <BrandLogo variant="mark" tone="light" height={32} clearance={false} alt="" />
              </Link>
            )}
            {/* §10 : la marque n'est pas recomposée. Le nom de l'outil vit à
                côté d'elle, en texte, jamais dans le verrou logo. */}
            <span className="t-title-s whitespace-nowrap">Sensor Studio</span>
            <span aria-hidden="true" className="block h-6 w-px bg-[var(--hairline)]" />
          </div>
          <ProjectTitle
            // Changer de dossier pendant un renommage abandonne le brouillon de
            // nom de l'ancien dossier : il ne doit jamais renommer le nouveau.
            key={dossier.id}
            title={dossier.title}
            onRename={(next) =>
              setDossier((d) => ({ ...d, title: next, titleSource: "user", updatedAt: new Date().toISOString() }))
            }
          />
          <div className="project-header-status flex flex-wrap items-center gap-2">
            <Badge variant={lastSent ? "default" : "secondary"} className="project-state-badge">
              {lastSent ? t("Envoyé") : t("Brouillon")}
            </Badge>
          </div>
          {navigation}
        </div>
      </header>

      {!restoredLevel ? <div ref={pairsNavigation} className={`project-stepper-bar project-stepper-sticky${visible ? "" : " hidden"}`}>
        <nav
          aria-label="Progression"
          className={`project-stepper project-stepper-workshop project-stepper-${stepIndex}`}
        >
          <span className="project-stepper-thumb" aria-hidden="true" />
          {steps.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-current={stepIndex === i ? "step" : undefined}
              disabled={s.id === "atelier" && !workshop && !dossier.selectedSensorId}
              title={s.id === "atelier" && !workshop && !dossier.selectedSensorId ? t("Choisissez un couple pour ouvrir l’atelier 3D.") : undefined}
              onClick={() => {
                if (s.id === "atelier") openWorkshopPanel();
                else { setPanel(null); setShowWorkshop(false); setTab(s.id); }
              }}
              className={`relative z-10 min-h-11 bg-transparent px-4 py-3 text-left transition-colors duration-[var(--d-base)] ${stepIndex === i ? "text-[var(--heading)]" : "text-[var(--muted-foreground)]"}`}
            >
              <span className="project-stepper-content flex min-w-0 items-center gap-2 text-base font-semibold">
                <span
                  className={`standex-bar !h-3 !w-1 transition-opacity duration-[var(--d-base)] ${stepIndex === i ? "opacity-100" : "opacity-25"}`}
                  aria-hidden="true"
                />
                <span className="project-stepper-label">
                  {i + 1}. {s.label}
                </span>
              </span>
            </button>
          ))}
        </nav>
      </div> : null}
      </> : null}
      <main className={activeReview ? "space-y-5" : restoredLevel ? `lv-restored-workspace${restoredLevelConfigOpen ? " lv-restored-config" : ""}${visible ? "" : " hidden"}` : `mx-auto max-w-[76rem] px-4 py-6${visible ? "" : " hidden"}`}>
        {restoredLevel ? <Suspense fallback={<p className="t-body">{t("Chargement du parcours niveau…")}</p>}>
          <LevelJourney key={`${dossier.id}-${contextGenRef.current}`} embedded hideHeader active={visible}
            onConfigurationChange={setRestoredLevelConfigOpen} onCloseConfiguration={closeLevelJourney} onClassic={choosePosition} initialDossier={dossier} editorRef={levelEditorRef} onDossierChange={acceptLevelEdits} reviewContent={revueSection} />
        </Suspense> : activeReview ? revueSection : <>
        <Tabs value={tab} onValueChange={setTab}>
          {showAdvanced ? (
            <div className="mb-2">
              <Button
                variant="ghost"
                className="min-h-11 text-base"
                onClick={() => setShowAdvanced(false)}
              >
                {t("Masquer les réglages détaillés")}
              </Button>
            </div>
          ) : null}
          <TabsList className={showAdvanced ? "flex-wrap" : "hidden"}>
            <TabsTrigger value="besoin">{t("Besoin")}</TabsTrigger>
            <TabsTrigger value="montage">{t("Montage & 3D")}</TabsTrigger>
            <TabsTrigger value="resultat">{t("Résultat")}</TabsTrigger>
            <TabsTrigger value="candidats">{t("Candidats")}</TabsTrigger>
            <TabsTrigger value="cablage">{t("Câblage")}</TabsTrigger>
            <TabsTrigger value="revue">{t("Revue Standex")}</TabsTrigger>
          </TabsList>

          {/* ---------------- Besoin ---------------- */}
          <TabsContent value="besoin" className="pt-4">
            {besoinSection}
          </TabsContent>

          {/* ---------------- Montage ---------------- */}
          <TabsContent value="montage" className="pt-4">
            {montageSection}
          </TabsContent>

          {/* ---------------- Résultat ---------------- */}
          <TabsContent value="resultat" className="pt-4">
            {resultatSection}
          </TabsContent>

          {showAdvanced ? (
            <>
              {/* ---------------- Candidats ---------------- */}
              <TabsContent value="candidats" className="pt-4">
                {candidatsSection}
              </TabsContent>

              {/* ---------------- Câblage ---------------- */}
              <TabsContent value="cablage" className="pt-4">
                {cablageSection}
              </TabsContent>
            </>
          ) : null}

          {/* ---------------- Revue ---------------- */}
          <TabsContent value="revue" className="pt-4">
            {revueSection}
          </TabsContent>
        </Tabs>
        </>}
      </main>

      {/* Panneaux contextuels : le projet reste derrière, la saisie est conservée. */}
      {!activeReview ? <WorkspacePanel open={visible && levelPreviewOpen} onOpenChange={open => { if (!open) closeLevelJourney(); }} keepMounted fullscreen bare
        title={t("Types de capteurs")} languagePicker hideHeader={levelConfigOpen}>
        <Suspense fallback={<p className="t-body p-8">{t("Chargement du parcours niveau…")}</p>}>
          <LevelJourney key={`${dossier.id}-${contextGenRef.current}`} embedded active={visible && levelPreviewOpen} choiceRequest={levelChoiceRequest} onConfigurationChange={setLevelConfigOpen} onCloseConfiguration={closeLevelJourney} onClassic={choosePosition} />
        </Suspense>
      </WorkspacePanel> : null}
      {/* L'atelier occupe tout l'écran et reste monté en permanence : le retour
          au projet ne perd ni réglages, ni caméra, ni fichier importé. */}
      <WorkspacePanel
        open={panel === "atelier" && workshopMounted}
        keepMounted={workshopMounted}
        fullscreen
        languagePicker
        bare
        backLabel={t("Retour aux couples")}
        onBack={() => {
          setPanel(null);
          setTab("montage");
        }}
        onOpenChange={(o) => setPanel(o ? "atelier" : null)}
        title={t("Atelier 3D")}
        badge={
          <span className="flex shrink-0 items-center gap-2">
            {/* Références portées telles quelles, jamais traduites. */}
            {workshopExploring ? <Badge className="project-state-badge">{t('Exemple générique')}</Badge> : workshop ? (
              <Badge className="project-state-badge">{`${workshop.sensorId} + ${workshop.magnetModel}`}</Badge>
            ) : null}
            <span className="t-caption" role="status" data-testid="workshop-save-state">
              {workshopSaveState === "saving"
                ? t("Enregistrement…")
                : workshopSaveState === "saved"
                  ? t("Enregistré")
                  : t("Brouillon")}
            </span>
          </span>
        }
      >
        {workshopMounted ? workshopSection : null}
      </WorkspacePanel>

      <WorkspacePanel
        navigation={navigation}
        open={panel === "documents"}
        keepMounted
        onOpenChange={(o) => setPanel(o ? "documents" : null)}
        title="Documents"
        description={t("Lecture sur place, en mémoire de cet onglet.")}
      >
        {documentsSection}
        <p className="t-caption pt-4">
          {t("Référentiel géographique")} :{" "}
          <a href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer">{t("GeoNames")}</a>
          {" · "}<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>
        </p>
      </WorkspacePanel>

      <WorkspacePanel
        navigation={navigation}
        open={panel === "espace"}
        keepMounted
        onOpenChange={(o) => setPanel(o ? "espace" : null)}
        title={t("Mon espace")}
        fullscreen
        description={t("Connexion, mes projets envoyés, reprise et suivi.")}
      >
        {espaceSection}
      </WorkspacePanel>

      <BookingDialog dossierId={serverDossierId} open={bookingOpen} onOpenChange={setBookingOpen} country={bookingCountry} cityId={bookingCityId} industry={bookingIndustry} />
      <SubmissionProblemsDialog problems={submissionProblems} nda={nda} onClose={() => setSubmissionProblems(null)} onOpenNda={focusNdaSection} />
      {/* Fiche détaillée volontaire : cotes, sources et STEP d'encombrement. */}
      {detailSensorId ? (
        <SensorCard
          sensorId={detailSensorId}
          form={previewForm(detailSensorId)}
          sensitivity={previewSensitivity(detailSensorId)}
          requestedRangeC={fit.sensorSiteC}
          onClose={() => setDetailSensorId(null)}
          onSelect={(id, part) => {
            chooseSensor(id, t(sensorById(id).name), undefined, part);
            setDetailSensorId(null);
          }}
        />
      ) : null}

      {catalogOpen ? (
        <WorkspacePanel
          open
          fullscreen
          navigation={navigation}
          title={t("Catalogue des capteurs")}
          onOpenChange={() => setCatalogOpen(false)}
        >
          <SensorCatalog
            inline
            selected={dossier.selectedSensorId ?? dossier.workshopSensorId ?? ""}
            selectedForm={previewForm(dossier.selectedSensorId ?? dossier.workshopSensorId ?? "")}
            selectedSensitivity={previewSensitivity(dossier.selectedSensorId ?? dossier.workshopSensorId ?? "")}
            onClose={() => setCatalogOpen(false)}
            onSelect={(id, part) => {
              if (part) chooseSensor(id, part.part, undefined, part);
              else setDossier((d) => ({
                ...d,
                selectedSensorId: id,
                sensorSyncConfirmed: d.workshopSensorId === id,
              }));
              setCatalogOpen(false);
            }}
          />
        </WorkspacePanel>
      ) : null}
    </div>
  );
}
