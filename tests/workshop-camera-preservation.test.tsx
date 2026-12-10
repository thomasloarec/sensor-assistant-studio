import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof document === "undefined")
  GlobalRegistrator.register({ url: "https://example.invalid/" });
import { expect, test, spyOn } from "bun:test";
import { render, cleanup } from "@testing-library/react";
import * as fiber from "@react-three/fiber";
import { PerspectiveCamera, Vector3 } from "three";
import { MachineCamera } from "../src/components/standex/workshop/machine-camera";

test("playback and fullscreen resize preserve camera and orbit target; explicit frame still works", () => {
  const camera = new PerspectiveCamera(43);
  const controls = { target: new Vector3(), update() {} };
  const state = { camera, controls, size: { width: 800, height: 500 } };
  const hook = spyOn(fiber, "useThree").mockReturnValue(state as any);
  try {
    const view = render(
      <MachineCamera target={[0, 0, 0]} radius={100} view="3d" command="initial" />,
    );
    camera.position.set(12, 20, 33);
    controls.target.set(10, 4, 8);
    const rotation = camera.quaternion.clone();
    state.size = { width: 1900, height: 1000 };
    view.rerender(
      <MachineCamera target={[200, 30, 40]} radius={300} view="3d" command="initial" />,
    );
    expect(camera.position.toArray()).toEqual([12, 20, 33]);
    expect(controls.target.toArray()).toEqual([10, 4, 8]);
    expect(camera.quaternion.equals(rotation)).toBe(true);
    view.rerender(
      <MachineCamera target={[200, 30, 40]} radius={30} view="3d" command="frame-sensor" />,
    );
    expect(controls.target.toArray()).toEqual([200, 30, 40]);
    expect(camera.position.toArray()).not.toEqual([12, 20, 33]);
  } finally {
    cleanup();
    hook.mockRestore();
  }
});
