import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof document === "undefined") GlobalRegistrator.register({ url: "https://example.invalid/" });
import { afterEach, expect, spyOn, test } from "bun:test";
import { act, cleanup, fireEvent, render, within } from "@testing-library/react";
import { useState } from "react";
const { WorkshopOnboarding, WORKSHOP_TOURS, tourStorageKey } = await import("../src/components/leadmagnet/workshop-onboarding");
const { MagneticEnvironmentFields } = await import("../src/components/leadmagnet/magnetic-environment-fields");
const { ProjectPrivacyNotice } = await import("../src/components/leadmagnet/project-privacy-notice");
import type { MagneticEnvironment } from "../src/lib/leadmagnet/magnetic-environment";
import { t, setLocale, LANGUAGES } from "../src/lib/i18n/core";
afterEach(() => { cleanup(); setLocale("fr"); });
const click = async (node: HTMLElement) => { await act(async () => fireEvent.click(node)); };

test("guide opens only when active, pauses playback, remembers being seen and can always reopen", async () => {
  setLocale("fr"); localStorage.removeItem(tourStorageKey("sensor")); localStorage.removeItem(tourStorageKey("model"));
  let pauses = 0;
  const view = render(<WorkshopOnboarding variant="sensor" active={false} onOpen={() => pauses++} />);
  expect(view.queryByRole("dialog")).toBeNull();
  view.rerender(<WorkshopOnboarding variant="sensor" active onOpen={() => pauses++} />);
  expect(view.getByRole("dialog", { name: "Bien démarrer dans l’atelier 3D" })).toBeTruthy();
  expect(pauses).toBe(1);
  await click(view.getByRole("button", { name: "Suivant", exact: true }));
  expect(view.getByRole("heading", { name: "Choisir ce qui est visible" })).toBeTruthy();
  await click(view.getByRole("button", { name: "Précédent", exact: true }));
  expect(view.getByRole("heading", { name: "Explorer la vue 3D" })).toBeTruthy();
  await click(view.getByRole("button", { name: "Passer le guide" }));
  expect(view.queryByRole("dialog")).toBeNull();
  expect(localStorage.getItem(tourStorageKey("sensor"))).toBe("seen");
  view.unmount();
  const again = render(<WorkshopOnboarding variant="sensor" />);
  expect(again.queryByRole("dialog")).toBeNull();
  await click(again.getByRole("button", { name: "Guide de l’atelier 3D" }));
  expect(again.getByRole("dialog")).toBeTruthy();
  await click(again.getByRole("button", { name: "Fermer le guide" }));
  again.rerender(<WorkshopOnboarding variant="sensor" modelReady />);
  expect(again.getByRole("dialog", { name: "Votre modèle en 4 étapes" })).toBeTruthy();
  await click(again.getByRole("button", { name: "4. Essayer le montage" }));
  await click(again.getByRole("button", { name: "À moi d’essayer" }));
  expect(again.queryByRole("dialog")).toBeNull();
  again.rerender(<WorkshopOnboarding variant="sensor" modelReady={false} />);
  again.rerender(<WorkshopOnboarding variant="sensor" modelReady />);
  expect(again.queryByRole("dialog")).toBeNull();
  await click(again.getByRole("button", { name: "Guide du modèle importé" }));
  expect(again.getByRole("dialog", { name: "Votre modèle en 4 étapes" })).toBeTruthy();
});

test("level guide has its own first-use flag and explains the actual cutaway controls", async () => {
  setLocale("fr"); localStorage.removeItem(tourStorageKey("level"));
  const view = render(<WorkshopOnboarding variant="level" />);
  expect(view.getByRole("dialog", { name: "Bien démarrer avec le niveau" })).toBeTruthy();
  expect(view.getByText(/Cette vue garde son orientation/)).toBeTruthy();
  expect(view.queryByRole("button", { name: "Guide du modèle importé" })).toBeNull();
  await click(view.getByRole("button", { name: "Fermer le guide" }));
  await click(view.getByRole("button", { name: "Guide du configurateur" }));
  expect(view.getByRole("dialog")).toBeTruthy();
});

