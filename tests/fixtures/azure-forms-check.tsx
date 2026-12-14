import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof document === "undefined")
  GlobalRegistrator.register({ url: "https://example.invalid/" });
import { expect } from "bun:test";
function test(_name: string, run: () => void) {
  run();
  cleanup();
  setLocale("fr");
}
const { cleanup, fireEvent, render, within } = await import("@testing-library/react");
import { useState } from "react";
import { ProjectContextFields } from "../../src/components/leadmagnet/project-context-fields";
import { ProjectContactFields } from "../../src/components/leadmagnet/project-contact-fields";
import { CustomCableLength } from "../../src/components/leadmagnet/custom-cable-length";
import { createDossier } from "../../src/lib/leadmagnet/dossier";
import { setLocale } from "../../src/lib/i18n/core";

test("les deux parcours montés ensemble gardent leurs propres libellés", () => {
  setLocale("fr");
  const business = createDossier().business;
  const fields = () => (
    <>
      <ProjectContextFields business={business} onChange={() => {}} onInvalid={() => {}} />
      <ProjectContactFields business={business} onChange={() => {}} />
    </>
  );
  const view = render(
    <>
      <div hidden>{fields()}</div>
      <section aria-label="Niveau">{fields()}</section>
    </>,
  );
  const level = within(view.getByRole("region", { name: "Niveau" }));
  for (const label of [
    "Volume annuel de capteurs",
    "Phase du projet",
    "Date de lancement série",
    "Échantillons utiles avant",
    "Durée de série (années)",
  ]) {
    expect(level.getByLabelText(label).closest("section")).not.toBeNull();
  }
  for (const label of [/Industrie/, /Pays du site/, /Ville du site/])
    expect(level.getByLabelText(label).closest("section")).not.toBeNull();
  const controls = [...view.container.querySelectorAll("input[id],select[id]")];
  expect(new Set(controls.map((control) => control.id)).size).toBe(controls.length);
});
test("le câble refusé reste visible, puis une virgule valide est convertie en mm", () => {
  const saved: (number | null)[] = [];
  function Form() {
    const [value, setValue] = useState<number | null>(null);
    return (
      <CustomCableLength
        value={value}
        onChange={(next) => {
          saved.push(next);
          setValue(next);
        }}
      />
    );
  }
  const view = render(<Form />);
  const input = view.getByLabelText("Longueur sur mesure (cm)") as HTMLInputElement;
  fireEvent.change(input, { target: { value: "-20" } });
  expect(input.value).toBe("-20");
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(view.getByRole("alert").textContent).toContain("pas enregistrée");
  expect(saved.at(-1)).toBeNull();
  fireEvent.change(input, { target: { value: "20,5" } });
  expect(saved.at(-1)).toBe(205);
  expect(view.queryByRole("alert")).toBeNull();
});
