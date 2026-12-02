import { useEffect, useRef, useState } from "react";
import { BookOpen, MousePointer2, SlidersHorizontal, Play, CircuitBoard, MoveHorizontal, Box, Check, Droplets } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n/core";
import { useLocale } from "@/lib/i18n/react";
import { HelpDialog } from "./help-dialog";

type Tour = "sensor" | "level" | "model";
type Step = { title: string; body: string; touch?: string; icon: typeof BookOpen; zone: "scene" | "controls" | "actions" | "reading" | "timeline" };
// i18n-canonical: guide copy is translated at render time.
export const WORKSHOP_TOURS: Record<Tour, readonly Step[]> = {
  sensor: [
    { title: "Explorer la vue 3D", body: "Molette : zoomer ou dézoomer. Cliquez et glissez pour tourner. Ctrl + clic et glissement : déplacer la vue.", touch: "Sur écran tactile : un doigt pour tourner, deux doigts pour déplacer et pincer pour zoomer.", icon: MousePointer2, zone: "scene" },
    { title: "Choisir ce qui est visible", body: "Ouvrez « Affichage » en haut à droite de la scène pour afficher les noms, les distances, le champ magnétique et les contacts.", icon: SlidersHorizontal, zone: "scene" },
    { title: "Lancer le mouvement", body: "Le bouton bleu azur lance le mouvement de l’aimant. Cliquez à nouveau pour mettre en pause. « Vitesse » ajuste la vitesse de lecture.", icon: Play, zone: "actions" },
    { title: "Lire le circuit électrique", body: "Le circuit à droite de la scène montre l’ouverture ou la fermeture du contact et le passage du courant. Il suit la position affichée ; c’est une illustration, pas une validation du montage réel.", icon: CircuitBoard, zone: "reading" },
    { title: "Examiner une position précise", body: "Déplacez le curseur sous la scène pour parcourir le mouvement et observer le contact à une position précise.", icon: MoveHorizontal, zone: "timeline" },
    { title: "Ajuster le capteur et l’aimant", body: "Les réglages à gauche permettent de choisir la disposition, le mouvement et la sensibilité disponible pour ce capteur. Sur petit écran, faites défiler pour retrouver ces réglages.", icon: SlidersHorizontal, zone: "controls" },
    { title: "Essayer avec un objet réel", body: "Choisissez « Importer mon modèle 3D » ou « Essayer un modèle de démonstration » dans « Modèle et résultat ». Un second guide vous accompagne après le chargement.", icon: Box, zone: "actions" },
    { title: "Valider ce choix et voir le résultat", body: "Quand vous avez terminé, ce bouton ouvre le résultat de votre essai. Vous pourrez revenir à l’atelier pour ajuster votre choix.", icon: Check, zone: "actions" },
  ],
  model: [
    { title: "Choisir la pièce mobile", body: "Dans le guide du modèle, sélectionnez la pièce ou les pièces qui doivent bouger ensemble. Les autres pièces restent fixes.", icon: Box, zone: "controls" },
    { title: "Définir le mouvement", body: "Choisissez une translation ou une rotation, puis précisez la direction, la course ou l’axe. Confirmez le mouvement avant de lancer l’essai.", icon: MoveHorizontal, zone: "controls" },
    { title: "Placer le capteur et l’aimant", body: "Dans « Installation », placez chaque composant sur son support et vérifiez son orientation. Le capteur et l’aimant suivent les pièces auxquelles ils sont attachés.", icon: SlidersHorizontal, zone: "controls" },
    { title: "Essayer le montage", body: "Lancez le mouvement, observez le circuit et utilisez le curseur pour examiner les positions clés. Ajustez le montage avant de valider votre choix.", icon: Play, zone: "actions" },
  ],
  level: [
    { title: "Explorer la cuve", body: "Utilisez la molette pour zoomer et cliquez-glissez pour déplacer la vue en coupe. Cette vue garde son orientation pour faciliter la lecture des niveaux.", touch: "Sur écran tactile : pincez pour zoomer et déplacez deux doigts pour déplacer la vue.", icon: MousePointer2, zone: "scene" },
    { title: "Régler votre configuration", body: "Choisissez le mode de détection, l’orientation, la fixation et les niveaux à détecter dans les réglages. Sur mobile, ils se trouvent sous la simulation.", icon: SlidersHorizontal, zone: "controls" },
    { title: "Faire varier le liquide", body: "Le bouton bleu azur lance la simulation. Choisissez remplissage ou vidange, ou déplacez le curseur sous la cuve pour atteindre une hauteur précise.", icon: Droplets, zone: "timeline" },
    { title: "Lire le niveau et les contacts", body: "Le moniteur accompagne la cuve et indique le niveau ou les seuils franchis. Ouvrez le détail des signaux électriques pour examiner les contacts. La lecture reste illustrative.", icon: CircuitBoard, zone: "reading" },
    { title: "Continuer vers le résultat", body: "Quand la configuration vous convient, continuez vers le résultat pour revoir le produit, le câble et la connexion, puis préparer l’échange avec Standex.", icon: Check, zone: "actions" },
  ],
};

