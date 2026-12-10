import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof document === "undefined")
  GlobalRegistrator.register({ url: "https://example.invalid/" });
import { expect, test, spyOn } from "bun:test";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { readFile } from "node:fs/promises";
import * as backend from "../src/lib/leadmagnet/backend";
import * as adapter from "../src/lib/leadmagnet/supabase-adapter";
const { DesignSpace } = await import("../src/components/leadmagnet/design-space");
import { createDossier } from "../src/lib/leadmagnet/dossier";
import { storeMachineFileInMemory } from "../src/lib/standex/machine-assets";
import { setLocale } from "../src/lib/i18n/core";

test("checking share uploads the already-imported model once without an upload step", async () => {
  setLocale("fr");
  const bytes = await readFile(new URL("./fixtures/studio-socle-mobile.glb", import.meta.url));
  const key = await storeMachineFileInMemory(new File([bytes], "customer.glb"));
  const check = spyOn(backend, "checkLeadBackend").mockResolvedValue({
    configured: true,
    schemaReady: true,
    authenticated: true,
    role: null,
    ready: true,
    version: "99",
    message: "",
    adminDetail: "",
    capabilities: { authenticated: true, userId: "test-user", role: null, assignedDossiers: [] },
  });
  const network = spyOn(globalThis, "fetch").mockRejectedValue(
    new Error("Network disabled in UI test"),
  );
  const create = spyOn(adapter, "createDossier").mockResolvedValue("test-dossier");
  const upload = spyOn(adapter, "uploadDesignFile").mockResolvedValue({
    path: "test-dossier/model.glb",
    fileName: "customer-converted.glb",
    bytes: bytes.length,
    sha256: key.slice(7),
    mimeType: "model/gltf-binary",
    verified: true,
    verificationError: null,
  });
  try {
    const dossier = {
      ...createDossier(),
      workshopAsset: { assetKey: key, fileName: "customer.step", storage: "memory" as const },
    };
    const view = render(
      <DesignSpace
        chrome="embedded"
        visible
        reviewOnly={{ dossier, onEditProject: () => {}, onEditConfiguration: () => {} }}
      />,
    );
    await waitFor(() => expect(check).toHaveBeenCalled());
    const share = await view.findByRole("checkbox", { name: /Je partage aussi le fichier 3D/ });
    await act(async () => {
      fireEvent.click(share);
    });
    await waitFor(() => expect(upload).toHaveBeenCalledTimes(1));
    expect(upload.mock.calls[0]![1].name).toBe("customer-converted.glb");
    expect(upload.mock.calls[0]![1].data).toEqual(new Uint8Array(bytes));
    await waitFor(() => expect(view.getByText("Fichier 3D déposé et vérifié")).toBeTruthy());
    expect(view.queryByRole("button", { name: "1. Déposer le fichier 3D" })).toBeNull();
  } finally {
    cleanup();
    check.mockRestore();
    create.mockRestore();
    upload.mockRestore();
    network.mockRestore();
  }
});
