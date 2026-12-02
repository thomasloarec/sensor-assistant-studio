import { useId, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n/core";
import { useLocale } from "@/lib/i18n/react";
import { MAGNETIC_SOURCES, MAGNETIC_REVIEW_NOTE, type MagneticEnvironment, type MagneticSourceKind } from "@/lib/leadmagnet/magnetic-environment";

function Distance({ value, onChange }: { value: number | null; onChange: (value: number | null) => void }) {
  const [draft, setDraft] = useState(value === null ? "" : String(value));
  const id = useId();
  const number = Number(draft.replace(",", "."));
  const invalid = draft.trim() !== "" && (!/^\d+(?:[.,]\d*)?$/.test(draft.trim()) || !Number.isFinite(number) || number < 0);
  return <label className="grid gap-2 t-body" htmlFor={id}>
    {t("Distance minimale au capteur")} (mm)
    <Input className="bg-[var(--surface)]" id={id} inputMode="decimal" value={draft} placeholder={t("Inconnue pour le moment")} aria-invalid={invalid} aria-describedby={`${id}-help`}
      onChange={event => {
        const text = event.target.value; setDraft(text);
        const n = Number(text.replace(",", "."));
        onChange(text.trim() && /^\d+(?:[.,]\d*)?$/.test(text.trim()) && Number.isFinite(n) && n >= 0 ? n : null);
      }} />
    <span id={`${id}-help`} className={invalid ? "t-caption text-destructive" : "t-caption"} role={invalid ? "alert" : undefined}>
      {t(invalid ? "Saisissez une distance positive ou nulle en mm, ou laissez le champ vide." : "Distance la plus courte pendant le mouvement. 0 mm = contact ; vide = inconnue.")}
    </span>
  </label>;
}

export function MagneticEnvironmentFields({ value, onChange }: { value?: MagneticEnvironment | null | undefined; onChange: (value: MagneticEnvironment) => void }) {
  useLocale();
  const id = useId();
  const [rowEpoch, setRowEpoch] = useState(0);
  const environment = value ?? { present: false, sources: [] };
  const changeSource = (index: number, patch: Partial<MagneticEnvironment["sources"][number]>) => onChange({ ...environment, sources: environment.sources.map((s, i) => i === index ? { ...s, ...patch } : s) });
  return <section className="magnetic-environment mt-5 space-y-4" aria-label={t("Environnement magnétique")}>
    <label className="t-body flex min-h-11 cursor-pointer items-center gap-3">
      <Checkbox checked={environment.present} aria-controls={id} onCheckedChange={present => onChange({ ...environment, present: present === true })} />
      <span>{t("Des sources de champ magnétique ou des matériaux magnétiques sont proches du capteur.")}</span>
    </label>
    {environment.present ? <div id={id} className="space-y-4">
      <p className="t-caption">{t("Ajoutez chaque source et sa distance au capteur. Tous les métaux ne sont pas magnétiques ; si vous avez un doute, précisez le matériau.")}</p>
      {environment.sources.map((source, index) => <div key={`${rowEpoch}-${index}-${source.kind}`} role="group" aria-labelledby={`${id}-source-${index}`} className="magnetic-source space-y-3">
        <h3 id={`${id}-source-${index}`} className="t-body font-semibold">{index + 1}. {t(MAGNETIC_SOURCES[source.kind])}</h3>
        <Distance value={source.distanceMm} onChange={distanceMm => changeSource(index, { distanceMm })} />
        <label className="grid gap-2 t-body">{t("Précisions (facultatif)")}<Input className="bg-[var(--surface)]" maxLength={1000} value={source.description} onChange={e => changeSource(index, { description: e.target.value })} /></label>
        <Button type="button" variant="secondary" onClick={() => { setRowEpoch(e => e + 1); onChange({ ...environment, sources: environment.sources.filter((_, i) => i !== index) }); }}>{t("Retirer cette source")}</Button>
      </div>)}
      <div className="flex flex-wrap gap-2" role="group" aria-label={t("Ajouter une source")}>
        {(Object.entries(MAGNETIC_SOURCES) as [MagneticSourceKind, string][]).map(([kind, label]) => <Button key={kind} type="button" variant="secondary" className="h-auto whitespace-normal text-left" disabled={environment.sources.length >= 30} onClick={() => onChange({ present: true, sources: [...environment.sources, { kind, distanceMm: null, description: "" }] })}>+ {t(label)}</Button>)}
      </div>
      <p className="t-caption">{t(MAGNETIC_REVIEW_NOTE)}</p>
    </div> : null}
  </section>;
}
