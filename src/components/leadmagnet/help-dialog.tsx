import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode, RefObject } from "react";
import { t } from "@/lib/i18n/core";
import "./help-dialog.css";

/** Portalled above full-screen workspaces, with keyboard focus owned by Radix. */
export function HelpDialog({ open, onOpenChange, title, description, children, footer, returnFocus }: {
  open: boolean; onOpenChange: (open: boolean) => void; title: string; description: string;
  children: ReactNode; footer?: ReactNode; returnFocus: RefObject<HTMLButtonElement | null>;
}) {
  return <Dialog.Root open={open} onOpenChange={onOpenChange}><Dialog.Portal>
    <Dialog.Overlay className="ss-help-overlay" />
    <Dialog.Content className="ss-help-dialog" onEscapeKeyDown={e => e.stopPropagation()}
      onCloseAutoFocus={e => { e.preventDefault(); returnFocus.current?.focus({ preventScroll: true }); }}>
      <header className="ss-help-heading"><Dialog.Title className="t-title-m">{title}</Dialog.Title>
        <Dialog.Description className="t-body">{description}</Dialog.Description>
      </header>
      <div className="ss-help-body">{children}</div>
      {footer}
      <Dialog.Close className="ss-help-close" aria-label={t("Fermer le guide")}><X size={20} aria-hidden="true" /></Dialog.Close>
    </Dialog.Content>
  </Dialog.Portal></Dialog.Root>;
}