test("all guide steps and tactile instructions are available in every language", () => {
  for (const locale of LANGUAGES.filter(l => l.id !== "fr")) for (const steps of Object.values(WORKSHOP_TOURS)) for (const step of steps) {
    for (const text of [step.title, step.body, step.touch].filter(Boolean) as string[]) expect(t(text, locale.id), `${locale.id}: ${text}`).not.toBe(text);
  }
});

test("magnetic source editing preserves separate distances, invalid values never become zero, removing a duplicate keeps the correct input", async () => {
  setLocale("fr"); let latest: MagneticEnvironment | undefined;
  function Form() { const [value, setValue] = useState<MagneticEnvironment>({ present: false, sources: [] }); latest = value; return <MagneticEnvironmentFields value={value} onChange={setValue} />; }
  const view = render(<Form />);
  await click(view.getByRole("checkbox"));
  await click(view.getByRole("button", { name: "+ Moteur électrique" }));
  await click(view.getByRole("button", { name: "+ Moteur électrique" }));
  const update = async (node: HTMLElement, value: string) => {
    const key = Object.keys(node).find(key => key.startsWith("__reactProps$"))!;
    await act(async () => { (node as HTMLInputElement).value = value; (node as any)[key].onChange({ target: node }); });
  };
  const distances = view.getAllByLabelText(/Distance minimale au capteur/);
  await update(distances[0]!, "12,5"); await update(distances[1]!, "250");
  expect(latest!.sources.map(s => s.distanceMm)).toEqual([12.5, 250]);
  await click(view.getAllByRole("button", { name: "Retirer cette source" })[0]!);
  expect((view.getByLabelText(/Distance minimale au capteur/) as HTMLInputElement).value).toBe("250");
  await update(view.getByLabelText(/Distance minimale au capteur/), "-2");
  expect(view.getByRole("alert")).toBeTruthy(); expect(latest!.sources[0]!.distanceMm).toBeNull();
  await update(view.getByLabelText(/Distance minimale au capteur/), "0");
  expect(latest!.sources[0]!.distanceMm).toBe(0);
  await click(view.getByRole("checkbox")); expect(latest!.present).toBe(false); expect(latest!.sources).toHaveLength(1);
});

test("privacy badge opens concrete sharing controls without invented security certification", async () => {
  setLocale("fr"); const view = render(<ProjectPrivacyNotice />);
  await click(view.getByRole("button", { name: "Comment mes données sont-elles protégées ?" }));
  const dialog = view.getByRole("dialog", { name: "Vos données, vos choix de partage" });
  expect(within(dialog).getByText(/Son transfert à l’équipe Standex/)).toBeTruthy();
  expect(dialog.textContent).not.toMatch(/ISO 27001|100 %|AES|GDPR|RGPD/);
  await click(within(dialog).getByRole("button", { name: "Fermer le guide" })); expect(view.queryByRole("dialog")).toBeNull();
});

test("first-use memory also works when reading storage succeeds but writing is blocked", async () => {
  localStorage.removeItem(tourStorageKey("sensor"));
  const write = spyOn(localStorage, "setItem").mockImplementation(() => { throw new Error("Storage quota unavailable"); });
  try {
    const view = render(<WorkshopOnboarding variant="sensor" />);
    expect(view.getByRole("dialog")).toBeTruthy();
    await click(view.getByRole("button", { name: "Passer le guide" }));
    expect(view.queryByRole("dialog")).toBeNull();
    view.unmount();
    const again = render(<WorkshopOnboarding variant="sensor" />);
    expect(again.queryByRole("dialog")).toBeNull();
    await click(again.getByRole("button", { name: "Guide de l’atelier 3D" }));
    expect(again.getByRole("dialog")).toBeTruthy();
  } finally { write.mockRestore(); }
});
