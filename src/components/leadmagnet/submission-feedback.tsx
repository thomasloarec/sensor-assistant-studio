import { useId, type ReactNode } from "react";
import { AlertTriangle, CircleCheck, Info } from "lucide-react";
import { t } from "@/lib/i18n/core";
import { useLocale } from "@/lib/i18n/react";

export type SubmissionMessage = string | readonly string[];
type Tone = "info" | "warning" | "danger" | "success";

/** Keep validation items structured; punctuation inside a message is not a delimiter. */
export function SubmissionFeedback({ id, title, tone = "info", message, children }: {
  id?: string;
  title?: string;
  tone?: Tone;
  message?: SubmissionMessage | null;
  children?: ReactNode;
}) {
  useLocale();
  const titleId = useId();
  const items = typeof message === "string" ? null : [...new Set(message ?? [])].filter(item => item.trim());
  const heading = title ?? (items?.length ? t("Informations à compléter avant l'envoi") : tone === "danger" || tone === "warning" ? t("À vérifier") : tone === "success" ? t("Terminé") : t("Informations"));
  const Icon = tone === "danger" || tone === "warning" ? AlertTriangle : tone === "success" ? CircleCheck : Info;
  return <div
    id={id}
    className={`notice notice-${tone} min-w-0 max-w-full space-y-3 break-words`}
    role={tone === "danger" ? "alert" : "status"}
    aria-labelledby={titleId}
    aria-atomic="true"
  >
    <div className="flex items-start gap-2">
      <Icon className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" />
      <h3 id={titleId} className="t-title-s min-w-0">{t(heading)}</h3>
    </div>
    {items?.length ? <ul className="list-disc pl-5 space-y-3 t-body-l">
      {items.map(item => <li key={item} className="pl-1">{t(item)}</li>)}
    </ul> : typeof message === "string" && message ? <p className="t-body-l whitespace-pre-line">{t(message)}</p> : null}
    {children}
  </div>;
}
