import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof document === "undefined") GlobalRegistrator.register({ url: "https://example.invalid/" });
import { afterEach, expect, mock, test } from "bun:test";
import { act, cleanup, fireEvent, render, within } from "@testing-library/react";
import { useState } from "react";
import { setLocale } from "../src/lib/i18n/core";
import { WorkspacePanel } from "../src/components/leadmagnet/workspace-panel";

// Only GPU rendering is replaced; journey state, buttons and host callbacks are real.
mock.module("../src/components/level/level-scene", () => ({ default: () => <div data-testid="level-scene" /> }));
const { DesignSpace } = await import("../src/components/leadmagnet/design-space");
const matchMedia = window.matchMedia;
afterEach(() => { cleanup(); setLocale("fr"); window.matchMedia = matchMedia; });

function Host() {
  const [visible, setVisible] = useState(false);
  const [start, setStart] = useState(0);
  const [account, setAccount] = useState(0);
  return <>
    <div hidden={visible}>
      <h1>Accueil test</h1>
      <button onClick={() => { setVisible(true); setStart(n => n + 1); }}>Start test</button>
      <button onClick={() => setVisible(true)}>Reprendre test</button>
      <button onClick={() => setAccount(n => n + 1)}>Compte test</button>
    </div>
    <DesignSpace chrome="embedded" visible={visible} detectionChoiceRequest={start} accountRequest={account}
      onGoHome={() => setVisible(false)} onWorkspaceOpen={() => setVisible(true)} />
  </>;
}
async function click(view: ReturnType<typeof render>, name: string) {
  await act(async () => fireEvent.click(await view.findByRole("button", { name, exact: true })));
}
async function start(view: ReturnType<typeof render>) {
  await click(view, "Start test");
  expect(await view.findByRole("heading", { name: "Que souhaitez-vous détecter ?" })).toBeTruthy();
}
async function changeInput(element: HTMLElement, value: string) {
  const key = Object.keys(element).find(key => key.startsWith("__reactProps$"))!;
  await act(async () => {
    (element as HTMLTextAreaElement).value = value;
    (element as any)[key].onChange({ target: element });
  });
}

for (const exit of ["close", "escape"] as const) test(`Start → choice → ${exit} returns home; Resume and a new Start retain the correct journey`, async () => {
  window.matchMedia = query => {
    const result = matchMedia.call(window, query);
    if (query === "(min-width: 768px) and (pointer: fine)") Object.defineProperty(result, "matches", { value: true, configurable: true });
    return result;
  };
  setLocale("fr"); const view = render(<Host />);
  await start(view);
  if (exit === "close") await click(view, "Fermer");
  else await act(async () => fireEvent.keyDown(document.body, { key: "Escape" }));
  expect(view.getByRole("heading", { name: "Accueil test" })).toBeTruthy();
  expect(view.queryByRole("region", { name: "Types de capteurs" })).toBeNull();
  expect(Boolean(view.getByRole("navigation", { name: "Progression" }).closest(".hidden"))).toBe(true);
  await click(view, "Reprendre test");
  expect(await view.findByRole("heading", { name: "Que souhaitez-vous détecter ?" })).toBeTruthy();
  expect(document.activeElement?.closest('[aria-label="Types de capteurs"]')).toBeTruthy();
  await click(view, "Configurer un capteur de niveau");
  const purpose = await view.findByLabelText("Votre application");
  await changeInput(purpose, "Surveiller une cuve d’eau");
  await click(view, "Fermer");
  await click(view, "Reprendre test");
  expect(view.getByLabelText("Votre application")).toHaveProperty("value", "Surveiller une cuve d’eau");
  await click(view, "Fermer");
  await start(view);
  await click(view, "Configurer un capteur de position");
  expect(view.queryByRole("region", { name: "Types de capteurs" })).toBeNull();
  expect(view.getByRole("navigation", { name: "Progression" })).toBeTruthy();
  await click(view, "Revenir à l'accueil Standex DETECT");
  await start(view);
  await click(view, "Configurer un capteur de niveau");
  expect(view.getByLabelText("Votre application")).toHaveProperty("value", "Surveiller une cuve d’eau");
});

test("closing the level configurator returns home; Resume restores it, while Back stays in level", async () => {
  setLocale("fr"); const view = render(<Host />);
  await start(view); await click(view, "Configurer un capteur de niveau");
  await click(view, "2. Configuration");
  expect(within(view.getByRole("region", { name: "Types de capteurs" })).getByRole("heading", { name: "Configuration", exact: true, level: 2 })).toBeTruthy();
  await click(view, "Fermer");
  expect(view.getByRole("heading", { name: "Accueil test" })).toBeTruthy();
  await click(view, "Reprendre test");
  expect(within(view.getByRole("region", { name: "Types de capteurs" })).getByRole("heading", { name: "Configuration", exact: true, level: 2 })).toBeTruthy();
  await click(view, "Retour à mon besoin");
  expect(view.getByLabelText("Votre application")).toBeTruthy();
  await click(view, "Types de capteurs");
  expect(view.getByRole("heading", { name: "Que souhaitez-vous détecter ?" })).toBeTruthy();
});

test("New project from the home account opens a fresh choice, not the suspended level answers", async () => {
  setLocale("fr"); const view = render(<Host />);
  await start(view); await click(view, "Configurer un capteur de niveau");
  await changeInput(view.getByLabelText("Votre application"), "Ancienne cuve");
  await click(view, "Fermer"); await click(view, "Compte test");
  const account = await view.findByRole("region", { name: "Mon espace" });
  await act(async () => fireEvent.click(within(account).getByRole("button", { name: "Nouveau projet", exact: true })));
  expect(await view.findByRole("heading", { name: "Que souhaitez-vous détecter ?" })).toBeTruthy();
  expect(view.queryByRole("region", { name: "Mon espace" })).toBeNull();
  await click(view, "Configurer un capteur de niveau");
  expect(view.getByLabelText("Votre application")).toHaveProperty("value", "");
});

test("Escape closes only the top panel and keeps the background scroll locked until the last close", async () => {
  setLocale("fr"); document.body.style.overflow = "auto";
  function Panels() {
    const [outer, setOuter] = useState(true), [inner, setInner] = useState(false);
    return <><WorkspacePanel title="Parcours test" open={outer} onOpenChange={setOuter}>
      <button onClick={() => setInner(true)}>Documents test</button>
    </WorkspacePanel><WorkspacePanel title="Documents test" open={inner} onOpenChange={setInner}><p>Document</p></WorkspacePanel></>;
  }
  const view = render(<Panels />);
  await click(view, "Documents test");
  await act(async () => fireEvent.keyDown(document.body, { key: "Escape" }));
  expect(view.queryByRole("region", { name: "Documents test" })).toBeNull();
  expect(view.getByRole("region", { name: "Parcours test" })).toBeTruthy();
  expect(document.body.style.overflow).toBe("hidden");
  await act(async () => fireEvent.keyDown(document.body, { key: "Escape" }));
  expect(view.queryByRole("region", { name: "Parcours test" })).toBeNull();
  expect(document.body.style.overflow).toBe("auto");
});
