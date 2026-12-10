export type CoachRect = { left: number; top: number; right: number; bottom: number };
/** Keep a short tip next to its target; choose the least overlap on small screens. */
export function placeCoach(
  rect: CoachRect,
  size: { width: number; height: number },
  viewport: { width: number; height: number; left?: number; top?: number },
  insideScene = false,
) {
  const edge = 8,
    gap = 12;
  const minX = (viewport.left ?? 0) + edge,
    minY = (viewport.top ?? 0) + edge;
  const maxX = minX + viewport.width - 2 * edge,
    maxY = minY + viewport.height - 2 * edge;
  const width = Math.min(size.width, maxX - minX),
    height = Math.min(size.height, maxY - minY);
  const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));
  const target = {
    left: clamp(rect.left, minX, maxX),
    right: clamp(rect.right, minX, maxX),
    top: clamp(rect.top, minY, maxY),
    bottom: clamp(rect.bottom, minY, maxY),
  };
  if (insideScene) return {
    side: "inside", score: 0, target,
    left: clamp(target.left + gap, minX, maxX - width),
    top: clamp(target.top + gap, minY, maxY - height),
  };
  const choices = [
    { side: "right", left: target.right + gap, top: target.top },
    { side: "left", left: target.left - width - gap, top: target.top },
    { side: "bottom", left: target.right - width, top: target.bottom + gap },
    { side: "top", left: target.right - width, top: target.top - height - gap },
  ].map((p) => {
    const left = clamp(p.left, minX, maxX - width),
      top = clamp(p.top, minY, maxY - height);
    const overlap =
      Math.max(0, Math.min(left + width, target.right) - Math.max(left, target.left)) *
      Math.max(0, Math.min(top + height, target.bottom) - Math.max(top, target.top));
    return {
      side: p.side,
      left,
      top,
      score: overlap + Math.abs(left - p.left) + Math.abs(top - p.top),
    };
  });
  choices.sort((a, b) => a.score - b.score);
  return { ...choices[0]!, target };
}
