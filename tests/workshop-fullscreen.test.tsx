import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof document === "undefined")
  GlobalRegistrator.register({ url: "https://example.invalid/" });
import { expect, test } from "bun:test";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { useStageFullscreen } from "../src/components/standex/workshop/use-stage-fullscreen";
test("fallback fullscreen keeps the scene mounted and Escape restores access without closing the workshop", async () => {
  let closed = 0;
  function Scene() {
    const stage = useStageFullscreen();
    return (
      <main
        onKeyDown={(e) => {
          if (e.key === "Escape") closed++;
        }}
      >
        <button data-testid="outside">Outside</button>
        <div ref={stage.ref}>
          <canvas data-testid="canvas" />
          <button ref={stage.button} onClick={() => void stage.toggle()}>
            {stage.fullscreen ? "Exit" : "Enter"}
          </button>
        </div>
      </main>
    );
  }
  try {
    const view = render(<Scene />),
      canvas = view.getByTestId("canvas");
    await act(async () => {
      fireEvent.click(view.getByRole("button", { name: "Enter" }));
    });
    const exit = await view.findByRole("button", { name: "Exit" });
    expect(view.getByTestId("canvas")).toBe(canvas);
    expect((view.getByTestId("outside") as HTMLElement).inert).toBe(true);
    await act(async () => {
      fireEvent.keyDown(exit, { key: "Escape", bubbles: true });
    });
    await waitFor(() => expect(view.getByRole("button", { name: "Enter" })).toBeTruthy());
    expect(closed).toBe(0);
    expect(view.getByTestId("canvas")).toBe(canvas);
    expect(Boolean((view.getByTestId("outside") as HTMLElement).inert)).toBe(false);
  } finally {
    cleanup();
  }
});
