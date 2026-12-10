import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof document === "undefined") GlobalRegistrator.register({url: "https://example.invalid/"});
import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { setLocale } from "../src/lib/i18n/core";
import type { HelpAnswer, HelpInput } from "../src/lib/standex/workshop-help";
let send: (input: HelpInput, signal: AbortSignal) => Promise<HelpAnswer> = async () => ({answer: "Ctrl + glisser", sources: ["view"]});
mock.module("../src/lib/standex/workshop-help-client", () => ({requestWorkshopHelp: (input: HelpInput, signal: AbortSignal) => send(input, signal)}));
const { WorkshopHelp } = await import("../src/components/standex/workshop/workshop-help");
const { WorkshopOnboarding, tourStorageKey } = await import("../src/components/leadmagnet/workshop-onboarding");
afterEach(() => {cleanup(); setLocale("fr");});
const click = async (node: HTMLElement) => {await act(async () => {fireEvent.click(node); await new Promise(resolve => requestAnimationFrame(resolve));});};

test("help sends only on explicit submit and links its grounded response to a guide step", async () => {
  setLocale("fr"); const calls: HelpInput[] = [], guides: unknown[][] = [];
  send = async input => {calls.push(input); return {answer: "Ctrl + glisser", sources: ["view"]};};
  const view = render(<WorkshopHelp active modelLoaded externalAllowed triggerRef={createRef()} onGuide={(...args) => guides.push(args)}/>);
  await click(view.getByRole("button", {name: "Aide de l’atelier"}));
  await click(view.getByRole("button", {name: "Comment déplacer la vue ?"}));
  expect(calls).toHaveLength(0);
  await click(view.getByRole("button", {name: "Envoyer la question"}));
  expect(await view.findByText("Ctrl + glisser")).toBeTruthy();
  expect(calls).toEqual([{question: "Comment déplacer la vue ?", locale: "fr", history: [], modelLoaded: true, consent: true, nda: false}]);
  await click(view.getByRole("button", {name: "Explorer la vue 3D"}));
  expect(guides).toEqual([["sensor", 3]]); expect(view.queryByRole("dialog")).toBeNull();
});

test("closing help aborts a pending request and ignores a late answer", async () => {
  setLocale("fr"); let signal: AbortSignal | undefined, finish!: (value: HelpAnswer) => void;
  send = async (_input, s) => {signal = s; return new Promise(resolve => {finish = resolve;});};
  const view = render(<WorkshopHelp active modelLoaded externalAllowed triggerRef={createRef()} onGuide={() => {}}/>);
  await click(view.getByRole("button", {name: "Aide de l’atelier"}));
  await act(async () => {
    const field = view.getByRole("textbox");
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(field, "How do I save?");
    // React DOM can be loaded before Happy DOM by another suite. Use the same
    // rendered-handler adapter as questionnaire-render and level-journey.
    const key = Object.keys(field).find(k => k.startsWith("__reactProps$"))!;
    (field as unknown as Record<string, {onChange: (event: {target: HTMLElement}) => void}>)[key]!.onChange({target: field});
  });
  await click(view.getByRole("button", {name: "Envoyer la question"}));
  await click(view.getByRole("button", {name: "Fermer l’aide"})); expect(signal?.aborted).toBe(true);
  await act(async () => finish({answer: "Late reply", sources: ["save"]}));
  await click(view.getByRole("button", {name: "Aide de l’atelier"})); expect(view.queryByText("Late reply")).toBeNull(); expect((view.getByRole("textbox") as HTMLTextAreaElement).value).toBe("How do I save?");
});

test("confidential projects retain the guide but cannot send an external question", async () => {
  setLocale("fr"); let calls = 0, guided = false; send = async () => {calls++; throw Error("must not send");};
  const view = render(<WorkshopHelp active modelLoaded externalAllowed={false} triggerRef={createRef()} onGuide={() => {guided = true;}}/>);
  await click(view.getByRole("button", {name: "Aide de l’atelier"}));
  expect((view.getByRole("textbox") as HTMLTextAreaElement).disabled).toBe(true);
  expect((view.getByRole("button", {name: "Envoyer la question"}) as HTMLButtonElement).disabled).toBe(true);
  await click(view.getByRole("button", {name: "Revoir le guide"})); expect(guided).toBe(true); expect(calls).toBe(0);
});

