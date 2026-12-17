/** Couverture des huit langues et langue d'origine du projet.
 *
 * Ces tests portent sur le comportement réel : inventaire AST des textes
 * d'interface, complétude du dictionnaire, capture et conservation de la
 * langue de départ d'un projet, et non-traduction des textes saisis.
 */
import { describe, expect, test } from "bun:test";
import { inventory } from "../scripts/i18n-inventory";
import messages from "../src/lib/i18n/messages.json";
import {
  LANGUAGES,
  isLocale,
  setLocale,
  t,
  msg,
  localeTag,
  uiError,
  type Locale,
} from "../src/lib/i18n/core";
import { INITIAL_NDA, NDA_FIELD_LABELS, ndaStatusLabel } from "../src/lib/leadmagnet/nda";
import { VARIABLE_FIELDS } from "../src/lib/leadmagnet/nda-docx";
import { createDossier } from "../src/lib/leadmagnet/dossier";
import { buildDossierExport, parseDossierExport } from "../src/lib/leadmagnet/dossier-io";

const dictionary = messages as Record<string, string[]>;
const OTHER: Locale[] = ["en", "zh", "de", "es", "ru", "it", "ja"];
const EXACT_NDA_LABELS: Record<string, readonly string[]> = {
  "Raison sociale du client": [
    "Client legal name",
    "客户法定名称",
    "Rechtlicher Name des Kunden",
    "Razón social del cliente",
    "Юридическое название клиента",
    "Ragione sociale del cliente",
    "顧客の法人名",
  ],
  "Rue du client": [
    "Client street address",
    "客户街道地址",
    "Straße des Kunden",
    "Calle del cliente",
    "Улица клиента",
    "Via del cliente",
    "顧客の住所",
  ],
  "Code postal et ville": [
    "Postal code and city",
    "邮政编码和城市",
    "Postleitzahl und Ort",
    "Código postal y ciudad",
    "Почтовый индекс и город",
    "CAP e città",
    "郵便番号と市区町村",
  ],
  Pays: ["Country", "国家", "Land", "País", "Страна", "Paese", "国"],
  "Nom du signataire client": [
    "Client signatory name",
    "客户签署人姓名",
    "Name der unterzeichnenden Person beim Kunden",
    "Nombre del firmante del cliente",
    "Имя подписанта со стороны клиента",
    "Nome del firmatario del cliente",
    "顧客署名者名",
  ],
  "Fonction du signataire client": [
    "Client signatory position",
    "客户签署人职务",
    "Funktion der unterzeichnenden Person beim Kunden",
    "Cargo del firmante del cliente",
    "Должность подписанта со стороны клиента",
    "Ruolo del firmatario del cliente",
    "顧客署名者の役職",
  ],
};

