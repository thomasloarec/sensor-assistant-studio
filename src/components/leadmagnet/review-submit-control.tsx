import { useId } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SubmissionFeedback, type SubmissionMessage } from "./submission-feedback";
import { msg, t } from "@/lib/i18n/core";
import type { ReviewOperation } from "@/lib/leadmagnet/review-submit-state";
import { reviewOperationLabel } from "@/lib/leadmagnet/review-submit-state";
import {
  sentHistory,
  statusDetail,
  statusHeadline,
  submitButtonLabel,
  type SentRevisionRecord,
  type SubmissionStatusKind,
} from "@/lib/leadmagnet/submission-status";

interface Props {
  busy: boolean;
  operation: ReviewOperation;
  ndaGuidance: string | null;
  canRefreshNda: boolean;
  authenticated: boolean;
  message: SubmissionMessage | null;
  messageTone: "info" | "danger" | "success";
  /** État dérivé : brouillon jamais envoyé, version envoyée intacte, ou modifiée depuis. */
  status: SubmissionStatusKind;
  lastSent: SentRevisionRecord | null;
  onSubmit: () => void;
  onOpenNda: () => void;
  onRefreshNda: () => void;
}

export function ReviewSubmitControl({
  busy,
  operation,
  ndaGuidance,
  canRefreshNda,
  authenticated,
  message,
  messageTone,
  status,
  lastSent,
  onSubmit,
  onOpenNda,
  onRefreshNda,
}: Props) {
  const busyLabel = reviewOperationLabel(operation);
  const headline = statusHeadline(status);
  const detail = statusDetail(status);
  const history = sentHistory(lastSent);
  const feedbackId = useId();
  const guidanceId = `${feedbackId}-guidance`;
  const messageId = `${feedbackId}-message`;
  return (
    // min-w-0 sur le conteneur : sans lui, un bouton large peut pousser la
    // colonne latérale au-delà de sa largeur à toutes les tailles d'écran.
    <div className="min-w-0 max-w-full space-y-3">
      <Button
        size="lg"
        className="min-w-0 w-full max-w-full justify-center overflow-hidden whitespace-nowrap [&>span]:min-w-0 [&>span]:truncate"
        onClick={onSubmit}
        disabled={busy}
        aria-busy={busy ? "true" : undefined}
        aria-describedby={
          [ndaGuidance && guidanceId, message && messageId].filter(Boolean).join(" ") || undefined
        }
      >
        {busy ? (
          <Loader2 className="mr-1 h-4 w-4 animate-spin" />
        ) : (
          <ShieldCheck className="mr-1 h-4 w-4" />
        )}{" "}
        {busy ? t(busyLabel ?? "Une opération est en cours…") : t(submitButtonLabel(status, lastSent))}
      </Button>

      {ndaGuidance ? (
        <SubmissionFeedback id={guidanceId} tone="warning" title={t("Confidentialité et NDA")} message={ndaGuidance}>
          <div className="flex flex-col items-stretch gap-2">
            <Button type="button" variant="outline" className="h-auto min-h-11 max-w-full whitespace-normal py-3 t-body" onClick={onOpenNda}>
              {t("Ouvrir Confidentialité et NDA")}
            </Button>
            {canRefreshNda ? (
              <Button type="button" variant="outline" className="h-auto min-h-11 max-w-full whitespace-normal py-3 t-body" onClick={onRefreshNda}>
                {t("Actualiser le statut NDA")}
              </Button>
            ) : null}
          </div>
          {!authenticated ? (
            <p className="t-caption">
              {t("Connectez-vous ci-dessous pour préparer ou actualiser la vérification du NDA.")}
            </p>
          ) : null}
        </SubmissionFeedback>
      ) : null}

      {busy && busyLabel ? (
        <SubmissionFeedback title={t("En cours")} message={busyLabel} />
      ) : null}

      {!busy && headline ? (
        <SubmissionFeedback tone={status === "sent" ? "success" : "warning"} title={headline} message={detail}>
          {history && status === "modified" ? (
            <p className="t-caption">
              {msg("Dernier envoi confirmé : version {0}, le {1}.", [
                String(history.revisionNumber),
                history.date,
              ])}
            </p>
          ) : null}
        </SubmissionFeedback>
      ) : null}

      {message ? (
        <SubmissionFeedback id={messageId} tone={messageTone} message={message} />
      ) : null}
    </div>
  );
}
