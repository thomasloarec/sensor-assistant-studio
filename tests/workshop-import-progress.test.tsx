import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof document === "undefined")
  GlobalRegistrator.register({ url: "https://example.invalid/" });
import { expect, test, spyOn } from "bun:test";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { ModelImportProgress } from "../src/components/standex/workshop/model-import-progress";
import { setLocale } from "../src/lib/i18n/core";

test("STEP progress shows real phases, elapsed time and cancellation without inventing a conversion percentage", async () => {
  setLocale("fr");
  let cancelled = 0,
    now = 1000;
  const clock = spyOn(Date, "now").mockImplementation(() => now);
  const callbacks: (() => void)[] = [];
  const timer = spyOn(globalThis, "setInterval").mockImplementation(((fn: () => void) => {
    callbacks.push(fn);
    return 123;
  }) as typeof setInterval);
  const clear = spyOn(globalThis, "clearInterval").mockImplementation(() => {});
  try {
    const props = { fileName: "assembly.STEP", onCancel: () => cancelled++ };
    const v = render(<ModelImportProgress {...props} phase="convert" />);
    expect(v.getByRole("status").textContent).toContain("Étape 2 sur 4");
    expect(v.getByRole("progressbar").getAttribute("value")).toBe("1");
    now = 46000;
    await act(async () => callbacks[0]!());
    expect(v.getByText("Temps écoulé : 45 s")).toBeTruthy();
    expect(v.getByRole("progressbar").getAttribute("value")).toBe("1");
    v.rerender(<ModelImportProgress {...props} phase="assemble" />);
    expect(v.getByRole("status").textContent).toContain("Étape 3 sur 4");
    v.rerender(<ModelImportProgress {...props} phase="validate" />);
    expect(v.getByRole("status").textContent).toContain("Étape 4 sur 4");
    fireEvent.click(v.getByRole("button", { name: "Annuler l'import" }));
    expect(cancelled).toBe(1);
    v.unmount();
    expect(clear).toHaveBeenCalledWith(123);
    const glb = render(
      <ModelImportProgress fileName="part.glb" phase="validate" onCancel={() => {}} />,
    );
    expect(glb.getByRole("status").textContent).toContain("Étape 2 sur 2");
  } finally {
    cleanup();
    clock.mockRestore();
    timer.mockRestore();
    clear.mockRestore();
  }
});
