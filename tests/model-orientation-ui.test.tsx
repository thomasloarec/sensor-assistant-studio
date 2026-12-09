import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { expect, test } from "bun:test";
import { useState } from "react";
import { fireEvent, render } from "@testing-library/react";
import { ModelOrientationTool } from "../src/components/standex/workshop/model-orientation-tool";
import { modelPresentation, isOriginalOrientation } from "../src/lib/standex/model-orientation";
import type { Vec3 } from "../src/lib/standex/magnetic-workshop";
import { setLocale } from "../src/lib/i18n/core";
if (typeof document === "undefined") GlobalRegistrator.register({ url: "http://localhost/" });

test("scene tool: collapsed initially, both directions, axis selection alone never moves the model, reset and Escape", () => {
  setLocale("fr");
  let latest: Vec3 | undefined,
    changes = 0;
  function Harness() {
    const [orientation, setOrientation] = useState<Vec3>();
    return (
      <ModelOrientationTool
        orientation={orientation}
        onChange={(value) => {
          changes++;
          latest = value;
          setOrientation(value);
        }}
      />
    );
  }
  const view = render(<Harness />);
  try {
    const details = view.getByTestId("model-orientation-tool") as HTMLDetailsElement;
    const summary = details.querySelector("summary")!;
    expect(details.open).toBe(false);
    fireEvent.click(summary);
    // Native details toggling is a browser responsibility; happy-dom may not emulate it.
    details.open = true;
    const reset = view.getByRole("button", {
      name: "Rétablir l’orientation d’origine",
    }) as HTMLButtonElement;
    expect(reset.disabled).toBe(true);
    const minus = view.getByRole("button", { name: "Tourner le modèle de −90°" });
    const plus = view.getByRole("button", { name: "Tourner le modèle de +90°" });
    const select = view.getByLabelText("Type de rotation");
    for (const axis of ["x", "y", "z"]) {
      const count = changes;
      fireEvent.change(select, { target: { value: axis } });
      expect(changes).toBe(count);
      fireEvent.click(plus);
      expect(isOriginalOrientation(latest)).toBe(false);
      expect(reset.disabled).toBe(false);
      fireEvent.click(minus);
      expect(isOriginalOrientation(latest)).toBe(true);
      for (let i = 0; i < 4; i++) fireEvent.click(minus);
      expect(isOriginalOrientation(latest)).toBe(true);
    }
    fireEvent.click(plus);
    const changed = modelPresentation(latest, [0, 0, 0]).matrix.elements;
    fireEvent.click(reset);
    expect(latest).toEqual([0, 0, 0]);
    expect(modelPresentation(latest, [0, 0, 0]).matrix.elements).not.toEqual(changed);
    expect(reset.disabled).toBe(true);
    fireEvent.keyDown(select, { key: "Escape" });
    expect(details.open).toBe(false);
    expect(document.activeElement).toBe(summary);
  } finally {
    view.unmount();
  }
});
