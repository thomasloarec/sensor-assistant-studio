import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { assessApplicationFit } from "../src/lib/leadmagnet/application-fit";
import {
  EMPTY_NDA_VALUES,
  fillNdaTemplate,
  missingNdaFields,
} from "../src/lib/leadmagnet/nda-docx";
import { INITIAL_NDA, NDA_FIELD_LABELS, prepareNda } from "../src/lib/leadmagnet/nda";
import type { Requirement } from "../src/lib/leadmagnet/dossier";

const electrical = (value: string): Requirement => ({
  key: "electrical",
  label: "Électrique",
  value,
  unit: null,
  state: "confirmed",
  source: "user",
});
describe("recette Azure : commande directe de puissance", () => {
  test.each([
    "Commander directement un moteur 230 VAC 5 A avec le contact reed.",
    "Commander directement un moteur 230 V AC 5 A avec le contact reed.",
    "Le contact reed commande directement le moteur 230 VAC 5 A.",
    "Piloter directement une pompe 230 V AC 5 A.",
    "Commuter directement un moteur 230 V AC, courant 5 A, sans relais intermédiaire.",
    "Directly power the 230 VAC 5 A motor through the reed.",
  ])("bloque une demande explicite : %s", (value) => {
    const fit = assessApplicationFit([electrical(value)]);
    expect(fit.blocking).toBe(true);
    expect(fit.issues.map((issue) => issue.id)).toContain("direct_load_switching");
  });
  test.each([
    "Ne pas commander directement le moteur 230 VAC 5 A avec le reed.",
    "Commander directement le moteur 230 VAC 5 A via un contacteur.",
    "Entrée automate 24 VDC 5 mA.",
    "Le moteur 230 VAC 5 A est surveillé par un capteur de position.",
  ])("ne confond pas signal et puissance : %s", (value) => {
    expect(assessApplicationFit([electrical(value)]).issues.map((issue) => issue.id)).not.toContain(
      "direct_load_switching",
    );
  });
});
test("NDA préparé avec les seuls renseignements client, sans lieu/date de signature", async () => {
  const fields = {
    ...EMPTY_NDA_VALUES,
    companyName: "Test société",
    companyStreet: "1 rue de test",
    companyPostalCity: "75000 Paris",
    companyCountry: "France",
    signatoryName: "Signataire de test",
    signatoryPosition: "Direction",
  };
  expect(NDA_FIELD_LABELS.map(([key]) => key)).not.toContain("clientPlaceDate");
  expect(missingNdaFields(fields)).toEqual([]);
  expect(prepareNda({ ...INITIAL_NDA, required: true, fields }).ok).toBe(true);
  const document = await fillNdaTemplate(
    readFileSync("public/legal/nda-standex-k-motor-16062026.docx"),
    fields,
  );
  expect(document.paragraphs[86]).toBe("Place/date:Stamp/Signature:   ____________________");
  expect(document.filledFields.some((field) => field.label.includes("Lieu et date"))).toBe(false);
});
