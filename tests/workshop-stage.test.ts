import { cycleSeconds, playbackStep } from "../src/lib/standex/machine-playback";
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

/**
 * Lot 2 — l'atelier recadré.
 *
 * Ces tests portent sur la COQUILLE : disposition, bandeau de verdict,
 * chronologie, réglages repliés. Ils vérifient aussi ce qui ne doit PAS avoir
 * bougé : aucun moteur de montage ou de magnétisme n'est réécrit, et aucun
 * contrôle existant n'a disparu de l'écran — il a seulement été replié.
 */
const WORKSHOP = readFileSync("src/components/standex/workshop/workshop.tsx", "utf8");
const CSS = readFileSync("src/components/standex/workshop/workshop.css", "utf8");
const PANEL = readFileSync("src/components/leadmagnet/workspace-panel.tsx", "utf8");
const SPACE = readFileSync("src/components/leadmagnet/design-space.tsx", "utf8");
const SCENE = readFileSync("src/components/standex/workshop/scene.tsx", "utf8");

describe("ouverture d'un couple depuis les cartes", () => {
  test("le cadrage par défaut contient le couple entier, capteur ET aimant", () => {
    expect(WORKSHOP).toContain('setFocus("assembly")');
    expect(WORKSHOP).not.toContain('setFocus("sensor")');
  });
  test("la source des distances n'est répétée sur la scène que si elle est fictive", () => {
    expect(WORKSHOP).toContain('{basis === "fictitious" ? (');
  });
  test("l'aimant est posé à la pose suggérée par le gabarit publié", () => {
    expect(WORKSHOP).toContain("suggestPose(guided)");
    expect(WORKSHOP).toContain("applySuggestion(guided, proposal.suggestion)");
    expect(WORKSHOP).toContain("workshopPatchFromMounting(applied.mounting");
  });
  test("un montage déjà enregistré ou déjà couvert n'est jamais réécrit", () => {
    expect(WORKSHOP).toContain("if (saved !== null) return;");
    expect(WORKSHOP).toContain('if (guided.computed?.coverage === "covered") return;');
  });
  test("la démonstration à distances fictives n'est pas un point de départ", () => {
    expect(WORKSHOP).toContain("if (!isFictitiousSensor(config.sensorId) && config.mode");
  });
});

