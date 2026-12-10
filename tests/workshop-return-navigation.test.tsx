import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof document === "undefined")
  GlobalRegistrator.register({ url: "https://example.invalid/" });
import { expect, test, spyOn, mock } from "bun:test";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import React from "react";
import {
  RouterContextProvider,
  createRouter,
  createRootRoute,
  createMemoryHistory,
} from "@tanstack/react-router";
import { readFileSync } from "node:fs";
import { createDossier } from "../src/lib/leadmagnet/dossier";
import { buildDossierExport } from "../src/lib/leadmagnet/dossier-io";
import { DEFAULT_WORKSHOP } from "../src/lib/standex/magnetic-workshop";
import { DEMO_ASSEMBLIES } from "../src/lib/standex/machine-demos";
import { setLocale } from "../src/lib/i18n/core";
mock.module("../src/components/standex/workshop/machine-scene", () => ({
  default: () => React.createElement("div", { "data-testid": "scene-stub" }),
}));
const { DesignSpace } = await import("../src/components/leadmagnet/design-space");

test("Result action and five-step navigation reopen the same saved workshop without resetting it", async () => {
  setLocale("fr");
  const network = spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const path = /\/models\/([\w.-]+\.glb)/.exec(
      String(input instanceof Request ? input.url : input),
    );
    if (!path) throw new Error("Network disabled in navigation test");
    return new Response(readFileSync("public/models/" + path[1]));
  });
  try {
    const config = {
      ...DEFAULT_WORKSHOP,
      sensorId: "MK04",
      magnetModel: "M04",
      machine: {
        ...structuredClone(DEMO_ASSEMBLIES["builtin:wall-v1"]!),
        fileName: "saved-mount.glb",
      },
    };
    const dossier = { ...createDossier(), selectedSensorId: "MK04", workshop: config };
    const router = createRouter({
      routeTree: createRootRoute({ component: () => null }),
      history: createMemoryHistory({ initialEntries: ["/"] }),
      origin: "https://example.invalid",
    });
    const v = render(
      <RouterContextProvider router={router}>
        <DesignSpace chrome="embedded" />
      </RouterContextProvider>,
    );
    expect((v.getByRole("button", { name: "3. Atelier 3D" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    const input = v.container.querySelector('input[type="file"][accept="application/json"]')!;
    await act(async () =>
      fireEvent.change(input, {
        target: {
          files: [
            new File([JSON.stringify(buildDossierExport(dossier))], "saved.json", {
              type: "application/json",
            }),
          ],
        },
      }),
    );
    await waitFor(() =>
      expect((v.getByRole("button", { name: "3. Atelier 3D" }) as HTMLButtonElement).disabled).toBe(
        false,
      ),
    );
    await act(async () => fireEvent.click(v.getByRole("button", { name: "3. Atelier 3D" })));
    const scene = await v.findByTestId("scene-stub", {}, { timeout: 15000 });
    const summary = v.getByText("Enregistrer / ouvrir");
    expect(summary.closest(".mw-primary-actions")).toBeTruthy();
    expect(v.getByRole("button", {name: "Aide de l’atelier"}).closest(".mw-reading-panel")).toBeTruthy();
    expect(v.queryByRole("button", {name: "Guide de l’atelier 3D"})).toBeNull();
    expect(v.queryByRole("button", {name: "Guide du modèle importé"})).toBeNull();
    expect(v.container.ownerDocument.querySelector(".mw-guide-demos")).toBeNull();
    const finish = () => v.getByRole("button", { name: "Valider ce choix et voir le résultat" });
    await act(async () => fireEvent.click(finish()));
    await waitFor(() =>
      expect(v.getByRole("button", { name: "4. Résultat" }).getAttribute("aria-current")).toBe(
        "step",
      ),
    );
    await act(async () =>
      fireEvent.click(v.getByRole("button", { name: "Retour à l’atelier 3D" })),
    );
    expect(v.getByTestId("scene-stub")).toBe(scene);
    expect(v.getAllByText("saved-mount.glb").length).toBeGreaterThan(0);
    await act(async () => fireEvent.click(finish()));
    await act(async () => fireEvent.click(v.getByRole("button", { name: "3. Atelier 3D" })));
    expect(v.getByTestId("scene-stub")).toBe(scene);
  } finally {
    cleanup();
    network.mockRestore();
  }
}, 30000);
