import { useEffect, useState } from "react";
import { getLocale, t } from "@/lib/i18n/core";
import { useLocale } from "@/lib/i18n/react";
import { industryDisplayName } from "@/lib/leadmagnet/industry-labels";
import { INDUSTRIES, industryOwners } from "@/lib/leadmagnet/industries";
import { COUNTRY_CODES } from "@/lib/leadmagnet/sales-contact";
import { countryDisplayName } from "@/lib/leadmagnet/country-labels";
import type { SalesOverview } from "@/lib/leadmagnet/territories";
import { personFullName, type CrmPerson } from "@/lib/leadmagnet/crm";
import { changeIndustryResponsibility } from "@/lib/leadmagnet/territory-adapter";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export function IndustrySettings({
  person,
  people,
  data,
  busy,
  run,
}: {
  person: CrmPerson;
  people: CrmPerson[];
  data: SalesOverview;
  busy: boolean;
  run: (action: () => Promise<SalesOverview>) => Promise<void>;
}) {
  useLocale();
  const [country, setCountry] = useState("");
  const [industry, setIndustry] = useState("");
  const [review, setReview] = useState<{
    owners: string[];
    version: number;
    remove: boolean;
  } | null>(null);
  useEffect(() => setReview(null), [data]);
  const countryName = (c: string) => countryDisplayName(c, getLocale());
  const ownerName = (id: string | null) => {
    const p = people.find((p) => p.id === id);
    return p ? personFullName(p) : t("Responsable géographique");
  };
  const current = data.industries?.find((i) => i.country === country && i.industry === industry);
  const owners = industryOwners(current);
  const assigned = data.industries?.filter((i) => industryOwners(i).includes(person.id)) ?? [];
  const choices = COUNTRY_CODES.map((code) => ({ code, name: countryName(code) })).sort((a, b) =>
    a.name.localeCompare(b.name, getLocale()),
  );
  const selectClass = "t-body min-h-11 w-full rounded-[var(--r-sm)] bg-[var(--surface-sunken)] p-3";
  return (
    <section className="panel-block space-y-3" aria-label={t("Responsabilités par industrie")}>
      <h4 className="t-title-s">{t("Responsabilités par industrie")}</h4>
      <p className="t-body">
        {t(
          "Les spécialistes de l’industrie sont prioritaires. Si plusieurs sont déclarés, celui qui couvre la région du prospect est retenu ; sinon, le premier spécialiste reste le contact par défaut. Sans spécialiste, la géographie s’applique.",
        )}
      </p>
      <section className="space-y-3" aria-label={t("Responsabilités actives")}>
        <h5 className="t-title-s">{t("Responsabilités actives")}</h5>
        {assigned.length ? (
          <ul className="space-y-3">
            {assigned.map((i) => (
              <li
                key={i.country + i.industry}
                className="panel-block notice-success flex flex-wrap items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <p className="t-title-s">
                    {countryName(i.country)} · {industryDisplayName(i.industry)}
                  </p>
                  <p className="t-body">{t("Spécialiste déclaré dans ce pays")}</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() => {
                    setCountry(i.country);
                    setIndustry(i.industry);
                    setReview(null);
                  }}
                >
                  {t("Modifier")}
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="notice-info t-body">
            {t("Aucune responsabilité par industrie. La répartition géographique s’applique.")}
          </p>
        )}
      </section>
      <div className="space-y-3 pt-3">
        <h5 className="t-title-s">{t("Configurer une responsabilité")}</h5>
        <Label className="t-body" htmlFor={"industry-country-" + person.id}>
          {t("Pays de l’industrie")}
        </Label>
        <select
          id={"industry-country-" + person.id}
          className={selectClass}
          value={country}
          disabled={busy}
          onChange={(e) => {
            setCountry(e.target.value);
            setReview(null);
          }}
        >
          <option value="">{t("Pays à gérer")}</option>
          {choices.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>
        <Label className="t-body" htmlFor={"industry-choice-" + person.id}>
          {t("Industrie")}
        </Label>
        <select
          id={"industry-choice-" + person.id}
          className={selectClass}
          value={industry}
          disabled={busy}
          onChange={(e) => {
            setIndustry(e.target.value);
            setReview(null);
          }}
        >
          <option value="">{t("Choisir une industrie")}</option>
          {INDUSTRIES.map((i) => (
            <option key={i} value={i}>
              {industryDisplayName(i)}
            </option>
          ))}
        </select>
        {country && industry ? (
          <>
            {owners.includes(person.id) ? (
              <p role="status" className="notice-success t-body">
                {t(
                  "Cette responsabilité est déjà attribuée à {0}. Vous n’avez rien à enregistrer.",
                ).replace("{0}", personFullName(person))}
              </p>
            ) : (
              <p className="t-body">
                {t("Responsable actuel")} : {owners.length ? owners.map(ownerName).join(", ") : ownerName(null)}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {!owners.includes(person.id) ? (
                <Button
                  disabled={busy}
                  onClick={() =>
                    setReview({
                      owners,
                      version: current?.version ?? 0,
                      remove: false,
                    })
                  }
                >
                  {t("Attribuer cette industrie")}
                </Button>
              ) : null}
              {owners.includes(person.id) ? (
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() =>
                    setReview({ owners, version: current!.version, remove: true })
                  }
                >
                  {t("Retirer cette responsabilité")}
                </Button>
              ) : null}
            </div>
          </>
        ) : null}
        {review ? (
          <div
            className="panel-block notice-warning space-y-3"
            role="region"
            aria-label={t("Vérifier la responsabilité")}
          >
            <p className="t-body">
              <strong>
                {countryName(country)} · {industryDisplayName(industry)}
              </strong>
            </p>
            <p className="t-body">
              {t("Responsable actuel")} : {review.owners.length ? review.owners.map(ownerName).join(", ") : ownerName(null)}
              <br />
              {t("Après validation")} :{" "}
              {(review.remove ? review.owners.filter(id => id !== person.id) : [...review.owners, person.id]).map(ownerName).join(", ") || t("Responsable géographique")}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                disabled={busy}
                onClick={() => {
                  const pending = review;
                  setReview(null);
                  void run(() =>
                    changeIndustryResponsibility(
                      country,
                      industry,
                      person.id,
                      pending.remove,
                      pending.version,
                    ),
                  );
                }}
              >
                {t("Confirmer cette responsabilité")}
              </Button>
              <Button variant="outline" disabled={busy} onClick={() => setReview(null)}>
                {t("Annuler")}
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
