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

for (const browserExitFirst of [false, true])
  test(`native fullscreen Escape restores workshop menus, including browser-first exit: ${browserExitFirst}`, async () => {
    const { WorkspacePanel } = await import("../src/components/leadmagnet/workspace-panel");
    let closed = 0,
      native: Element | null = null;
    const descriptor = Object.getOwnPropertyDescriptor(document, "fullscreenElement");
    const request = HTMLElement.prototype.requestFullscreen,
      exit = document.exitFullscreen;
    Object.defineProperty(document, "fullscreenElement", { configurable: true, get: () => native });
    HTMLElement.prototype.requestFullscreen = async function () {
      native = this;
      document.dispatchEvent(new Event("fullscreenchange"));
    };
    document.exitFullscreen = async () => {
      native = null;
      document.dispatchEvent(new Event("fullscreenchange"));
    };
    function Scene() {
      const stage = useStageFullscreen();
      return (
        <>
          <button data-testid="menu">Workshop menu</button>
          <div ref={stage.ref}>
            <canvas data-testid="native-canvas" />
            <button ref={stage.button} onClick={() => void stage.toggle()}>
              {stage.fullscreen ? "Exit" : "Enter"}
            </button>
          </div>
        </>
      );
    }
    try {
      const v = render(
        <WorkspacePanel open fullscreen bare title="Workshop" onOpenChange={() => closed++}>
          <Scene />
        </WorkspacePanel>,
      );
      const canvas = v.getByTestId("native-canvas");
      await act(async () => fireEvent.click(v.getByRole("button", { name: "Enter" })));
      expect((v.getByTestId("menu") as HTMLElement).inert).toBe(true);
      const button = v.getByRole("button", { name: "Exit" });
      if (browserExitFirst)
        await act(async () => {
          native = null;
          document.dispatchEvent(new Event("fullscreenchange"));
        });
      await act(async () =>
        fireEvent.keyDown(button, { key: "Escape", bubbles: true, cancelable: true }),
      );
      await waitFor(() => expect(v.getByRole("button", { name: "Enter" })).toBeTruthy());
      expect(closed).toBe(0);
      expect(native).toBeNull();
      expect(v.getByTestId("native-canvas")).toBe(canvas);
      expect(Boolean((v.getByTestId("menu") as HTMLElement).inert)).toBe(false);
      await act(async () => fireEvent.keyUp(button, { key: "Escape", bubbles: true }));
      await act(async () =>
        fireEvent.keyDown(button, { key: "Escape", bubbles: true, cancelable: true }),
      );
      expect(closed).toBe(1);
    } finally {
      cleanup();
      HTMLElement.prototype.requestFullscreen = request;
      document.exitFullscreen = exit;
      if (descriptor) Object.defineProperty(document, "fullscreenElement", descriptor);
      else delete (document as unknown as Record<string, unknown>).fullscreenElement;
    }
  });
