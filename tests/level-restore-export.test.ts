import { afterEach, expect, test } from "bun:test";
import { createDossier, toClientDto, dossierHash } from "../src/lib/leadmagnet/dossier";
import { buildDossierExport, parseDossierExport, parseServerSnapshot } from "../src/lib/leadmagnet/dossier-io";
import { levelDossier } from "../src/lib/level/dossier";
import { INITIAL_CONTEXT } from "../src/lib/level/configuration";
import { seedConfiguration } from "../src/lib/level/intake";
import { isPcbSensor } from "../src/lib/leadmagnet/product-presentation";
import { projectReportSections } from "../src/lib/leadmagnet/project-report";
import { setLocale, t } from "../src/lib/i18n/core";
import { freeReference } from "../src/lib/leadmagnet/connectors";

const context = { ...INITIAL_CONTEXT, fluid: "water" as const, temperatureMin: "5", temperatureMax: "40", purpose: "Niveau bas du purgeur automobile", mountingAccess: "top" as const, tankHeight: "250", detectionGoal: "low" as const };
function fixture(choice: "standard_to_confirm" | "custom_to_confirm" | "undecided") {
  return levelDossier(createDossier(undefined, "fr"), context, seedConfiguration(context), {
    lengthChoice: choice, lengthMm: choice === "standard_to_confirm" ? 1000 : choice === "custom_to_confirm" ? 1234 : null,
    connectorChoice: "bare", termination: { kind: "bare_leads" },
  }, "Purgeur automobile");
}
afterEach(() => setLocale("fr"));

test("a recorded connector preference survives level serialization without becoming qualified", () => {
  const original = fixture("custom_to_confirm");
  original.levelStudy!.connectorChoice = "preference";
  original.termination = freeReference("TEST connector reference");
  const result = parseServerSnapshot(JSON.parse(JSON.stringify(toClientDto(original))));
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error(result.reason);
  expect(result.dossier.termination).toEqual(original.termination);
  expect(result.dossier.levelStudy!.connectorChoice).toBe("preference");
});

test("a historical undecided choice is never guessed from a catalogue-sized cable length", () => {
  const original = fixture("undecided");
  original.levelStudy!.cableLengthMm = 1000;
  const result = parseServerSnapshot(toClientDto(original));
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error(result.reason);
  expect(result.dossier.cabling.lengthChoice).toBe("undecided");
  expect(result.dossier.levelStudy!.cableLengthMm).toBe(1000);
});

for (const family of ["LS01", "LS02", "LS03", "LS04", "LS05"]) {
  for (const choice of ["standard_to_confirm", "custom_to_confirm", "undecided"] as const) {
    test(`${family}: ${choice} survives submission DTO, server reopen, JSON and PDF data`, async () => {
      const original = { ...fixture(choice), selectedSensorId: family };
      const dto = toClientDto(original);
      expect(dto.cabling.lengthChoice).toBe(choice);
      expect(dto.levelStudy?.cableLengthMm).toBe(original.levelStudy?.cableLengthMm);
      for (const result of [parseServerSnapshot(JSON.parse(JSON.stringify(dto))), parseDossierExport(JSON.parse(JSON.stringify(buildDossierExport(original))))]) {
        expect(result.ok).toBe(true);
        if (!result.ok) throw new Error(result.reason);
        expect(result.dossier.cabling).toEqual(original.cabling);
        expect(result.dossier.termination).toEqual(original.termination);
        expect(result.dossier.levelStudy).toEqual(original.levelStudy);
        expect(result.dossier.internalNotes).toEqual([]);
        const facts = projectReportSections(result.dossier).find(section => section.title === "Configuration technique")!.entries;
        expect(facts.find(entry => entry.label === "Choix de longueur")?.value).toBe(choice === "standard_to_confirm" ? "Standard" : choice === "custom_to_confirm" ? "Sur mesure" : "À définir");
        expect(facts.find(entry => entry.label === "Câble")?.value).toBe(choice === "standard_to_confirm" ? "100 cm" : choice === "custom_to_confirm" ? "123,4 cm" : "À définir");
      }
      const changed = { ...original, cabling: { ...original.cabling, lengthChoice: choice === "undecided" ? "standard_to_confirm" as const : "undecided" as const } };
      expect(await dossierHash(toClientDto(changed))).not.toBe(await dossierHash(dto));
    });
  }
}

test("only known board components discard cable choices; an unknown catalogue ID is not a PCB", () => {
  for (const id of ["LS04", "UNKNOWN-SENSOR", null]) expect(isPcbSensor(id)).toBe(false);
  for (const id of ["GENERIC", "MK06-4", "MK06-10"]) expect(isPcbSensor(id)).toBe(true);
  const pcb = { ...createDossier(), selectedSensorId: "GENERIC", cabling: { ...createDossier().cabling, lengthChoice: "standard_to_confirm" as const } };
  expect(toClientDto(pcb).cabling.lengthChoice).toBe("undecided");
});

for (const locale of ["fr", "en", "de", "es", "it", "ru", "zh", "ja"] as const) test(`PDF deferred business fields use readable translated labels in ${locale}`, () => {
  const tr = (label: string) => t(label, locale);
  if (locale !== "fr") expect(tr("Échantillons utiles avant")).not.toBe("Échantillons utiles avant");
  const dossier = fixture("standard_to_confirm");
  dossier.business.undefinedFields = ["annualVolume", "projectPhase", "seriesStartDate", "samplesNeededBy", "seriesDurationYears"];
  const sections = projectReportSections(dossier, {}, tr);
  const delegated = sections.find(section => section.title === tr("Décisions confiées à Standex"))!;
  expect(delegated.entries.find(entry => entry.label === tr("Non défini pour le moment"))?.value).toBe([
    "Volume annuel", "Phase", "Démarrage série", "Échantillons utiles avant", "Durée série",
  ].map(tr).join(", "));
  expect(JSON.stringify(sections)).not.toContain("samplesNeededBy");
});
