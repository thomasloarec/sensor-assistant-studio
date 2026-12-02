import { useRef, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { t } from "@/lib/i18n/core";
import { useLocale } from "@/lib/i18n/react";
import { HelpDialog } from "./help-dialog";

// Copy describes implemented sharing controls. Corporate hosting/retention claims
// require Standex approval; see docs/sales-feedback-validation.md.
export function ProjectPrivacyNotice() {
  useLocale();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return <div className="ss-privacy-notice">
    <span className="t-caption"><ShieldCheck size={18} aria-hidden="true" />{t("Partage protégé par votre accord")}</span>
    <button ref={trigger} type="button" className="t-caption" aria-haspopup="dialog" onClick={() => setOpen(true)}>{t("Comment mes données sont-elles protégées ?")}</button>
    <HelpDialog open={open} onOpenChange={setOpen} returnFocus={trigger} title={t("Vos données, vos choix de partage")} description={t("Voici ce que vous maîtrisez avant de transmettre votre projet à Standex.")}>
      <ul className="ss-privacy-details t-body">
        <li><strong>{t("Un accord pour ce projet")}</strong><p>{t("L’envoi nécessite votre accord explicite. Cet accord est lié au contenu relu ; une modification du projet nécessite un nouvel accord.")}</p></li>
        <li><strong>{t("Vos fichiers 3D restent sous votre contrôle")}</strong><p>{t("Importer un modèle dans l’atelier ne le partage pas automatiquement. Son transfert à l’équipe Standex fait l’objet d’un choix séparé.")}</p></li>
        <li><strong>{t("Un échange avec Standex")}</strong><p>{t("L’envoi transmet les informations du dossier aux équipes techniques et commerciales Standex pour étudier votre demande. Il ne publie pas votre projet sur une page publique.")}</p></li>
        <li><strong>{t("Un NDA si votre projet l’exige")}</strong><p>{t("Vous pouvez demander un accord de confidentialité avant l’envoi. Lorsque cette option est choisie, le transfert confidentiel reste bloqué jusqu’à la vérification d’un NDA en vigueur.")}</p></li>
      </ul>
      <p className="t-caption">{t("Pour des exigences particulières de confidentialité, de conservation ou d’hébergement, demandez une confirmation à votre interlocuteur Standex avant l’envoi.")}</p>
    </HelpDialog>
  </div>;
}
