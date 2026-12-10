import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, BookOpen, X, Move, ZoomIn, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n/core";
import { useLocale } from "@/lib/i18n/react";
import { placeCoach, type CoachRect } from "./workshop-coach-position";
import "./help-dialog.css";
import "./workshop-onboarding.css";

type Tour = "sensor" | "level" | "model";
type Step = { title: string; body: string; target: string; camera?: "sensor" | "level"; expand?: boolean };
// i18n-canonical: each contextual tip describes one action; translated at render time.
export const WORKSHOP_TOURS: Record<Tour, readonly Step[]> = {
  sensor: [
    {
      title: "Lancer le mouvement",
      body: "Cliquez sur le bouton bleu pour voir l’aimant se déplacer. Cliquez à nouveau pour faire une pause.",
      target: '[data-tour="play"]',
    },
    {
      title: "Lire le circuit électrique",
      body: "Regardez le circuit : il montre quand le contact s’ouvre ou se ferme pendant le mouvement.",
      target: ".mw-circuit-ped",
    },
    {
      title: "Examiner une position précise",
      body: "Glissez ce curseur pour arrêter l’aimant à l’endroit qui vous intéresse.",
      target: '[data-tour="timeline"]',
    },
    {
      title: "Explorer la vue 3D",
      body: "Faites glisser la vue pour tourner autour du montage.",
      target: ".mw-canvas",
      camera: "sensor",
    },
    {
      title: "Choisir ce qui est visible",
      body: "Ces options affichent ou masquent les noms, les distances, le champ magnétique et les contacts.",
      target: '[data-tour="display"]',
      expand: true,
    },
    {
      title: "Ajuster le capteur et l’aimant",
      body: "Essayez une autre disposition, un autre mouvement ou une autre sensibilité dans ces réglages.",
      target: ".mw-controls",
    },
    {
      title: "Essayer avec un objet réel",
      body: "Importez votre modèle 3D ou essayez une démo. Un guide court vous aidera à préparer le montage.",
      target: ".mw-model-import, .mw-demo-shortcut",
    },
    {
      title: "Valider ce choix et voir le résultat",
      body: "Votre essai est prêt ? Ce bouton vous mène au résultat. Vous pourrez revenir le modifier.",
      target: '[data-tour="result"]',
    },
  ],
  // i18n-canonical: model tips are translated at render time.
  model: [
    {
      title: "Choisir la pièce mobile",
      body: "Ouvrez Pièces et sélectionnez les éléments qui doivent bouger ensemble.",
      target: '[data-testid="guide-step-parts"], .mw-guide-step-select',
    },
    {
      title: "Définir le mouvement",
      body: "Dans Mouvement, choisissez une translation ou une rotation, puis confirmez ses réglages.",
      target: '[data-testid="guide-step-motion"], .mw-guide-step-select',
    },
    {
      title: "Placer le capteur et l’aimant",
      body: "Ouvrez Installation pour placer le capteur et l’aimant sur leurs supports.",
      target: '[data-testid="guide-step-install"], .mw-guide-step-select',
    },
    {
      title: "Essayer le montage",
      body: "Lancez l’essai et observez le circuit. Vous pouvez ajuster votre montage à tout moment.",
      target: '[data-tour="play"], [data-testid="guide-step-test"], .mw-guide-step-select',
    },
  ],
  // i18n-canonical: level tips are translated at render time.
  level: [
    {
      title: "Faire varier le liquide",
      body: "Cliquez sur le bouton bleu pour voir le liquide monter ou descendre.",
      target: ".simulation-run",
    },
    {
      title: "Lire le niveau et les contacts",
      body: "Le moniteur montre le niveau et l’état du contact pendant la simulation.",
      target: ".lv-monitor",
    },
    {
      title: "Examiner une position précise",
      body: "Glissez ce curseur pour examiner une hauteur précise. Choisissez remplissage ou vidange juste dessous.",
      target: ".lv-playback > input",
    },
    {
      title: "Explorer la cuve",
      body: "Zoomez pour examiner le capteur. La vue en coupe garde son orientation.",
      target: ".lv-canvas",
      camera: "level",
    },
    {
      title: "Régler votre configuration",
      body: "Réglez ici la fixation et les niveaux à détecter. Le montage s’adapte à vos choix.",
      target: ".lv-controls",
    },
    {
      title: "Continuer vers le résultat",
      body: "Quand la configuration vous convient, continuez pour revoir votre choix et préparer l’échange avec Standex.",
      target: ".lv-continue",
    },
  ],
};