const seenInTab = new Set<string>();
export const tourStorageKey = (tour: Tour) => `standex.workshop-guide.${tour}.v1`;
function seen(tour: Tour) {
  const key = tourStorageKey(tour);
  try { return seenInTab.has(key) || localStorage.getItem(key) === "seen"; } catch { return seenInTab.has(key); }
}
function markSeen(tour: Tour) {
  const key = tourStorageKey(tour);
  try { localStorage.setItem(key, "seen"); } catch { seenInTab.add(key); /* Keep first-use memory when storage is unavailable. */ }
}

export function WorkshopOnboarding({ variant, active = true, modelReady = false, onOpen }: {
  variant: "sensor" | "level"; active?: boolean; modelReady?: boolean; onOpen?: () => void;
}) {
  useLocale();
  const [tour, setTour] = useState<Tour>(variant);
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const modelTrigger = useRef<HTMLButtonElement>(null);
  const returnToModel = useRef(false);
  const pause = useRef(onOpen); pause.current = onOpen;
  const show = (next: Tour) => {
    markSeen(next); setTour(next); setStep(0); setOpen(true); pause.current?.();
  };
  useEffect(() => {
    if (!active) { setOpen(false); return; }
    const offer = () => {
      if (document.visibilityState === "hidden" || open) return;
      if (!seen(variant)) { returnToModel.current = false; show(variant); }
      else if (variant === "sensor" && modelReady && !seen("model")) { returnToModel.current = true; show("model"); }
    };
    offer();
    document.addEventListener("visibilitychange", offer);
    return () => document.removeEventListener("visibilitychange", offer);
  }, [active, variant, modelReady, open]);
  const steps = WORKSHOP_TOURS[tour];
  const current = steps[step]!;
  const Icon = current.icon;
  return <div className="ss-guide-access">
    <button ref={trigger} type="button" className="ss-help-trigger" aria-haspopup="dialog" onClick={() => { returnToModel.current = false; show(variant); }}><BookOpen size={18} aria-hidden="true" />{t(variant === "sensor" ? "Guide de l’atelier 3D" : "Guide du configurateur")}</button>
    {variant === "sensor" && modelReady ? <button ref={modelTrigger} type="button" className="ss-help-trigger" aria-haspopup="dialog" onClick={() => { returnToModel.current = true; show("model"); }}>{t("Guide du modèle importé")}</button> : null}
    <HelpDialog open={open && active} onOpenChange={setOpen} returnFocus={returnToModel.current ? modelTrigger : trigger}
      title={t(tour === "model" ? "Votre modèle en 4 étapes" : tour === "level" ? "Bien démarrer avec le niveau" : "Bien démarrer dans l’atelier 3D")}
      description={t("Un guide rapide, à rouvrir à tout moment avec le bouton Guide.")} footer={<footer className="ss-guide-footer">
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>{t("Passer le guide")}</Button>
        <div>{step > 0 ? <Button type="button" variant="secondary" onClick={() => setStep(s => s - 1)}>{t("Précédent")}</Button> : null}
          <Button type="button" onClick={() => step === steps.length - 1 ? setOpen(false) : setStep(s => s + 1)}>{t(step === steps.length - 1 ? "À moi d’essayer" : "Suivant")}</Button></div>
      </footer>}>
      <nav className="ss-guide-progress" aria-label={t("Étapes du guide")}>
        {steps.map((s, i) => <button key={s.title} type="button" aria-label={`${i + 1}. ${t(s.title)}`} aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)}>{i + 1}</button>)}
      </nav>
      <div className="ss-guide-step" aria-live="polite" aria-atomic="true">
        <div className="ss-guide-location"><Icon size={28} aria-hidden="true" /><h3 className="t-title-s">{t(current.title)}</h3></div>
        <p className="t-body-l">{t(current.body)}</p>
        {current.touch ? <p className="t-body notice-info">{t(current.touch)}</p> : null}
        <div className="ss-guide-map" data-zone={current.zone} aria-hidden="true">
          <div className="ss-map-actions">{t("Commandes")}</div><div className="ss-map-controls">{t("Réglages")}</div>
          <div className="ss-map-scene">{t(tour === "level" ? "Cuve" : "Vue 3D")}</div><div className="ss-map-reading">{t(tour === "level" ? "Niveau" : "Circuit")}</div>
          <div className="ss-map-timeline">{t("Curseur")}</div>
        </div>
      </div>

    </HelpDialog>
  </div>;
}
