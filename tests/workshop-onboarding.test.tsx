import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof document === "undefined") GlobalRegistrator.register({ url: "https://example.invalid/" });
import { afterEach, expect, spyOn, test } from "bun:test";
import { act, cleanup, fireEvent, render, within, waitFor } from "@testing-library/react";
import { useState } from "react";
const { WorkshopOnboarding, WORKSHOP_TOURS, tourStorageKey } = await import("../src/components/leadmagnet/workshop-onboarding");
const { MagneticEnvironmentFields } = await import("../src/components/leadmagnet/magnetic-environment-fields");
const { ProjectPrivacyNotice } = await import("../src/components/leadmagnet/project-privacy-notice");
import type { MagneticEnvironment } from "../src/lib/leadmagnet/magnetic-environment";
import { t, setLocale, LANGUAGES } from "../src/lib/i18n/core";
import { MAGNETIC_SOURCES } from "../src/lib/leadmagnet/magnetic-environment";
afterEach(() => { cleanup(); setLocale("fr"); });
const click = async (node: HTMLElement) => { await act(async () => { fireEvent.click(node); await new Promise(resolve => requestAnimationFrame(resolve)); }); };
test("camera guide highlights the full scene in a fixed portal and exposes gestures immediately", async () => {
  setLocale("fr"); localStorage.removeItem(tourStorageKey("sensor"));
  const previous = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  const view = render(<section className="mw"><button data-tour="play">Play</button><div className="mw-canvas">Scene</div><WorkshopOnboarding variant="sensor"/></section>);
  const scene = view.getByText("Scene");
  const rect = spyOn(scene,"getBoundingClientRect").mockReturnValue(new DOMRect(360,150,500,450));
  try {
    await view.findByRole("dialog");
    for(let i=0;i<3;i++) await click(view.getByRole("button",{name:"Suivant",exact:true}));
    await waitFor(() => expect(document.querySelector<HTMLElement>(".ss-coach-focus")?.style.height).toBe("450px"));
    expect(view.getByText("Molette : zoomer").closest("details")).toBeNull();
    expect(view.getByText("Ctrl + glisser : déplacer la vue").closest("details")).toBeNull();
    expect(document.querySelector(".ss-coach")?.getAttribute("data-side")).toBe("inside");
  } finally {rect.mockRestore(); document.body.style.overflow=previous;}
});

test("guide opens only when active, pauses playback, remembers being seen and can always reopen", async () => {
  setLocale("fr"); localStorage.removeItem(tourStorageKey("sensor")); localStorage.removeItem(tourStorageKey("model"));
  let pauses = 0;
  const view = render(<WorkshopOnboarding variant="sensor" active={false} onOpen={() => pauses++} />);
  expect(view.queryByRole("dialog")).toBeNull();
  view.rerender(<WorkshopOnboarding variant="sensor" active onOpen={() => pauses++} />);
  await waitFor(() => expect(view.getByRole("dialog", { name: "Lancer le mouvement" })).toBeTruthy());
  expect(pauses).toBe(1);
  await click(view.getByRole("button", { name: "Suivant", exact: true }));
  expect(view.getByRole("heading", { name: "Lire le circuit électrique" })).toBeTruthy();
  await click(view.getByRole("button", { name: "Précédent", exact: true }));
  expect(view.getByRole("heading", { name: "Lancer le mouvement" })).toBeTruthy();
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
  await waitFor(() => expect(again.getByRole("dialog", { name: "Choisir la pièce mobile" })).toBeTruthy());
  for (let i=0;i<3;i++) await click(again.getByRole("button", { name: "Suivant", exact: true }));
  await click(again.getByRole("button", { name: "À moi d’essayer" }));
  expect(again.queryByRole("dialog")).toBeNull();
  again.rerender(<WorkshopOnboarding variant="sensor" modelReady={false} />);
  again.rerender(<WorkshopOnboarding variant="sensor" modelReady />);
  expect(again.queryByRole("dialog")).toBeNull();
  await click(again.getByRole("button", { name: "Guide du modèle importé" }));
  expect(again.getByRole("dialog", { name: "Choisir la pièce mobile" })).toBeTruthy();
});

test("level guide has its own first-use flag and explains the actual cutaway controls", async () => {
  setLocale("fr"); localStorage.removeItem(tourStorageKey("level"));
  const view = render(<WorkshopOnboarding variant="level" />);
  await waitFor(() => expect(view.getByRole("dialog", { name: "Faire varier le liquide" })).toBeTruthy());
  for (let i=0;i<3;i++) await click(view.getByRole("button", { name: "Suivant", exact: true }));
  expect(view.getByText(/La vue en coupe garde son orientation/)).toBeTruthy();
  expect(view.queryByRole("button", { name: "Guide du modèle importé" })).toBeNull();
  await click(view.getByRole("button", { name: "Fermer le guide" }));
  await click(view.getByRole("button", { name: "Guide du configurateur" }));
  expect(view.getByRole("dialog")).toBeTruthy();
});

test("all guide steps and tactile instructions are available in every language", () => {
  for (const locale of LANGUAGES.filter(l => l.id !== "fr")) for (const steps of Object.values(WORKSHOP_TOURS)) for (const step of steps) {
    for (const text of [step.title, step.body].filter(Boolean) as string[]) expect(t(text, locale.id), `${locale.id}: ${text}`).not.toBe(text);
  }
});

