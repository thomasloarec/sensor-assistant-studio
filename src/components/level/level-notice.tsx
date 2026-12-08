import { useEffect, useId, useState, type ReactNode } from "react";
import { AlertCircle, ChevronDown, ChevronUp } from "lucide-react";
import { t } from "@/lib/i18n/core";

export function LevelNotice({ title, messages, children, collapsible = false }: { title: string; messages: string[]; children?: ReactNode; collapsible?: boolean }) {
  const [collapsed, setCollapsed] = useState(false);
  const contentId = useId();
  const messageKey = JSON.stringify([title, ...new Set(messages)]);
  // A changed reserve must be seen, even after the previous notice was folded.
  useEffect(() => setCollapsed(false), [messageKey]);
  const folded = collapsible && collapsed;
  return <section className="notice-warning lv-notice" role="status" aria-label={title} data-collapsed={folded}>
    <div className="lv-notice-heading"><AlertCircle size={20} aria-hidden="true" /><h2 className="t-title-s">{title}</h2>
      {collapsible ? <button type="button" className="lv-notice-toggle t-caption" aria-expanded={!folded} aria-controls={contentId}
        aria-label={t(folded ? "Afficher l’alerte" : "Replier l’alerte")} onClick={() => setCollapsed(value => !value)}>
        {t(folded ? "Afficher" : "Replier")}{folded ? <ChevronDown size={18} aria-hidden="true" /> : <ChevronUp size={18} aria-hidden="true" />}
      </button> : null}
    </div>
    <div id={contentId} className="lv-notice-content" hidden={folded}>
      <ul className="lv-notes t-body">{[...new Set(messages)].map(message => <li key={message}>{message}</li>)}</ul>
      {children ? <div className="lv-notice-actions">{children}</div> : null}
    </div>
  </section>;
}
