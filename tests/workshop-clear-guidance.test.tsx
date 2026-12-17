import { afterEach, expect, spyOn, test } from "bun:test";
import React from "react";
import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof document === "undefined") GlobalRegistrator.register({ url: "http://localhost/" });
const { act, render, cleanup, waitFor, fireEvent } = await import("@testing-library/react");
import { DEFAULT_WORKSHOP } from "../src/lib/standex/magnetic-workshop";
import {
  catalogueFrame,
  catalogueModel,
  cataloguePlacement,
} from "../src/lib/standex/catalogue-pedagogical";
import { illustrativeContact } from "../src/lib/standex/pedagogical-contact";
import {
  ClientPlacementStatus,
  ClientZoneLegend,
} from "../src/components/standex/workshop/client-guidance";
import { setLocale } from "../src/lib/i18n/core";
afterEach(() => {
  cleanup();
  setLocale("fr");
});

test("MK04/M04 starts outside detection then activates: the message follows the same circuit, not a cycle verdict", async () => {
  setLocale("en");
  const c = { ...DEFAULT_WORKSHOP, sensorId: "MK04", magnetModel: "M04" };
  const before = cataloguePlacement(c, catalogueFrame(c, 0).pose),
    near = cataloguePlacement(c, catalogueFrame(c, 0.5).pose);
  const initial = illustrativeContact(before, catalogueModel(c).className),
    active = illustrativeContact(near, catalogueModel(c).className);
  expect(initial).toBe("open");
  expect(active).toBe("closed");
  const { default: Workshop } = await import("../src/components/standex/workshop/workshop");
  const v = render(
    <Workshop
      clientPedagogical
      embedded
      initialConfig={c}
      storageMode="memory"
      onClose={() => {}}
      onSave={async () => {}}
    />,
  );
  expect(v.getByTestId("client-pedagogical-verdict").textContent).toContain("At this position");
  expect(v.getByTestId("client-instant-state").textContent).toBe("Magnet not detected");
  expect(v.getByTestId("client-pedagogical-verdict").textContent).not.toMatch(
    /unfavourable|adapted|check with Standex/i,
  );
  expect(
    v
      .getByTestId("pedagogical-circuit")
      .querySelector("[data-contact]")
      ?.getAttribute("data-contact"),
  ).toBe("open");
  const seek = async (percent: number) =>
    act(async () => {
      // Happy DOM's synthetic range change is unreliable across the full suite.
      // Exercise the real React handler, as workshop-align-time does; native input
      // and the visible circuit are also checked in the browser preview.
      const el = v.getByRole("slider", { name: "Position in cycle" }) as HTMLInputElement;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(
        el,
        String(percent),
      );
      const key = Object.keys(el).find((k) => k.startsWith("__reactProps$"))!;
      (el as unknown as Record<string, { onChange: (e: { target: HTMLInputElement }) => void }>)[
        key
      ]!.onChange({ target: el });
    });
  await seek(50);
  await waitFor(() =>
    expect(v.getByTestId("client-instant-state").textContent).toBe("Magnet detected"),
  );
  expect(
    v
      .getByTestId("pedagogical-circuit")
      .querySelector("[data-contact]")
      ?.getAttribute("data-contact"),
  ).toBe("closed");
  await seek(100);
  await waitFor(() =>
    expect(v.getByTestId("client-instant-state").textContent).toBe("Magnet not detected"),
  );
});

test("unavailable geometry never appears as a valid open or closed contact", () => {
  const v = render(<ClientPlacementStatus contact={null} cause="overlap" playing={false} />);
  expect(v.getByTestId("client-instant-state").textContent).toBe("Position à ajuster");
  expect(v.getByText("Vérifiez l’espace autour du capteur et de l’aimant.")).toBeTruthy();
  v.rerender(<ClientPlacementStatus contact={null} cause="motion" playing={false} />);
  expect(v.getByText("Définissez le mouvement de votre modèle.")).toBeTruthy();
});

test("model details are available behind one closed disclosure; class A never explains a nonexistent yellow band", () => {
  const v = render(
    <ClientZoneLegend sensor="MK04" magnet="M04" variableZone>
      <p>Modèle 66 adapté</p>
    </ClientZoneLegend>,
  );
  const details = v.getByTestId("client-product-legend").querySelector("details")!;
  expect(details.open).toBe(false);
  expect(details.textContent).toContain("Modèle 66 adapté");
  expect(v.getByText("Détection selon la sensibilité")).toBeTruthy();
  v.rerender(
    <ClientZoneLegend sensor="MK04" magnet="M04" variableZone={false}>
      <p>Modèle 66 adapté</p>
    </ClientZoneLegend>,
  );
  expect(v.queryByText("Détection selon la sensibilité")).toBeNull();
  expect(v.getByTestId("client-product-legend").textContent).not.toContain("zone jaune");
});

