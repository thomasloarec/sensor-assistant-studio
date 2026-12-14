import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { customLengthMm } from "@/lib/leadmagnet/cable-options";
import { t } from "@/lib/i18n/core";
import { useLocale } from "@/lib/i18n/react";

/** Keep rejected input visible, but never export it as a valid cable length. */
export function CustomCableLength({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (millimetres: number | null) => void;
}) {
  useLocale();
  const id = useId();
  const [draft, setDraft] = useState<{ value: number | null; raw: string } | null>(null);
  const raw = draft?.value === value ? draft.raw : value === null ? "" : String(value / 10);
  const invalid = raw.trim() !== "" && customLengthMm(raw) === null;
  return (
    <div className="mt-3">
      <Label htmlFor={id}>{t("Longueur sur mesure (cm)")}</Label>
      <Input
        id={id}
        inputMode="decimal"
        value={raw}
        aria-invalid={invalid}
        aria-describedby={invalid ? id + "-error" : undefined}
        onChange={(event) => {
          const next = customLengthMm(event.target.value);
          setDraft({ value: next, raw: event.target.value });
          onChange(next);
        }}
      />
      {invalid ? (
        <p id={id + "-error"} role="alert" className="notice-warning t-body">
          {t(
            "Indiquez une longueur supérieure à 0 et inférieure ou égale à 10 000 cm. Cette valeur n’est pas enregistrée.",
          )}
        </p>
      ) : null}
    </div>
  );
}
