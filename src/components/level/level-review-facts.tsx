import type { DesignDossier } from "@/lib/leadmagnet/dossier";
import { levelProjectFacts, levelTechnicalFacts } from "@/lib/level/dossier";
import { t } from "@/lib/i18n/core";
import { Textarea } from "@/components/ui/textarea";
import { useId } from "react";

/** The same facts feed the screen and the complete project PDF. */
export function LevelReviewFacts({dossier,technical=false,onEdit,onCustomizationChange}:{dossier:DesignDossier;technical?:boolean;onEdit?:(()=>void)|undefined;onCustomizationChange?:((value:string)=>void)|undefined}) {
  const rows=technical?levelTechnicalFacts(dossier,t):levelProjectFacts(dossier.levelStudy!,t);
  const custom = technical && !!dossier.levelStudy?.customRequest;
  const notesId=useId();
  return <section className="panel-block-lg">
    <h3 className="t-title-m">{t(custom?"Votre demande de personnalisation":technical?"Configuration technique":"Votre projet")}</h3>
    {custom ? <p className="notice-info t-body mt-3">{t("Votre besoin sera étudié avec Standex. Aucun modèle du catalogue n’est retenu à ce stade.")}</p> : null}
    {custom && onCustomizationChange ? <div className="grid gap-2 mt-4"><label htmlFor={notesId} className="t-body font-semibold">{t("Adaptations souhaitées")}</label><Textarea id={notesId} aria-describedby={notesId+"-hint"} value={dossier.levelStudy!.configuration.customDescription} onChange={event=>onCustomizationChange(event.target.value)} placeholder={t("Forme, accès, dimensions à respecter…")}/><p id={notesId+"-hint"} className="t-caption">{t("Facultatif : vous pourrez préciser ces points avec Standex.")}</p></div> : null}
    <dl className="review-facts mt-3">{rows.filter(([label])=>!custom || !onCustomizationChange || label!==t("Adaptations souhaitées")).map(([label,value])=><div className="review-fact" key={label}><dt className="review-fact-label">{label}</dt><dd className="t-body">{value}</dd></div>)}</dl>
    {onEdit?<button type="button" className="text-link mt-3 min-h-11" onClick={onEdit}>{t(technical?"Modifier la configuration":"Modifier le besoin")}</button>:null}
  </section>;
}
