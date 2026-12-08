import { createPortal } from "react-dom";
import { LanguagePicker, useLocale } from "@/lib/i18n/react";
import { t } from "@/lib/i18n/core";
import { BrandLogo } from "@/components/standex/brand-logo";

/** Panneau contextuel de l'espace projet.
 *
 * Le projet reste visible et accessible derrière : on n'utilise PAS de dialogue
 * modal force-monté, qui masquerait tout le reste de la page aux technologies
 * d'assistance même refermé. Quand le panneau est fermé, son contenu reste
 * monté mais réellement masqué (`hidden` ET `display:none`) : un brouillon en
 * cours n'est jamais perdu, et rien de caché ne reste atteignable au clavier.
 *
 * Le rappel de focus ne dépend QUE de l'ouverture : la fonction `onOpenChange`
 * est conservée dans une ref, sinon chaque frappe recréant la fonction dans le
 * parent relancerait l'effet et volerait le focus du champ en cours de saisie.
 */
import { useCallback, useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { X, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface WorkspacePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Conserve le contenu monté une fois ouvert (brouillons préservés). */
  keepMounted?: boolean;
  /** Occupe tout l'écran disponible au lieu d'un panneau latéral.
   * Le contenu reste le MÊME et reste monté : rien n'est réinitialisé. */
  fullscreen?: boolean;
  /** Libellé de l'action de retour, quand elle diffère de « Retour ». */
  backLabel?: string;
  onBack?: () => void;
  children: ReactNode;
  navigation?: ReactNode;
  /** Repère porté par la barre, à droite du titre (couple testé, état
   * d'enregistrement). Il vit dans la barre, jamais dans le corps de l'écran. */
  badge?: ReactNode;
  /** Corps pleine hauteur, sans marge ni défilement propre : l'écran interne
   * gère sa propre mise en page (atelier 3D). */
  bare?: boolean;
  /** Affiche le choix de langue dans les panneaux plein écran sans menu. */
  languagePicker?: boolean;
  /** The child supplies the shared header while its own configuration is open. */
  hideHeader?: boolean;
}

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';

// Secondary panels (e.g. Documents in a level review) must close before their
// parent journey. Share the scroll lock until the last open panel closes.
const openPanels: HTMLElement[] = [];
let bodyOverflowBeforePanels = "";

function focusableIn(root: HTMLElement | null): HTMLElement[] {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.offsetParent !== null || el.getClientRects().length > 0,
  );
}

