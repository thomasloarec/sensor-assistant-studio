import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";

export function LevelNotice({ title, messages, children }: { title: string; messages: string[]; children?: ReactNode }) {
  return <section className="notice-warning lv-notice" role="status" aria-label={title}>
    <div className="lv-notice-heading"><AlertCircle size={20} aria-hidden="true" /><h2 className="t-title-s">{title}</h2></div>
    <ul className="lv-notes t-body">{[...new Set(messages)].map(message => <li key={message}>{message}</li>)}</ul>
    {children ? <div className="lv-notice-actions">{children}</div> : null}
  </section>;
}
