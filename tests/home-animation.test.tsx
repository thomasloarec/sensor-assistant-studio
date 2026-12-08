import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof document === "undefined") GlobalRegistrator.register({ url: "https://example.invalid/" });
import { afterEach, expect, spyOn, test } from "bun:test";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { HomeAnimation } from "../src/components/leadmagnet/home-animation";
import { HOME_ANIMATION } from "../src/lib/home-animation";
import { LANGUAGES, setLocale } from "../src/lib/i18n/core";

const restores: (() => void)[] = [];
afterEach(() => { cleanup(); restores.splice(0).forEach(restore => restore()); setLocale("fr"); });
function mediaSetup(small: boolean, reduced: boolean) {
  setLocale("fr");
  const listeners = new Set<() => void>();
  const motion = { matches: reduced, addEventListener: (_: string, fn: () => void) => listeners.add(fn), removeEventListener: (_: string, fn: () => void) => listeners.delete(fn) };
  const match = spyOn(window, "matchMedia").mockImplementation(query => (query.includes("reduced-motion") ? motion : { ...motion, matches: small }) as MediaQueryList);
  const play = spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
  const pause = spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  restores.push(() => match.mockRestore(), () => play.mockRestore(), () => pause.mockRestore());
  return { play, pause, reduce: (value: boolean) => { motion.matches = value; listeners.forEach(fn => fn()); } };
}

test("the poster is immediate; only the selected small video loads, and play/pause and leaving home work", async () => {
  const controls = mediaSetup(true, false);
  const view = render(<HomeAnimation />);
  const video = view.container.querySelector("video")!;
  expect(video.getAttribute("src")).toBe(HOME_ANIMATION.smallVideo);
  expect(video.muted).toBe(true);
  expect(video.loop).toBe(true);
  expect(video.getAttribute("playsinline")).not.toBeNull();
  expect(view.getByRole("img").getAttribute("fetchpriority")).toBe("high");
  expect(video.dataset.ready).toBe("false");
  await act(async () => { fireEvent.loadedData(video); fireEvent.play(video); });
  expect(video.dataset.ready).toBe("true");
  for (const locale of LANGUAGES) {
    await act(async () => setLocale(locale.id));
    expect(view.getByRole("button", { name: "Pause" }).lang).toBe("en");
  }
  await act(async () => fireEvent.click(view.getByRole("button", { name: "Pause" })));
  expect(controls.pause).toHaveBeenCalled();
  await act(async () => fireEvent.pause(video));
  for (const locale of LANGUAGES) {
    await act(async () => setLocale(locale.id));
    expect(view.getByRole("button", { name: "Play" }).getAttribute("translate")).toBe("no");
  }
  await act(async () => fireEvent.click(view.getByRole("button", { name: "Play" })));
  expect(controls.play).toHaveBeenCalled();
  controls.pause.mockClear();
  view.rerender(<HomeAnimation active={false} />);
  expect(controls.pause).toHaveBeenCalled();
});

test("reduced motion never downloads a video; changing the preference and media failure keep a poster", async () => {
  const controls = mediaSetup(false, true);
  const view = render(<HomeAnimation />);
  expect(view.container.querySelector("video")).toBeNull();
  expect(view.getByRole("img").getAttribute("src")).toBe(HOME_ANIMATION.largePoster);
  expect(controls.play).not.toHaveBeenCalled();
  await act(async () => controls.reduce(false));
  const video = view.container.querySelector("video")!;
  expect(video.getAttribute("src")).toBe(HOME_ANIMATION.largeVideo);
  await act(async () => fireEvent.error(video));
  expect(view.container.querySelector("video")).toBeNull();
  expect(view.getByRole("img")).toBeTruthy();
});