test("a long answer starts at its beginning, reopening preserves reading and clearing resets it", async () => {
  setLocale("fr");
  send = async () => ({answer: "Début de la réponse.\n" + "Explication longue.\n".repeat(60), sources: []});
  const rectangles = spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function(this: HTMLElement) {
    if (this.getAttribute("role") === "log") return new DOMRect(0, 100, 320, 220);
    if (this.dataset["role"] === "assistant") {
      const log = this.closest('[role="log"]') as HTMLElement;
      return new DOMRect(0, 600 - log.scrollTop, 320, 1500);
    }
    return new DOMRect();
  });
  try {
    const view = render(<WorkshopHelp active modelLoaded={false} externalAllowed triggerRef={createRef()} onGuide={() => {}}/>);
    await click(view.getByRole("button", {name: "Aide de l’atelier"}));
    await click(view.getByRole("button", {name: "Comment déplacer la vue ?"}));
    await click(view.getByRole("button", {name: "Envoyer la question"}));
    const log = view.getByRole("log");
    const reply = log.querySelector<HTMLElement>('[data-role="assistant"]')!;
    expect(reply.getBoundingClientRect().top).toBe(log.getBoundingClientRect().top);
    log.scrollTop = 740; fireEvent.scroll(log);
    await click(view.getByRole("button", {name: "Fermer l’aide"}));
    await click(view.getByRole("button", {name: "Aide de l’atelier"}));
    expect(view.getByRole("log").scrollTop).toBe(740);
    await click(view.getByRole("button", {name: "Effacer la conversation"}));
    expect(view.getByRole("log").scrollTop).toBe(0);
  } finally {rectangles.mockRestore();}
});

test("one help launcher replays the combined guide and returns focus to the same button", async () => {
  setLocale("fr"); localStorage.setItem(tourStorageKey("sensor"), "seen"); localStorage.setItem(tourStorageKey("model"), "seen");
  const view = render(<section className="mw"><aside className="mw-reading-panel"><WorkshopOnboarding variant="sensor" modelReady renderLauncher={(show, triggerRef) => <WorkshopHelp active modelLoaded externalAllowed triggerRef={triggerRef} onGuide={show}/>}/></aside></section>);
  expect(view.queryByRole("button", {name: "Guide de l’atelier 3D"})).toBeNull(); expect(view.queryByRole("button", {name: "Guide du modèle importé"})).toBeNull();
  const button = view.getByRole("button", {name: "Aide de l’atelier"}); await click(button); await click(view.getByRole("button", {name: "Revoir le guide"}));
  expect(view.getByText("1 / 12", {exact: false})).toBeTruthy();
  for (let i=0;i<7;i++) await click(view.getByRole("button", {name: "Suivant", exact: true}));
  expect(view.getByRole("heading", {name: "Choisir la pièce mobile"})).toBeTruthy();
  await click(view.getByRole("button", {name: "Fermer le guide"})); await waitFor(() => expect(document.activeElement === button).toBe(true));
});

test("closing the combined first-use guide does not open a second model guide", async () => {
  setLocale("fr"); localStorage.removeItem(tourStorageKey("sensor")); localStorage.removeItem(tourStorageKey("model"));
  const view = render(<section className="mw"><WorkshopOnboarding variant="sensor" modelReady renderLauncher={(show, triggerRef) => <WorkshopHelp active modelLoaded externalAllowed triggerRef={triggerRef} onGuide={show}/>}/></section>);
  await view.findByRole("dialog", {name: "Lancer le mouvement"});
  await click(view.getByRole("button", {name: "Fermer le guide"}));
  expect(view.queryByRole("dialog") === null).toBe(true);
  expect(localStorage.getItem(tourStorageKey("model"))).toBe("seen");
});