test("a brief zone approximation keeps one instruction for the whole playback, including certified positions", async () => {
  setLocale("fr");
  const controls = await import("../src/components/standex/workshop/pedagogical-controls");
  const { default: Workshop } = await import("../src/components/standex/workshop/workshop");
  const { adaptivePivotPlan, pivotSampleAt } = await import("../src/lib/standex/catalogue-pedagogical");
  // A pair of short transitions on the way out and back. No transition at the start.
  const plan = adaptivePivotPlan(t => [t > 0.36 && t < 0.64 ? null : 1]);
  expect(plan.intervals.filter(i => !i.certified)).toHaveLength(2);
  expect(pivotSampleAt(plan, 0)).not.toBeNull();
  let complete!: Parameters<typeof controls.preparePivot>[2];
  const preparation = spyOn(controls, "preparePivot").mockImplementation(
    (_config, _request, done, _limit, _factory, progress) => {
      complete = done;
      progress?.(4, 12);
      return () => {};
    },
  );
  // Drive the real playback clock without letting React act() run the entire cycle.
  let frame!: FrameRequestCallback;
  const raf = spyOn(globalThis, "requestAnimationFrame").mockImplementation(callback => {
    frame = callback;
    return 1;
  });
  try {
    const v = render(
      <Workshop embedded clientPedagogical initialConfig={DEFAULT_WORKSHOP}
        storageMode="memory" onClose={() => {}} onSave={async () => {}} />,
    );
    const banner = v.getByTestId("client-pedagogical-verdict");
    const help = banner.querySelector("p")!;
    const state = v.getByTestId("client-instant-state");
    const launch = v.getByRole("button", { name: "Lancer le mouvement" });
    await act(async () => fireEvent.click(launch));
    expect(banner.contains(v.getByTestId("zones-preparation"))).toBe(true);
    expect(v.getByRole("timer").textContent).toContain("4/12");
    expect(help.textContent).toContain("Démarrage automatique");
    expect(launch.getAttribute("aria-label")).toBe("Annuler la préparation");
    await act(async () => complete(plan));
    expect(v.queryByTestId("zones-preparation")).toBeNull();
    expect(banner.querySelector("p")).toBe(help);
    expect(help.textContent).toBe("Zones approximatives. Mettez en pause pour les affiner.");
    expect(banner.querySelectorAll('[role="status"]')).toHaveLength(1);
    expect(launch.getAttribute("aria-label")).toBe("Pause");
    const slider = v.getByRole("slider", { name: "Position dans le cycle" }) as HTMLInputElement;
    // The first step is capped at 250 ms. Subsequent steps visit both short intervals.
    const start = performance.now() + 500;
    let elapsed = 0;
    for (const target of [2180, 3000, 3820, 5500]) {
      act(() => {
        while (elapsed < target) {
          elapsed = Math.min(target, elapsed + 250);
          frame(start + elapsed);
        }
      });
      const time = Number(slider.value) / 100;
      expect(time).toBeCloseTo(target / 6000, 3);
      expect(pivotSampleAt(plan, time) === null).toBe(target === 2180 || target === 3820);
      expect(help.textContent).toBe("Zones approximatives. Mettez en pause pour les affiner.");
      expect(banner.querySelector("p")).toBe(help);
    }
    await act(async () => fireEvent.click(launch));
    expect(help.textContent).not.toContain("Zones approximatives");
    expect(v.getByTestId("client-instant-state")).toBe(state);
  } finally {
    raf.mockRestore();
    preparation.mockRestore();
  }
});

test("detection updates immediately, paused hints and invalid geometry override playback advice", () => {
  setLocale("fr");
  const status = (contact: "open" | "closed" | null, playing: boolean, approximateZones = true) => (
    <ClientPlacementStatus contact={contact} cause={contact === null ? "overlap" : "distance"}
      playing={playing} approximateZones={approximateZones} showAlignmentHint />
  );
  const v = render(status("closed", true));
  const help = v.getByTestId("client-pedagogical-verdict").querySelector("p")!;
  const warning = help.textContent;
  expect(warning).toContain("Mettez en pause");
  expect(v.getByRole("status").textContent).toBe("Aimant détecté");
  v.rerender(status("open", true));
  expect(v.getByRole("status").textContent).toBe("Aimant non détecté");
  expect(help.textContent).toBe(warning);
  v.rerender(status("open", false));
  expect(help.textContent).toContain("Tournez la vue");
  v.rerender(status("open", true, false));
  expect(help.textContent).toBe("Le circuit suit la position de l’aimant.");
  v.rerender(status(null, true));
  expect(v.getByRole("status").textContent).toBe("Position à ajuster");
  expect(help.textContent).toContain("Vérifiez l’espace");
});