describe("Couverture des langues de l'interface", () => {
  test("aucun texte d'interface n'échappe au dictionnaire", () => {
    const findings = inventory();
    expect(findings.filter((f) => f.kind === "untranslated")).toEqual([]);
    expect(findings.filter((f) => f.kind === "missing")).toEqual([]);
  });

  test("chaque entrée porte exactement sept traductions non vides", () => {
    // Baseline auditée, enrichie des libellés de la réorganisation de l’atelier,
    // de la variante D1 et de la carte de question (exemple, flèches, invitations).
    // + 10 entrées : points de validation (aimant intégré, acier, blindage, aimants voisins, deux sorties) et revue Hall linéaire.
    // + 22 entrées (lot 1 retours manuels 2026-10-13) : raisons de classement, puces paramétrées, alertes thermiques courtes, filetage, dimensions détectées, aimant intégré ; texte deux sorties remplacé.
    // + 1 compact orientation label; explicit perpendicular accessible name retained.
    // + 13 entrées : configuration câble/connecteur déplacée à l'étape « Résultat » et récapitulatif en lecture seule.
    // + 25 entrées : revue indépendante du lot 1 de l'atelier (import transactionnel, attaches, axes, saisies refusées, démos).
    // + 50 entrées : lot 2 de l'atelier (animations du fichier, raisons de refus, repères de mesure, bras animé).
    // + 105 entrées : laboratoire de détection reed interne staff (2026-10-26), libellés source brochure conservés à l'identique.
    // + 23 entrées : revue indépendante du laboratoire (D5, groupes du bilan, diagnostic contrefactuel, provenance brochure/page web).
    // + 60 entrées : atelier pédagogique interne, volumes et limites scientifiques (8 langues).
    // + 5 entrées : montage importé pédagogique (enveloppes de pièces, chevauchement possible, hachures).
    // + 6 entrées nettes : revue 86e82ae5 (reed recouvert, repère de profondeur, bornes documentaires repliées).
    // + 9 entrées nettes : contre-revue 4311e3ca (lecture en cours, constats nominaux, mode hypothèses).
    // + 25 entrées : lot causes/légendes/lisibilité (diagnostic, remède vérifié, corps générique, Sources et limites).
    // + 2 entrées nettes : constats limités aux essais (bandeau) et détail replié dans Sources et limites.
    // + 14 entrées : lot UX 28/10 (circuit de principe, trois choix de découverte, causes client).
    // + 5 entrées : contre-revue 28/10 (préparation pivot, coupe en pause, rotation honnête).
    // + 3 entrées : préparation pivot adaptative (échec, réessai, orientation non certifiée).
    // + 3 entrées : annulation et limites explicites des orientations préparées.
    // + 6 entrées : retours utilisateur, écart minimal et commutation illustrative.
    // + 2 entrées : coupe par la face plate et aimant hors du plan (C1 %).
    // + 3 entrées : curseur pédagogique de sensibilité.
    // + 2 entrées : décalage en translation et recentrage.
    // + 8 entrées : catalogue, distance, surmoulage et approximation N42.
    // + 7 entrées : MK07, géométrie, câblage et montage.
    // + 10 entries: visible installation rotation and coffee model description.
    // + 8 entries: mounting/movement tools, search explanation and sensitive-specimen search.
    // + 8 entries: printable project brief chapters and decision labels.
    // Customer email access: 25 entries.
    // + 1 entry: internal workspace Beta status.
    // + 52 entries: sales territories, city lookup and profile portraits.
    // + 24 entries: industry routing, assisted identity and transfer disclosure.
    // + 9 entries: four real example GLBs (names, details, motion note).
    // + 1 entry: plain required-industry validation without a separate confirmation.
    // + 21 entries: localized industry labels; Quickbase values remain canonical.
    // + 2 entries: accepted 3D import format and self-contained file requirements.
    // + 2 entries: visible picked point and installation at the current clip pose.
    // + 2 entries: playback rate and rotation-enabled same-face search.
    // - 3 entries: bandeau d'aide Claude et libellé de l'interrupteur retirés.
    // + 6 entries: height, submission confirmation and missing-information dialogs.
    // + 10 entries: restored calendar, common Outlook states and workshop reading rail.
    // + 20 entries: concise instant feedback and progressive workshop explanations.
    // + 4 entries: compact activation facts and product-specific vigilance.
    // + 30 entries: workshop magnet form, dimensions, comparative strength and material discovery.
    // + 209 entries: isolated liquid-level journey, controls and documentary screening.
    // + 13 entries: level application examples, equivalent choices and float spacing.
    // + 49 entries: detection intent, mounting access, float stops and recovery.
    // + 28 entries: centimetre intake, multi-sensor alternatives, threshold monitor and viewport controls.
    // + 1 entry: explain the reachable stem range and automatic point adjustment.
    // + 14 entries: physical point order, local validation and discrete level bars.
    // + 1 entry: automatic feasible position for single high/low intake.
    // + 3 entries: catalogue introduction and compact material guidance.
    // + 31 entries: nine questionnaire audit fixes, clarification and qualification copy.
    // + 18 entries: level requirements, edit action, compact step and honest booking fallback.
    // + 1 entry: readable submission feedback NDA heading.
    // + 6 entries: level feedback, engineering review and optional pressure.
    // + 2 entries: shared level workshop return and simulation actions.
    // + 1 entry: fixed English Play control on the home animation.
    // + 14 entries: local STEP optimization, end sweep and material facets.
    // + 10 entries: compact whole-model orientation tool in the 3D view.
    // + 22 entries: scene controls, portable demos, local retention and gestures.
    // + 11 entries: visible import phases, direct workshop access and opened Display guide.
    // + 18 entries: unified workshop help and consented assistant conversation.
    // + 2 entries: invalid custom cable length and translated plastic housing.
    // + 1 entry: complete unavailable-backend submission message.
    // + 26 entries: contact options, electrical states and package qualifications.
    // Compact downloads, MK06-8-H pinout and variant labels replace the provisional notice.
    // The preselected radio uses the standard contact label in every language.
    // One alignment hint for a magnet outside the detection zone in an imported assembly.
    expect(Object.keys(dictionary)).toHaveLength(5060);
    const broken = Object.entries(dictionary).filter(
      ([, v]) => v.length !== 7 || v.some((x) => typeof x !== "string" || x.trim() === ""),
    );
    expect(broken.map(([k]) => k)).toEqual([]);
  });

  test("une entrée à trous de saisie garde ses trous dans les sept langues", () => {
    const mismatched = Object.entries(dictionary).filter(([source, values]) => {
      const holes = (source.match(/\{\d+\}/g) ?? []).sort().join(",");
      return values.some((v) => (v.match(/\{\d+\}/g) ?? []).sort().join(",") !== holes);
    });
    expect(mismatched.map(([k]) => k)).toEqual([]);
  });

  test("les huit langues sont proposées et ont une étiquette de langue valide", () => {
    expect(LANGUAGES.map((l) => l.id)).toEqual(["fr", "en", "zh", "de", "es", "ru", "it", "ja"]);
    for (const l of LANGUAGES) expect(localeTag(l.id)).toMatch(/^[a-z]{2}-[A-Z]{2}$/);
  });

  test("les huit langues successives ne laissent aucun résidu français sur des textes clés", () => {
    const samples = ["Nouveau projet", "Renommer", "Valider", "Annuler"].filter(
      (s) => dictionary[s],
    );
    expect(samples.length).toBeGreaterThan(0);
    for (const locale of OTHER)
      for (const source of samples) expect(t(source, locale)).not.toBe(source);
  });

  test("l'entrée et les repères des six questions sont complets dans les huit langues", () => {
    const questionnaireCopy = [
      "Trouvez le capteur adapté à votre projet.",
      "Répondez à quelques questions pour explorer les capteurs proposés, puis les tester dans l’atelier 3D.",
      "Des capteurs proposés, à essayer dans votre montage en 3D.",
      "À la fin : les capteurs proposés pour votre application.",
      "Encore 2 questions avant de découvrir les capteurs proposés.",
      "Dernière question avant de découvrir les capteurs proposés.",
      "Voir les capteurs proposés",
      "Votre réponse",
      "Précisions facultatives",
      "Facultatif : comment fixer le capteur ?",
      "Afficher l'exemple {0}",
    ];
    for (const source of questionnaireCopy) {
      expect(dictionary[source], source).toHaveLength(7);
      for (const locale of OTHER)
        expect(t(source, locale), `${locale}: ${source}`).not.toBe(source);
    }
  });

  test("les références et unités ne sont jamais traduites", () => {
    for (const locale of OTHER) {
      expect(t("MK03", locale)).toBe("MK03");
      expect(t("MK24-A-J", locale)).toBe("MK24-A-J");
      expect(t("XHP-2", locale)).toBe("XHP-2");
    }
  });

  test("un texte à trous reste utilisable dans une autre langue", () => {
    const out = msg("Renommer le projet « {0} »", ["Vanne K"], "de");
    expect(out).toContain("Vanne K");
    expect(out).not.toContain("{0}");
  });

  test("les six libellés NDA saisis dans Studio ont une traduction exacte dans chaque langue", () => {
    expect(
      VARIABLE_FIELDS.filter(({ standexOnly, signatureOnly }) => !standexOnly && !signatureOnly).map(({ label }) => label),
    ).toEqual(Object.keys(EXACT_NDA_LABELS));
    expect(NDA_FIELD_LABELS.map(([, label]) => label)).toEqual(
      VARIABLE_FIELDS.filter(({ standexOnly, signatureOnly }) => !standexOnly && !signatureOnly).map(({ label }) => label),
    );
    for (const [label, expected] of Object.entries(EXACT_NDA_LABELS)) {
      expect(dictionary[label]).toEqual(expected);
      for (const [index, locale] of OTHER.entries()) expect(t(label, locale)).toBe(expected[index]);
    }
  });

  test("les statuts NDA changent dans chacune des huit langues", () => {
    const status = ndaStatusLabel({ ...INITIAL_NDA, required: true, status: "requested" });
    for (const locale of OTHER) expect(t(status, locale)).not.toBe(status);
  });

  test("une erreur UI reste une clé traduisible après un changement de langue", () => {
    const source = uiError(new Error("Génération impossible."), "Action refusée.");
    expect(t(source, "en")).not.toBe(source);
    expect(t(source, "ja")).not.toBe(t(source, "en"));
    expect(uiError(new Error("private backend detail"), "Action refusée.")).toBe("Action refusée.");
  });
});