test("tips follow real controls and allow trying the highlighted action", async () => {
  setLocale("en"); localStorage.removeItem(tourStorageKey("sensor"));
  let played = 0;
  const view = render(<section className="mw">
    <button data-tour="play" onClick={() => played++}>Play example</button>
    <div className="mw-circuit-ped">Circuit example</div>
    <WorkshopOnboarding variant="sensor" />
  </section>);
  const play = view.getByRole("button", { name: "Play example" });
  const circuit = view.getByText("Circuit example");
  const playRect = spyOn(play, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 100, 160, 44));
  const circuitRect = spyOn(circuit, "getBoundingClientRect").mockReturnValue(new DOMRect(200, 200, 100, 120));
  try {
    await waitFor(() => expect(document.querySelector<HTMLElement>(".ss-coach-focus")?.style.left).toBe("100px"));
    await click(play);
    expect(played).toBe(1);
    expect(view.getByRole("dialog", { name: "Start the movement" })).toBeTruthy();
    await click(view.getByRole("button", { name: "Next", exact: true }));
    await waitFor(() => expect(document.querySelector<HTMLElement>(".ss-coach-focus")?.style.left).toBe("200px"));
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: "Escape" }); });
    await waitFor(() => expect(view.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(view.getByRole("button", { name: "3D workshop guide" })));
  } finally { playRect.mockRestore(); circuitRect.mockRestore(); }
});

test("magnetic source labels include the English pump translation", () => {
  for (const label of Object.values(MAGNETIC_SOURCES)) expect(t(label, "en")).not.toBe(label);
  expect(t(MAGNETIC_SOURCES.pump, "en")).toBe("Pump");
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


for (const initiallyOpen of [false, true]) test(`Display guide opens the correct menu beside its options and preserves user choices: ${initiallyOpen}`, async () => {
  setLocale("fr"); localStorage.removeItem(tourStorageKey("sensor"));
  // Other integration files exercise phone widths in the shared DOM.
  const viewportKeys = ["innerWidth", "innerHeight", "visualViewport"] as const;
  const viewportDescriptors = viewportKeys.map(key => Object.getOwnPropertyDescriptor(window, key));
  Object.defineProperties(window, {
    innerWidth: { configurable: true, value: 1024 },
    innerHeight: { configurable: true, value: 720 },
    visualViewport: { configurable: true, value: undefined },
  });
  const view=render(<section className="mw">
    <details className="mw-model-orientation mw-display-menu"><summary>Orienter</summary><p>Rotation</p></details>
    <details data-tour="display" open={initiallyOpen}><summary>Affichage</summary><label><input type="checkbox"/>Nom du capteur</label></details>
    <WorkshopOnboarding variant="sensor"/>
  </section>);
  const display=view.getByText("Affichage").closest("details")!;
  const orientation=view.getByText("Orienter").closest("details")!;
  const rect=spyOn(display,"getBoundingClientRect").mockReturnValue(new DOMRect(700,150,240,340));
  try {
    await click(view.getByRole("button",{name:"Guide de l’atelier 3D"}));
    for(let i=0;i<4;i++) await click(view.getByRole("button",{name:"Suivant",exact:true}));
    expect(display.open).toBe(true);expect(orientation.open).toBe(false);
    await waitFor(()=>expect(document.querySelector<HTMLElement>(".ss-coach-focus")?.style.left).toBe("700px"));
    expect(document.querySelector<HTMLElement>(".ss-coach-focus")?.style.height).toBe("340px");
    const bubble=document.querySelector<HTMLElement>(".ss-coach")!;
    expect(bubble.getAttribute("data-side")).toBe("left");
    await click(view.getByRole("checkbox",{name:"Nom du capteur"}));
    await click(view.getByRole("button",{name:"Suivant",exact:true}));
    expect(display.open).toBe(initiallyOpen);
    expect((view.getByRole("checkbox",{name:"Nom du capteur",hidden:true}) as HTMLInputElement).checked).toBe(true);
  } finally {
    cleanup(); rect.mockRestore();
    viewportKeys.forEach((key, index) => {
      const descriptor = viewportDescriptors[index];
      if (descriptor) Object.defineProperty(window, key, descriptor);
      else delete (window as unknown as Record<string, unknown>)[key];
    });
  }
});
test("first-use memory also works when reading storage succeeds but writing is blocked", async () => {
  localStorage.removeItem(tourStorageKey("sensor"));
  const write = spyOn(localStorage, "setItem").mockImplementation(() => { throw new Error("Storage quota unavailable"); });
  try {
    const view = render(<WorkshopOnboarding variant="sensor" />);
    await waitFor(() => expect(view.getByRole("dialog")).toBeTruthy());
    await click(view.getByRole("button", { name: "Passer le guide" }));
    expect(view.queryByRole("dialog")).toBeNull();
    view.unmount();
    const again = render(<WorkshopOnboarding variant="sensor" />);
    expect(again.queryByRole("dialog")).toBeNull();
    await click(again.getByRole("button", { name: "Guide de l’atelier 3D" }));
    expect(again.getByRole("dialog")).toBeTruthy();
  } finally { write.mockRestore(); }
});