describe("barre et disposition", () => {
  test("le corps de l'atelier occupe le panneau sans marge ni défilement propre", () => {
    expect(PANEL).toContain("bare?: boolean");
    expect(PANEL).toContain('"workspace-panel-bare min-h-0 min-w-0 flex-1 overflow-hidden"');
    expect(SPACE).toMatch(/bare\s+backLabel/);
  });
  test("la barre porte le couple testé et l'état d'enregistrement", () => {
    expect(PANEL).toContain("badge?: ReactNode");
    expect(SPACE).toContain('data-testid="workshop-save-state"');
    expect(SPACE).toContain("${workshop.sensorId} + ${workshop.magnetModel}");
  });
  test("la colonne adaptative porte le seul défilement des commandes", () => {
    expect(CSS).toContain("grid-template-columns: clamp(360px, 22vw, 400px) minmax(0, 1fr)");
    expect(CSS).toMatch(/\.mw-stage \.mw-controls \{[^}]*overflow-y: auto/s);
    expect(CSS).toMatch(/\.mw-guide-body \{[^}]*overflow: visible/s);
    expect(CSS).toMatch(/\.mw-part-tree \{[^}]*overflow: visible/s);
  });
  test("sous 1024 px, tout s'empile et la scène reste en tête", () => {
    expect(CSS).toMatch(
      /@media \(max-width: 1023px\) \{\s*\.mw-stage \.mw-stage-grid \{\s*grid-template-columns: minmax\(0, 1fr\)/,
    );
    expect(CSS).toMatch(/\.mw-stage \.mw-main \{\s*order: 1;/);
    expect(CSS).toMatch(/\.mw-stage \.mw-controls \{\s*order: 2;/);
  });
  test("la scène utilise la hauteur restante sans plafond rigide", () => {
    expect(CSS).toMatch(/\.mw-stage \.mw-canvas \{[^}]*flex: 1 1 auto[^}]*max-height: none/s);
  });
  test("les cinq étapes du parcours tiennent sur deux colonnes entières", () => {
    // « Installation » ne se coupe plus en deux : deux colonnes, jamais trois.
    expect(CSS).toMatch(/\.mw-guide-steps \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/s);
    expect(CSS).not.toContain("minmax(104px, 1fr)");
    // Une cinquième étape seule occupe toute la largeur.
    expect(CSS).toContain(".mw-guide-steps button:nth-child(odd):last-child { grid-column: 1 / -1; }");
  });
});

describe("bandeau de verdict", () => {
  test("les quatre situations sont distinctes et nommées", () => {
    for (const kind of ["expected", "none", "undocumented", "unpublished"])
      expect(WORKSHOP).toContain(`"${kind}"`);
    expect(WORKSHOP).toContain("Détection prévue — ferme à {0} mm, ouvre à {1} mm");
    expect(WORKSHOP).toContain("Pas de détection sur ce cycle");
    expect(WORKSHOP).toContain("Position non documentée — Standex peut la mesurer pour vous");
    expect(WORKSHOP).toContain("Distances non publiées pour ce couple");
  });
  test("les seuils affichés sont ceux du couple lu par le moteur", () => {
    expect(WORKSHOP).toContain(
      'msg("Détection prévue — ferme à {0} mm, ouvre à {1} mm", [pull, drop])',
    );
  });
  test("hors couverture, le message du moteur est repris mot pour mot", () => {
    expect(WORKSHOP).toContain("{t(computed.mainMessage)}");
    expect(WORKSHOP).toContain('data-testid="verdict-main-message"');
  });
  test("le bandeau ne contient plus de CTA d'essai concurrent", () => {
    expect(WORKSHOP).not.toContain('data-testid="ask-trial"');
  });
  test("le bandeau est au-dessus de la scène et fait au moins 64 px", () => {
    const verdict = WORKSHOP.indexOf("{placementInformation}");
    const scene = WORKSHOP.indexOf('className={"mw-canvas"');
    expect(verdict).toBeGreaterThan(0);
    expect(scene).toBeGreaterThan(verdict);
    expect(CSS).toMatch(/\.mw-verdict-bar \{[^}]*min-block-size: 64px/s);
  });
  test("le bloc de limites retiré ne surcharge plus le bandeau", () => {
    expect(WORKSHOP).not.toContain("Valeurs typiques Standex · Ce que ce résultat ne dit pas ⌄");
  });
});

describe("colonne de gauche : réglages essentiels", () => {
  test("position et activation restent ouvertes ; la lecture sort du défilement", () => {
    const column = WORKSHOP.slice(
      WORKSHOP.indexOf('<aside className="mw-controls">'),
      WORKSHOP.indexOf('<section className="mw-main"'),
    );
    // Modèle importé : le parcours guidé passe en premier, sans gabarit D1/D3 ;
    // la sensibilité reste accessible juste après lui.
    expect(column).toContain("{!machine && approachPicker}");
    expect(column).toContain("{!machine && activationDistanceControl}");
    expect(column).toContain("{machine && activationDistanceControl}");
    expect(column).not.toContain("{renderPlayButton()}");
    const playback = WORKSHOP.indexOf('className="mw-playback-bar"');
    const grid = WORKSHOP.indexOf('className="mw-stage-grid"');
    expect(playback).toBeGreaterThan(0);
    expect(playback).toBeLessThan(grid);
    expect(WORKSHOP.slice(playback, grid)).toContain("{renderPlayButton()}");
    expect(column).toContain("{advancedSettings}");
    // Aucun réglage avancé n'est ouvert directement dans la colonne.
    expect(column).not.toContain("Orientation sur la machine");
    expect(column).not.toContain("{travelControls}");
  });
  test("deux positions principales sont proposées sans réécrire une pose F1", () => {
    expect(WORKSHOP).toContain(
      'const WORKSHOP_D1_LABEL = contextual("Face à face", "workshop.position.d1")',
    );
    expect(WORKSHOP).toContain('label: WORKSHOP_D1_LABEL');
    expect(WORKSHOP).toContain('label: t("Dans l’alignement")');
    expect(WORKSHOP).not.toContain('label: "Parallèle"');
    expect(WORKSHOP).not.toContain('label: "Perpendiculaire"');
    expect(WORKSHOP).toContain('config.geometry === "F1"');
    expect(WORKSHOP).toContain('data-testid="legacy-approach-notice"');
  });
  test("les curseurs décrivent les écarts physiques sans les confondre avec le contact", () => {
    expect(WORKSHOP).toContain('label={t("Écart au départ")}');
    expect(WORKSHOP).toContain('label={t("Écart au plus près")}');
    expect(WORKSHOP).not.toContain('label={t("Position ouverte")}');
    expect(WORKSHOP).not.toContain('label={t("Position fermée")}');
  });
  test("la distance d'activation utilise les seuils nominaux de l'approche", () => {
    expect(WORKSHOP).toContain("nominalSensitivityRowsFor(");
    expect(WORKSHOP).toContain('t("Distance d’activation")');
    expect(WORKSHOP).toContain("selectedActivationIndex >= 0");
    expect(WORKSHOP).toContain("applySuggestedActivation");
    expect(WORKSHOP).not.toContain("Math.max(0, selectedActivationIndex)");
    expect(WORKSHOP).toContain('msg("Choisir environ {0} mm (classe {1})"');
    expect(WORKSHOP).toContain('msg("Environ {0} mm (classe {1})"');
    expect(WORKSHOP).toContain('classKind === "switch_model"');
  });
  test("la navigation en quatre étapes a disparu", () => {
    expect(WORKSHOP).not.toContain("setStep");
    expect(WORKSHOP).not.toContain("Étape {0} sur {1}");
  });
  test("aucun contrôle avancé n'a été supprimé : tout est replié", () => {
    for (const label of [
      "Configuration du contact",
      "Orientation sur la machine",
      "Position et environnement",
      "Orientation de l'aimant",
      "Trajectoire",
      "Comportement recherché",
      "Longueur de câble retenue",
      "Reprendre un montage",
      "Échelle du champ fictif",
    ])
      expect(WORKSHOP).toContain(label);
    expect(WORKSHOP).toContain("<GuidedSuggestion");
    expect(WORKSHOP).toContain("<MachineControls");
    expect(WORKSHOP).not.toContain("<SensitivityComparison");
    expect(WORKSHOP).not.toContain('data-testid="published-rows"');
  });
  test("les réglages avancés sont répartis dans exactement trois catégories", () => {
    expect(WORKSHOP.match(/className="mw-advanced-category"/g)).toHaveLength(3);
    for (const label of [
      "Choix du produit",
      "Choix de l’aimant",
      "Positionnement du capteur et de l’aimant",
    ]) expect(WORKSHOP).toContain(`t("${label}")`);
    expect(WORKSHOP).toContain("useState(initialCableOpen)");
  });
  test("le choix de l'aimant ne répète pas sa carte et le câble sépare produit et trajet", () => {
    const magnetSection = WORKSHOP.slice(
      WORKSHOP.indexOf('data-testid="advanced-magnet"'),
      WORKSHOP.indexOf('data-testid="advanced-positioning"'),
    );
    expect(magnetSection).not.toContain('className="mw-product"');
    expect(magnetSection).toContain('msg("Correspondance documentaire : {0}"');
    expect(WORKSHOP).not.toContain('data-testid="cable-tool-toggle"');
    expect(WORKSHOP).not.toContain("Pointer le câble dans la 3D");
  });
});

describe("chronologie et lecture", () => {
  test("un aller-retour dure 6 secondes en lecture normale", () => {
    // Lecture au temps écoulé : 6 s d'images de 16 ms mènent exactement à la fin.
    expect(cycleSeconds(null)).toBe(6);
    let p = 0;
    for (let t = 0; t < 5900; t += 16) p = playbackStep(p, 16, 6, false);
    expect(p).toBeLessThan(1);
    for (let t = 0; t < 200; t += 16) p = playbackStep(p, 16, 6, false);
    expect(p).toBe(1);
    expect(WORKSHOP).toContain("playbackStep(v, dt, seconds, playbackSpeed)");
  });
  test("la lecture lente reste disponible dans les réglages avancés", () => {
    expect(WORKSHOP).toContain('t("Vitesse de lecture")');
    // Lent = 12 s pour un aller-retour.
    expect(playbackStep(0, 200, 6, true)).toBeCloseTo(200 / 12000, 9);
  });
  test("la chronologie utilise les mêmes échantillons que la scène", () => {
    const cycle = WORKSHOP.slice(WORKSHOP.indexOf('className="mw-cycle"'));
    expect(cycle).toContain("result.samples");
    expect(cycle).toContain("timelineContacts.map");
    expect(cycle).not.toContain("Position ouverte");
    expect(cycle).not.toContain("Position fermée");
    expect(cycle).not.toContain("Un aller-retour");
  });
  test("la chronologie fait au moins 84 px", () => {
    expect(CSS).toMatch(/\.mw-stage \.mw-cycle \{[^}]*min-block-size: 84px/s);
  });
});

describe("enregistrement et sortie", () => {
  test("le montage est enregistré automatiquement après 800 ms", () => {
    expect(WORKSHOP).toContain("setTimeout(() => void save(), 800)");
  });
  test("l'enregistrement emprunte le chemin existant, sans autre écriture", () => {
    expect(WORKSHOP).toContain("onSaveState?.(saving ?");
  });
  test("« Voir le résultat » ouvre l'écran Résultat avec l'essai enregistré", () => {
    expect(WORKSHOP).toContain('t("Valider ce choix et voir le résultat")');
    // Le verdict remonte de l'atelier : l'écran Résultat ne le recalcule pas.
    expect(WORKSHOP).toContain("onResult(testedPair())");
    expect(SPACE).toContain("onResult={(result) => {");
    expect(SPACE).toContain("recordResult(result)");
    expect(SPACE).toContain('setTab("resultat")');
  });
  test("le bloc de demande d'essai est retiré du formulaire final", () => {
    expect(SPACE).not.toContain('data-testid="trial-request"');
    expect(SPACE).toContain(
      "if (workshopDraftRef.current) applyWorkshopConfig(workshopDraftRef.current)",
    );
  });
});

describe("scène : plus d'étiquettes superposées", () => {
  test("le badge flottant d'état est absent de toutes les vues", () => {
    expect(WORKSHOP).not.toContain("mw-live-state");
  });
  test("les cotes « ferme / ouvre » ne sont plus dessinées dans la 3D", () => {
    expect(SCENE).not.toContain('t(i === 0 ? "Ferme" : "Ouvre")');
    // Les repères de distance eux-mêmes restent affichés.
    expect(SCENE).toContain("function ReferenceMarkers");
  });
  test("les calques et la légende vivent dans le menu Affichage", () => {
    expect(WORKSHOP).toContain('data-testid="display-menu"');
    expect(WORKSHOP).toContain('t("Affichage ⌄")');
    expect(WORKSHOP).toContain('t("Recadrer")');
  });
});

describe("aucun moteur n'a été touché", () => {
  test("le calcul reste importé, jamais recopié dans la coquille", () => {
    for (const forbidden of ["function evaluateCoverage", "function simulateMounting("])
      expect(WORKSHOP).not.toContain(forbidden);
    expect(WORKSHOP).toContain('from "@/lib/standex/mounting"');
  });
});