describe("Langue d'origine d'un projet", () => {
  test("un projet démarré en allemand garde l'allemand comme langue d'origine", () => {
    const d = createDossier(undefined, "de");
    expect(d.sourceLocale).toBe("de");
    setLocale("ja");
    // Changer la langue de l'interface ne réécrit pas le projet déjà démarré.
    expect(d.sourceLocale).toBe("de");
    setLocale("fr");
  });

  test("le titre par défaut est rédigé dans la langue de départ du projet", () => {
    expect(createDossier(undefined, "de").title).toBe("Neues Projekt");
    expect(createDossier(undefined, "ja").title).not.toBe("Nouveau projet");
    expect(createDossier(undefined, "fr").title).toBe("Nouveau projet");
  });

  test("la langue d'origine survit à l'export puis à la reprise", () => {
    const d = { ...createDossier(undefined, "ja"), title: "Projet volet" };
    const back = parseDossierExport(JSON.parse(JSON.stringify(buildDossierExport(d))));
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    expect(back.dossier.sourceLocale).toBe("ja");
    expect(back.dossier.title).toBe("Projet volet");
  });

  test("un texte saisi par l'utilisateur reste intact quelle que soit l'interface", () => {
    const saisie = "Détecter la fermeture du capot arrière";
    const d = createDossier(undefined, "ja");
    d.freeConstraints = saisie;
    const back = parseDossierExport(JSON.parse(JSON.stringify(buildDossierExport(d))));
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    setLocale("ja");
    expect(back.dossier.freeConstraints).toBe(saisie);
    setLocale("fr");
  });

  test("un dossier plus ancien, sans langue d'origine, repart en français", () => {
    const raw = JSON.parse(JSON.stringify(buildDossierExport(createDossier(undefined, "es"))));
    delete (raw.dossier as Record<string, unknown>).sourceLocale;
    const back = parseDossierExport(raw);
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    expect(back.dossier.sourceLocale).toBe("fr");
  });

  test("une langue inconnue n'est jamais adoptée", () => {
    expect(isLocale("kr")).toBe(false);
    expect(createDossier(undefined, "kr" as Locale).sourceLocale).toBe("fr");
    const raw = JSON.parse(JSON.stringify(buildDossierExport(createDossier(undefined, "it"))));
    (raw.dossier as Record<string, unknown>).sourceLocale = "kr";
    const back = parseDossierExport(raw);
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    expect(back.dossier.sourceLocale).toBe("fr");
  });
});