const seenInTab = new Set<string>();
export const tourStorageKey = (tour: Tour) => `standex.workshop-guide.${tour}.v2`;
function seen(tour: Tour) {
  const key = tourStorageKey(tour);
  try {
    return seenInTab.has(key) || localStorage.getItem(key) === "seen";
  } catch {
    return seenInTab.has(key);
  }
}
function markSeen(tour: Tour) {
  const key = tourStorageKey(tour);
  try {
    localStorage.setItem(key, "seen");
  } catch {
    seenInTab.add(key);
  }
}

function rectOf(node: HTMLElement): CoachRect {
  const rect = node.getBoundingClientRect();
  // Clip the highlight to scrollable ancestors, rather than drawing over the header.
  let { left, top, right, bottom } = rect;
  for (let parent = node.parentElement; parent; parent = parent.parentElement) {
    // Fixed workspace portals leave body with zero layout height. Its overflow
    // clips to the viewport, not to that empty content box.
    if (parent === document.body || parent === document.documentElement) continue;
    const css = getComputedStyle(parent);
    if (/(auto|scroll|hidden|clip)/.test(css.overflow + css.overflowX + css.overflowY)) {
      const p = parent.getBoundingClientRect();
      left = Math.max(left, p.left);
      right = Math.min(right, p.right);
      top = Math.max(top, p.top);
      bottom = Math.min(bottom, p.bottom);
    }
  }
  return { left, top, right: Math.max(left, right), bottom: Math.max(top, bottom) };
}