export function WorkspacePanel({
  open,
  onOpenChange,
  title,
  description,
  keepMounted = false,
  fullscreen = false,
  backLabel,
  onBack,
  children,
  navigation,
  badge,
  bare = false,
  languagePicker = false,
  hideHeader = false,
}: WorkspacePanelProps) {
  useLocale();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const openedOnce = useRef(false);
  const restoreTo = useRef<HTMLElement | null>(null);
  // La callback vit dans une ref : l'effet ne doit pas se relancer quand le
  // parent recrée la fonction à chaque frappe.
  const changeRef = useRef(onOpenChange);
  changeRef.current = onOpenChange;
  if (open) openedOnce.current = true;

  useEffect(() => {
    if (!open) return;
    restoreTo.current = (document.activeElement as HTMLElement | null) ?? null;
    panelRef.current?.focus({ preventScroll: true });
    const element = panelRef.current;
    if (!element) return;
    if (!openPanels.length) bodyOverflowBeforePanels = document.body.style.overflow;
    openPanels.push(element);
    document.body.style.overflow = "hidden";
    // Un panneau s'ouvre TOUJOURS en haut : la fenêtre et le corps du panneau
    // sont remis à zéro, sinon on arrive au pied de l'écran précédent.
    window.scrollTo({ top: 0 });
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (openPanels.at(-1) === element && e.key === "Escape" && !e.defaultPrevented && !(e.target instanceof Element && e.target.closest('[role="dialog"],[role="alertdialog"]'))) {
        e.preventDefault();
        e.stopPropagation();
        changeRef.current(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      const index = openPanels.indexOf(element);
      if (index >= 0) openPanels.splice(index, 1);
      if (!openPanels.length) document.body.style.overflow = bodyOverflowBeforePanels;
      const back = restoreTo.current;
      if (back && document.contains(back) && (back.offsetParent !== null || back.getClientRects().length > 0)) back.focus();
    };
  }, [open]);

  /** Tab reste DANS le panneau : rien derrière le fond n'est atteignable.
   * Les contenus portalisés (Radix Select, menus) gèrent eux-mêmes leur focus
   * et leurs évènements ne remontent pas ici : ils ne sont pas perturbés. */
  const onKeyDown = useCallback((e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || openPanels.at(-1) !== panelRef.current) return;
    const nodes = focusableIn(panelRef.current);
    if (nodes.length === 0) {
      e.preventDefault();
      panelRef.current?.focus({ preventScroll: true });
      return;
    }
    const first = nodes[0]!;
    const last = nodes[nodes.length - 1]!;
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === panelRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }, []);

  // Rien à rendre tant que le panneau n'a jamais été ouvert.
  if (!open && !(keepMounted && openedOnce.current)) return null;

  if (typeof document === "undefined") return null;
  return createPortal(
    <div data-readable>
      {open ? (
        <button
          type="button"
          aria-label={t("Fermer le panneau")}
          tabIndex={-1}
          className="workspace-panel-backdrop fixed inset-0 z-40 cursor-default"
          onClick={() => changeRef.current(false)}
        />
      ) : null}
      <div
        ref={panelRef}
        role="region"
        aria-label={title}
        tabIndex={-1}
        hidden={!open}
        onKeyDown={onKeyDown}
        className={
          open
            ? `workspace-panel-shell fixed z-50 flex flex-col bg-background outline-none ${
                fullscreen ? "inset-0 w-full" : "inset-y-0 right-0 w-full sm:max-w-3xl lg:max-w-4xl"
              }`
            : "hidden"
        }
      >
        {!hideHeader ? <WorkspacePanelHeader title={title} {...(description !== undefined ? {description} : {})} bare={bare} badge={badge} languagePicker={languagePicker} navigation={navigation} {...(backLabel !== undefined ? {backLabel} : {})} {...(onBack ? {onBack} : {})} onClose={() => changeRef.current(false)} /> : null}
        <div
          ref={bodyRef}
          data-workshop-scroll=""
          className={
            bare
              ? "workspace-panel-bare min-h-0 min-w-0 flex-1 overflow-hidden"
              : "min-h-0 min-w-0 flex-1 scroll-smooth overflow-y-auto px-4 py-7 sm:px-6"
          }
        >
          {children}
        </div>
      </div>
    </div>, document.body
  );
}


export function WorkspacePanelHeader({title, description, bare, badge, languagePicker, navigation, backLabel, onBack, onClose}: Pick<WorkspacePanelProps, "title" | "description" | "bare" | "badge" | "languagePicker" | "navigation" | "backLabel" | "onBack"> & {onClose: () => void}) {
  useLocale();
  return (
        <div className="workspace-panel-header shrink-0 material sticky top-0 z-10 min-h-14 items-center gap-3 border-b border-[var(--hairline)] px-4 sm:px-6">
          {onBack ? (
            <Button
              variant="ghost"
              className="min-h-11 text-base"
              aria-label={backLabel ?? t("Retour")}
              onClick={onBack}
            >
              <ArrowLeft className="h-4 w-4" />{" "}
              <span className="hidden sm:inline">{backLabel ?? t("Retour")}</span>
            </Button>
          ) : null}
          <div className="workspace-panel-heading flex min-w-0 items-center gap-3">
            {/* Point 11 : la marque et le nom de l'outil restent visibles dans
                les panneaux plein écran, où l'en-tête d'application est masqué.
                Le logo n'est jamais recomposé : bloc « S » sous le plancher de
                charte du verrou complet. */}
            <div className="workspace-panel-brand flex shrink-0 items-center gap-2">
              <BrandLogo variant="mark" height={22} clearance={false} alt="" />
              <span className="app-header-tool t-label">Sensor Studio</span>
            </div>
            <h2 className="workspace-panel-title t-title-s">{title}</h2>
            {!bare ? badge : null}
            {description ? <p className="sr-only">{description}</p> : null}
          </div>
          {bare && badge ? <div className="workspace-panel-context min-w-0">{badge}</div> : null}
          {languagePicker ? <LanguagePicker /> : null}
          {navigation}
          <Button
            variant="ghost"
            className="min-h-11 text-base"
            aria-label={t("Fermer")}
            onClick={onClose}
          >
            <X className="h-4 w-4" /> <span className="hidden sm:inline">{t("Fermer")}</span>
          </Button>
        </div>
  );
}
