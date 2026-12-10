import { useEffect, useRef, useState } from "react";

/** Keep the same Canvas mounted: entering fullscreen never resets orbit or playback. */
export function useStageFullscreen() {
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  useEffect(() => {
    const change = () => {
      setFullscreen(document.fullscreenElement === ref.current);
    };
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);
  useEffect(() => {
    if (!fullscreen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const siblings: { node: HTMLElement; inert: boolean }[] = [];
    for (
      let node: HTMLElement | null = ref.current;
      node?.parentElement;
      node = node.parentElement
    ) {
      for (const other of node.parentElement.children)
        if (other !== node && other instanceof HTMLElement) {
          siblings.push({ node: other, inert: other.inert });
          other.inert = true;
        }
    }
    const key = (e: KeyboardEvent) => {
      if (
        e.key === "Escape" &&
        !document.fullscreenElement &&
        !(e.target as Element)?.closest('[role="menu"]')
      ) {
        e.preventDefault();
        e.stopPropagation();
        setFullscreen(false);
        button.current?.focus();
      }
      if (e.key === "Tab") {
        const items = [
          ...(ref.current?.querySelectorAll<HTMLElement>(
            'button:not(:disabled),summary,select,input:not([type="hidden"]),[tabindex="0"]',
          ) ?? []),
        ].filter((el) => el.getClientRects().length > 0);
        const first = items[0],
          last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", key, true);
    return () => {
      document.body.style.overflow = previous;
      siblings.forEach(({ node, inert }) => {
        node.inert = inert;
      });
      document.removeEventListener("keydown", key, true);
    };
  }, [fullscreen]);
  const toggle = async () => {
    if (fullscreen) {
      if (document.fullscreenElement) await document.exitFullscreen();
      setFullscreen(false);
      button.current?.focus();
      return;
    }
    try {
      if (!ref.current?.requestFullscreen) throw new Error("unsupported");
      await ref.current.requestFullscreen();
    } catch {
      setFullscreen(true);
    } // Mobile browsers without the Fullscreen API.
  };
  return { ref, button, fullscreen, toggle };
}
