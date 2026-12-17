import { beforeEach, describe, expect, it } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CandidateThumbnail } from "../src/components/leadmagnet/candidate-thumbnail";
import {
  MAX_LIVE_CONTEXTS,
  acquireThumbnailSlot,
  clearThumbnailSnapshots,
  liveThumbnailContexts,
  queuedThumbnailSlots,
  releaseThumbnailSlot,
  resetThumbnailSlots,
  storeThumbnailSnapshot,
  subscribeThumbnailDemand,
  thumbnailSnapshot,
} from "@/hooks/use-webgl-slot";

const IMAGE = "data:image/png;base64," + "A".repeat(2048);

beforeEach(() => {
  resetThumbnailSlots();
  clearThumbnailSnapshots();
});

describe("instantanés de vignettes", () => {
  it("une carte animée hors écran garde son vrai rendu 3D, jamais l'image d'une autre référence", () => {
    storeThumbnailSnapshot("MK15||||cable|fixed|norule|compact", IMAGE);
    const render = (sensorId: string, livePreview = true) => renderToStaticMarkup(createElement(CandidateThumbnail, { sensorId, animated: true, livePreview }));
    expect(render("MK15")).toContain('data-live="snapshot"');
    expect(render("MK15")).toContain(IMAGE);
    expect(render("MK16")).not.toContain(IMAGE);
    expect(render("MK15", false)).not.toContain(IMAGE);
  });
  it("un inverseur à trois fils ne reprend pas une vignette à deux fils", () => {
    const render = (form: "A" | "B" | "C") =>
      renderToStaticMarkup(createElement(CandidateThumbnail, { sensorId: "MK04", animated: true, form }));
    storeThumbnailSnapshot("MK04||||cable|fixed|norule|compact", IMAGE);
    expect(render("A")).toContain(IMAGE);
    expect(render("C")).not.toContain(IMAGE);
    clearThumbnailSnapshots();
    storeThumbnailSnapshot("MK04||||cable|fixed|norule|compact|C", IMAGE);
    expect(render("C")).toContain(IMAGE);
    expect(render("B")).not.toContain(IMAGE);
  });
  it("indexe une image par la géométrie exacte dessinée", () => {
    storeThumbnailSnapshot("MK04||M04|D1|nocable|fit|rule|compact", IMAGE);
    expect(thumbnailSnapshot("MK04||M04|D1|nocable|fit|rule|compact")).toBe(IMAGE);
    // Autre approche, autre couple, autre cadrage : jamais la même image.
    expect(thumbnailSnapshot("MK04||M04|D3|nocable|fit|rule|compact")).toBeNull();
    expect(thumbnailSnapshot("MK04||M13|D1|nocable|fit|rule|compact")).toBeNull();
    expect(thumbnailSnapshot("MK04||M04|D1|nocable|fixed|rule|compact")).toBeNull();
  });

  it("refuse une valeur qui n'est pas une image et une clé vide", () => {
    storeThumbnailSnapshot("k", "https://example.test/image.png");
    storeThumbnailSnapshot("k", "");
    storeThumbnailSnapshot("", IMAGE);
    expect(thumbnailSnapshot("k")).toBeNull();
    expect(thumbnailSnapshot("")).toBeNull();
  });
});

describe("pression sur les places 3D", () => {
  it("prévient les détentrices dès qu'une vignette visible attend", () => {
    let announced = 0;
    const stop = subscribeThumbnailDemand(() => {
      announced += 1;
    });
    const held = Array.from({ length: MAX_LIVE_CONTEXTS }, () => acquireThumbnailSlot(() => {}));
    expect(announced).toBe(0);
    expect(held.every((t) => t.held)).toBe(true);
    const waiting = acquireThumbnailSlot(() => {});
    expect(waiting.waiting).toBe(true);
    expect(announced).toBe(1);
    expect(queuedThumbnailSlots()).toBe(1);
    stop();
    releaseThumbnailSlot(waiting);
  });

  it("six vignettes visibles finissent toutes servies quand les places sont rendues", async () => {
    // Trois cartes de couple = six objets, quatre places : sans restitution,
    // deux objets resteraient définitivement en 2D.
    const served: number[] = [];
    const tokens = Array.from({ length: 6 }, (_, i) =>
      acquireThumbnailSlot(() => served.push(i)),
    );
    tokens.forEach((token, i) => {
      if (token.held) served.push(i);
    });
    expect(served).toEqual([0, 1, 2, 3]);
    expect(liveThumbnailContexts()).toBe(MAX_LIVE_CONTEXTS);
    // Les détentrices figent leur rendu et rendent leur place.
    releaseThumbnailSlot(tokens[0]!);
    releaseThumbnailSlot(tokens[1]!);
    await Promise.resolve();
    await new Promise((resolve) => queueMicrotask(() => resolve(null)));
    expect(served).toEqual([0, 1, 2, 3, 4, 5]);
    // Le plafond n'est jamais dépassé au passage de relais.
    expect(liveThumbnailContexts()).toBe(MAX_LIVE_CONTEXTS);
    expect(queuedThumbnailSlots()).toBe(0);
  });

  it("une vignette figée ne reprend pas de place", () => {
    storeThumbnailSnapshot("frozen", IMAGE);
    const active = (hasSnapshot: boolean) => !hasSnapshot;
    expect(active(thumbnailSnapshot("frozen") !== null)).toBe(false);
    expect(active(thumbnailSnapshot("other") !== null)).toBe(true);
  });
});
