import { useCallback, useEffect, useRef, useState } from "react";

/** Keep the same Canvas mounted and let Escape leave the scene before its parent panel. */
export function useStageFullscreen() {
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const active = useRef(false);
  const requestedExit = useRef(false);
  // Some browsers report fullscreenchange before delivering the same Escape key.
  const consumeEscapeRelease = useRef(false);
  const setActive = useCallback((value: boolean) => {
    active.current = value;
    setFullscreen(value);
  }, []);
  const leave = useCallback(async () => {
    requestedExit.current = true;
    try {
      if (ref.current && document.fullscreenElement === ref.current)
        await document.exitFullscreen();
      setActive(false);
      button.current?.focus({ preventScroll: true });
    } catch {
      setActive(document.fullscreenElement === ref.current);
    } finally {
      requestedExit.current = false;
    }
  }, [setActive]);
  useEffect(() => {
    const change = () => {
      const own = !!ref.current && document.fullscreenElement === ref.current;
      if (active.current && !own && !requestedExit.current) consumeEscapeRelease.current = true;
      const wasActive = active.current;
      setActive(own);
      if (wasActive && !own) button.current?.focus({ preventScroll: true });
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && (active.current || consumeEscapeRelease.current)) {
        if ((e.target as Element)?.closest?.('[role="menu"]')) return;
        e.preventDefault();
        e.stopPropagation();
        consumeEscapeRelease.current = true;
        if (active.current) void leave();
      }
      if (e.key === "Tab" && active.current) {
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
    const release = () => {
      consumeEscapeRelease.current = false;
    };
    document.addEventListener("fullscreenchange", change);
    // Window capture runs before both the panel and mounting tools' Escape listeners.
    window.addEventListener("keydown", key, true);
    window.addEventListener("keyup", release, true);
    window.addEventListener("pointerdown", release, true);
    return () => {
      document.removeEventListener("fullscreenchange", change);
      window.removeEventListener("keydown", key, true);
      window.removeEventListener("keyup", release, true);
      window.removeEventListener("pointerdown", release, true);
    };
  }, [leave, setActive]);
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
    return () => {
      document.body.style.overflow = previous;
      siblings.forEach(({ node, inert }) => {
        node.inert = inert;
      });
    };
  }, [fullscreen]);
  const toggle = async () => {
    if (active.current) {
      await leave();
      return;
    }
    try {
      if (!ref.current?.requestFullscreen) throw new Error("unsupported");
      await ref.current.requestFullscreen();
    } catch {
      setActive(true);
    }
  };
  return { ref, button, fullscreen, toggle };
}
