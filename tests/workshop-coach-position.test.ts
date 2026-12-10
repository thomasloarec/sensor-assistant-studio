import { expect, test } from "bun:test";
import { placeCoach } from "../src/components/leadmagnet/workshop-coach-position";
test("camera instructions stay inside the workshop rather than the left settings panel", () => {
  const p = placeCoach({left: 360, top: 210, right: 1610, bottom: 740}, {width: 336, height: 360}, {width: 1900, height: 900}, true);
  expect(p.left).toBeGreaterThan(360);
  expect(p.left + 336).toBeLessThan(1610);
  expect(p.top).toBeGreaterThan(210);
  expect(p.top + 360).toBeLessThan(740);
});
test("contextual tips fit the viewport at phone, landscape, tablet and desktop sizes", () => {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [667, 375],
    [768, 1024],
    [1366, 768],
    [1920, 1080],
  ]) {
    for (const target of [
      { left: 16, top: 80, right: 180, bottom: 124 },
      { left: width - 150, top: height - 70, right: width - 12, bottom: height - 12 },
      { left: 16, top: 90, right: width - 16, bottom: height - 40 },
    ]) {
      const p = placeCoach(
        target,
        { width: Math.min(336, width - 16), height: 220 },
        { width, height },
      );
      expect(p.left).toBeGreaterThanOrEqual(8);
      expect(p.top).toBeGreaterThanOrEqual(8);
      expect(p.left + Math.min(336, width - 16)).toBeLessThanOrEqual(width - 8);
      expect(p.top + 220).toBeLessThanOrEqual(height - 8);
    }
  }
});
test("a tip beside a button does not cover the control when space is available", () => {
  const p = placeCoach(
    { left: 300, top: 90, right: 480, bottom: 140 },
    { width: 336, height: 220 },
    { width: 1366, height: 768 },
  );
  expect(p.left).toBeGreaterThan(480);
  expect(p.top).toBe(90);
});