export function WorkshopOnboarding({
  variant,
  active = true,
  modelReady = false,
  onOpen,
  renderLauncher,
}: {
  variant: "sensor" | "level";
  active?: boolean;
  modelReady?: boolean;
  onOpen?: () => void;
  renderLauncher?: ((show: (tour?: "sensor" | "model", step?: number) => void, trigger: RefObject<HTMLButtonElement | null>) => ReactNode) | undefined;
}) {
  useLocale();
  const [tour, setTour] = useState<Tour>(variant);
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(false);
  const access = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const modelTrigger = useRef<HTMLButtonElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusedStep = useRef("");
  const returnToModel = useRef(false);
  const [placement, setPlacement] = useState<ReturnType<typeof placeCoach> | null>(null);
  const pause = useRef(onOpen);
  pause.current = onOpen;
  const show = (next: Tour, index = 0) => {
    markSeen(next);
    // The combined tour already offers the model steps. Do not immediately
    // open a second model tour when the user closes it.
    if (renderLauncher && next === "sensor" && modelReady) markSeen("model");
    setTour(next);
    setStep(next === "sensor" && modelReady && renderLauncher && index >= 7 ? index + WORKSHOP_TOURS.model.length : index);
    setPlacement(null);
    setOpen(true);
    pause.current?.();
  };
  useEffect(() => {
    if (!active) {
      setOpen(false);
      return;
    }
    const offer = () => {
      if (document.visibilityState === "hidden" || open) return;
      if (!seen(variant)) {
        returnToModel.current = false;
        show(variant);
      } else if (variant === "sensor" && modelReady && !seen("model")) {
        returnToModel.current = true;
        show("model");
      }
    };
    offer();
    document.addEventListener("visibilitychange", offer);
    return () => document.removeEventListener("visibilitychange", offer);
  }, [active, variant, modelReady, open]);
  const steps = renderLauncher && tour === "sensor" && modelReady
    ? [...WORKSHOP_TOURS.sensor.slice(0, 7), ...WORKSHOP_TOURS.model, ...WORKSHOP_TOURS.sensor.slice(7)]
    : WORKSHOP_TOURS[tour];
  const current = steps[Math.min(step, steps.length - 1)]!;
  useEffect(() => {
    if (!open) {
      focusedStep.current = "";
      return;
    }
    const key = `${tour}:${step}`;
    if (placement && focusedStep.current !== key) {
      heading.current?.focus({ preventScroll: true });
      focusedStep.current = key;
    }
  }, [open, tour, step, placement]);
  useEffect(() => {
    if (!open || !active) return;
    const root = access.current?.closest(".mw, .lv-config-workspace");
    const chooseTarget = () => {
      const candidates = [...(root?.querySelectorAll<HTMLElement>(current.target) ?? [])];
      return (
        candidates.find((node) => node.getClientRects().length > 0) ??
        candidates[0] ??
        trigger.current
      );
    };
    let target = chooseTarget();
    if (!target) return;
    const expanded = current.expand && target instanceof HTMLDetailsElement ? target : null;
    const wasOpen = expanded?.open;
    if (expanded) expanded.open = true;
    const revealTarget = () => {
      target = chooseTarget();
      if (!target) return;
      // Reveal a collapsed command menu, but leave the menu being explained
      // closed when its summary is the target itself.
      for (
        let parent = target.parentElement;
        parent && parent !== root;
        parent = parent.parentElement
      ) {
        if (
          parent instanceof HTMLDetailsElement &&
          parent.firstElementChild !== target &&
          !parent.open
        )
          parent.open = true;
      }
      const r = rectOf(target);
      if (r.bottom <= r.top || r.top < 56 || r.bottom > window.innerHeight - 32)
        target.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: "instant" });
    };
    revealTarget();
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = bubble.current?.getBoundingClientRect();
        const viewport = window.visualViewport;
        if (!target) return;
        setPlacement(
          placeCoach(
            rectOf(target),
            { width: box?.width || 320, height: box?.height || 220 },
            {
              width: viewport?.width ?? window.innerWidth,
              height: viewport?.height ?? window.innerHeight,
              left: viewport?.offsetLeft ?? 0,
              top: viewport?.offsetTop ?? 0,
            },
            Boolean(current.camera),
          ),
        );
      });
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    const observeLayout = () => {
      observer?.disconnect();
      if (bubble.current) observer?.observe(bubble.current);
      // Toolbar wrapping or a loading message can move a control without
      // resizing that control. Track its layout ancestors as well.
      for (let node: Element | null = target; node; node = node.parentElement) {
        observer?.observe(node);
        if (node === root) break;
      }
    };
    observeLayout();
    const resize = () => {
      revealTarget();
      observeLayout();
      measure();
    };
    window.addEventListener("resize", resize);
    document.addEventListener("scroll", measure, true);
    window.visualViewport?.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("scroll", measure);
    return () => {
      cancelAnimationFrame(frame);
      if (expanded && !wasOpen) expanded.open = false;
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("scroll", measure, true);
      window.visualViewport?.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("scroll", measure);
    };
  }, [open, active, current]);
  const move = (next: number) => {
    setStep(next);
    setPlacement(null);
  };
  return (
    <div ref={access} className={renderLauncher ? "ss-guide-access mw-help-access" : "ss-guide-access"}>
      {renderLauncher ? renderLauncher((next, index = 0) => { returnToModel.current = false; show(next ?? variant, index); }, trigger) : <>
      <button
        ref={trigger}
        type="button"
        className="ss-help-trigger"
        aria-haspopup="dialog"
        onClick={() => {
          returnToModel.current = false;
          show(variant);
        }}
      >
        <BookOpen size={18} aria-hidden="true" />
        {t(variant === "sensor" ? "Guide de l’atelier 3D" : "Guide du configurateur")}
      </button>
      {variant === "sensor" && modelReady ? (
        <button
          ref={modelTrigger}
          type="button"
          className="ss-help-trigger"
          aria-haspopup="dialog"
          onClick={() => {
            returnToModel.current = true;
            show("model");
          }}
        >
          {t("Guide du modèle importé")}
        </button>
      ) : null}
      </>}
      <Dialog.Root modal={false} open={open && active} onOpenChange={setOpen}>
        <Dialog.Portal>
          {placement && (
            <div
              className="ss-coach-focus"
              aria-hidden="true"
              style={{
                left: placement.target.left,
                top: placement.target.top,
                width: placement.target.right - placement.target.left,
                height: placement.target.bottom - placement.target.top,
              }}
            />
          )}
          <Dialog.Content
            ref={bubble}
            className="ss-coach"
            data-tour={tour}
            data-step={step + 1}
            data-side={placement?.side}
            style={{
              left: placement?.left ?? 8,
              top: placement?.top ?? 8,
              visibility: placement ? "visible" : "hidden",
            }}
            onOpenAutoFocus={(e) => {
              e.preventDefault();
              heading.current?.focus({ preventScroll: true });
            }}
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              (returnToModel.current && !renderLauncher ? modelTrigger : trigger).current?.focus({
                preventScroll: true,
              });
            }}
            onInteractOutside={(e) => e.preventDefault()}
            onEscapeKeyDown={(e) => e.stopPropagation()}
          >
            <div className="ss-coach-heading">
              <span className="t-caption t-metric" aria-label={`${step + 1} / ${steps.length}`}>
                {step + 1} / {steps.length}
              </span>
              <Dialog.Close className="ss-coach-close" aria-label={t("Fermer le guide")}>
                <X size={18} aria-hidden="true" />
              </Dialog.Close>
            </div>
            <div className="ss-coach-body" aria-live="polite" aria-atomic="true">
              <Dialog.Title ref={heading} tabIndex={-1} className="t-title-s">
                {t(current.title)}
              </Dialog.Title>
              <Dialog.Description className="t-body">{t(current.body)}</Dialog.Description>
              {current.camera ? (
                <div key={current.camera} className="ss-coach-gestures">
                  <div className="ss-coach-mouse">
                    <p className="t-body"><ZoomIn size={26} aria-hidden="true"/><strong>{t("Molette : zoomer")}</strong><ArrowUpDown size={24} aria-hidden="true"/></p>
                    <p className="t-body"><Move size={30} aria-hidden="true"/><strong>{t(current.camera === "sensor" ? "Ctrl + glisser : déplacer la vue" : "Glisser : déplacer la vue")}</strong></p>
                  </div>
                  <div className="ss-coach-touch">
                    <p className="t-body"><ZoomIn size={26} aria-hidden="true"/><strong>{t("Pincer à deux doigts : zoomer")}</strong></p>
                    <p className="t-body"><Move size={30} aria-hidden="true"/><strong>{t("Glisser à deux doigts : déplacer la vue")}</strong></p>
                  </div>
                </div>
              ) : tour === "sensor" && step === 0 ? (
                <p className="t-caption">{t("Vitesse règle la vitesse de lecture.")}</p>
              ) : null}
            </div>
            <footer className="ss-coach-footer">
              <button
                type="button"
                className="ss-coach-skip t-caption"
                onClick={() => setOpen(false)}
              >
                {t("Passer le guide")}
              </button>
              <div>
                {step > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    aria-label={t("Précédent")}
                    onClick={() => move(step - 1)}
                  >
                    <ArrowLeft size={18} aria-hidden="true" />
                  </Button>
                )}
                <Button
                  type="button"
                  onClick={() => (step === steps.length - 1 ? setOpen(false) : move(step + 1))}
                >
                  {t(step === steps.length - 1 ? "À moi d’essayer" : "Suivant")}
                </Button>
              </div>
            </footer>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
