import { describe, expect, test } from "bun:test";
import {
  CONTACT_FORMS,
  contactSummary,
  electricalContact,
  illustratedForm,
  productForms,
  selectedContact,
  sensorForms,
} from "@/lib/standex/contact-forms";
import {
  DEFAULT_WORKSHOP,
  applySensorSelection,
  applyMk06Part,
  applyPairSelection,
  contactSelectionPatch,
  parseWorkshopConfig,
  parseWorkshopNote,
  serializeWorkshop,
  simulateCycle,
  summarizeWorkshop,
  unavailableReason,
  type WorkshopConfig,
} from "@/lib/standex/magnetic-workshop";
import {
  SENSOR_CATALOG,
  SENSOR_MODELS,
  overallEnvelope,
  sensorById,
} from "@/lib/standex/sensor-catalog";
import { EMPTY_CATALOG_FILTERS, filterCatalog } from "@/lib/standex/catalog-filters";
import {
  catalogueFrame,
  catalogueModel,
  cataloguePlacement,
} from "@/lib/standex/catalogue-pedagogical";
import { illustrativeContact } from "@/lib/standex/pedagogical-contact";
import {
  currentClientTrace,
  recordClientTrace,
  traceForWorkshopEdit,
} from "@/lib/standex/client-pedagogical";
import { assessApplicationFit } from "@/lib/leadmagnet/application-fit";
import { createDossier, type Requirement } from "@/lib/leadmagnet/dossier";
import {
  buildDossierExport,
  parseDossierExport,
  parseServerSnapshot,
} from "@/lib/leadmagnet/dossier-io";
import { INITIAL_NDA } from "@/lib/leadmagnet/nda";
import { buildSnapshot, technicalSummary } from "@/lib/leadmagnet/submission";
import { englishReportBody } from "@/lib/leadmagnet/english-translation";
import { projectReportSections } from "@/lib/leadmagnet/project-report";
import { requestedContactForm } from "@/lib/leadmagnet/requirement-context";
import { rankSuggestions, suggestedOrder } from "@/lib/leadmagnet/suggestion-ranking";
import { mk06ElectricalFits } from "@/lib/leadmagnet/mk06-electrical";
import { mountingFromWorkshop, workshopPatchFromMounting } from "@/lib/standex/mounting/bridge";
import { parseGuidedMounting } from "@/lib/standex/mounting/contract";
import { simulateMounting } from "@/lib/standex/mounting/simulate";
import { mk06Part, mk06Pins, MK06_PARTS } from "@/lib/standex/mk06";
import { specificationsFor } from "@/lib/standex/sensor-specifications";
import { thermalWarning } from "@/lib/leadmagnet/thermal-fit";
import { pairCards } from "@/lib/leadmagnet/pair-cards";
import { workshopGuideRange } from "@/lib/standex/workshop-guide";
import { COFFEE_ASSEMBLY } from "@/lib/standex/machine-assembly";
import { exportWorkshopBundle, importWorkshopBundle } from "@/lib/standex/workshop-bundle";
import { storeMachineFileInMemory, clearMemoryMachineFiles } from "@/lib/standex/machine-assets";
import { readFile } from "node:fs/promises";

const select = (config: WorkshopConfig, form: "A" | "B" | "C"): WorkshopConfig => ({
  ...config,
  ...contactSelectionPatch(config, form),
});
const req = (value: string): Requirement => ({
  key: "electrical",
  label: "Contact",
  value,
  unit: null,
  state: "confirmed",
  source: "user",
});
const suggestions = (text: string, preferred?: string) => {
  const requirements = [req(text)];
  return suggestedOrder(
    rankSuggestions(
      SENSOR_CATALOG.map((s) => ({ id: s.id, status: "kept" as const })),
      { requirements, fit: assessApplicationFit(requirements) },
      preferred,
    ),
  );
};

describe("Contact forms from local product documentation", () => {
  test("every geometry has exactly the documented options, without a fallback on unknown IDs", () => {
    const groups = {
      A: "MK06-4 MK06-5 MK06-6 MK06-7 MK06-10 MK15 MK16 MK17 MK18 MK20_1 MK20_2 MK22 MK24-A-J MK30 MK31 MK36 GENERIC",
      B: "MK15-NC MK24-B-J",
      C: "MK01",
      AC: "MK06-8",
      AB: "MK07 MK37",
      ABC: "MK02 MK03 MK04 MK05 MK11-M5 MK11-M8 MK11-P-M8 MK11-B-M6 MK13 MK14 MK21 MK21PR MK26 MK27 MK38 CUSTOM",
    };
    expect(Object.keys(CONTACT_FORMS).sort()).toEqual(SENSOR_MODELS.map((s) => s.id).sort());
    expect(Object.values(groups).join(" ").split(" ").sort()).toEqual(
      Object.keys(CONTACT_FORMS).sort(),
    );
    for (const [forms, ids] of Object.entries(groups))
      for (const id of ids.split(" ")) {
        expect(sensorForms(id).join(""), id).toBe(forms);
        const config = applySensorSelection(DEFAULT_WORKSHOP, id);
        for (const form of ["A", "B", "C"] as const) {
          const parsed = parseWorkshopConfig({ ...config, contactForm: form, sensitivity: "C" });
          expect(!!parsed, id + form).toBe(forms.includes(form));
        }
      }
    expect(sensorForms("undefined")).toEqual([]);
    expect(sensorForms("__proto__")).toEqual([]);
    expect(sensorForms("toString")).toEqual([]);
  });
  test("catalogue contact search works without mixing sensitivity and form", () => {
    const ids = (query: string) =>
      filterCatalog({ ...EMPTY_CATALOG_FILTERS, query }).map((m) => m.id);
    expect(ids("NO")).not.toContain("MK01");
    expect(ids("SPDT")).toContain("MK01");
    expect(ids("SPDT")).not.toContain("MK06-7");
    expect(ids("NF")).toEqual(ids("NC"));
    expect(ids("Normalement ferme")).toEqual(ids("NC"));
    expect(ids("Normally closed")).toEqual(ids("NC"));
    expect(ids("Form C")).toEqual(ids("SPDT"));
    expect(ids("forme C")).toEqual(ids("SPDT"));
    expect(ids("form 1A")).toEqual(ids("NO"));
    expect(ids("NC")).toContain("MK24-B-J");
    expect(ids("NC")).not.toContain("MK24-A-J");
    expect(ids("NC")).not.toContain("MK01");
  });
  test("MK01 can only be suggested for changeover, including on resumption", () => {
    for (const text of [
      "",
      "Normalement ouvert",
      "Form A",
      "24 V 1 A",
      "sensibilité C",
      "sans inverseur",
      "no SPDT",
      "pas de SPDT",
      "NC",
    ]) {
      expect(suggestions(text, "MK01"), text).not.toContain("MK01");
    }
    for (const text of [
      "SPDT",
      "1C",
      "Inverseur",
      "Form C",
      "forme C",
      "changeover",
      "change-over",
    ]) {
      const ids = suggestions(text);
      expect(ids, text).toContain("MK01");
      expect(ids, text).not.toContain("MK07");
      expect(ids, text).not.toContain("MK16");
      expect(ids.filter((id) => id.startsWith("MK06-"))).toEqual(["MK06-8"]);
    }
    for (const text of ["contact NF", "NC", "Form B", "normalement fermé", "normally closed"]) {
      const ids = suggestions(text);
      expect(ids, text).toContain("MK37");
      expect(ids, text).toContain("MK24-B-J");
      expect(ids, text).not.toContain("MK24-A-J");
      expect(ids, text).not.toContain("MK36");
    }
    expect(requestedContactForm([{ ...req("SPDT"), state: "hypothesis" }])).toBeNull();
    expect(requestedContactForm([], "contact normalement fermé")).toBe("B");
    expect(requestedContactForm([], "sortie normalement fermée")).toBe("B");
    expect(requestedContactForm([], "нормально замкнутый контакт")).toBe("B");
    expect(requestedContactForm([], "sortie normalement ouverte")).toBe("A");
    expect(mk06ElectricalFits("MK06-8", [req("24 V, forme 1A")])).toBe(true);
    expect(mk06ElectricalFits("MK06-8", [req("24 V, 1A")])).toBe(false);
    expect(requestedContactForm([req("forme à définir, 1 A")])).toBeNull();
    expect(requestedContactForm([req("NO ou NC")])).toBeNull();
    expect(requestedContactForm([req("24 V, 1A")])).toBeNull();
    expect(mk06ElectricalFits("MK06-8", [req("178 V, SPDT")])).toBe(false);
    expect(mk06ElectricalFits("MK06-8", [req("178 V, NO")])).toBe(true);
    expect(mk06ElectricalFits("MK06-8", [req("MK06-8-H 178 V")])).toBe(false);
    expect(mk06ElectricalFits("MK06-8", [req("MK06-8-B 178 V")])).toBe(true);
    expect(mk06ElectricalFits("MK06-8", [req("MK06-8-H 12-178 V")])).toBeNull();
    expect(unavailableReason(applySensorSelection(DEFAULT_WORKSHOP, "MK01"))).not.toContain("MK02");
  });
  test("MK15 and MK24 switch together with the illustrated envelope, without moving the mechanism", () => {
    for (const [baseID, ncID, dimensions] of [
      ["MK15", "MK15-NC", [19.5, 3.75, 2.5]],
      ["MK24-A-J", "MK24-B-J", [7, 2.5, 2.2]],
    ] as const) {
      const c = { ...applySensorSelection(DEFAULT_WORKSHOP, baseID), machine: COFFEE_ASSEMBLY };
      const next = select(c, "B");
      expect(next.sensorId).toBe(ncID);
      expect(productForms(ncID)).toEqual(["A", "B"]);
      expect(overallEnvelope(sensorById(next.sensorId))).toEqual([...dimensions]);
      expect(next.machine).toBe(c.machine);
      expect(next.magnetModel).toBe(c.magnetModel);
      expect(next.guideReference).toBeNull();
      expect(select(next, "A").sensorId).toBe(baseID);
    }
  });
  test("one electrical response per magnetic state, including unavailable and indeterminate", () => {
    const states = ["open", "closed", "unknown", null] as const;
    expect(states.map((s) => electricalContact("A", s))).toEqual([...states]);
    expect(states.map((s) => electricalContact("B", s))).toEqual([
      "closed",
      "open",
      "unknown",
      null,
    ]);
    expect(states.map((s) => electricalContact("C", s))).toEqual([...states]);
    for (const t of [0, 0.5, 1]) {
      const responses = (["A", "B", "C"] as const).map((f) => {
        const c = select(DEFAULT_WORKSHOP, f),
          layer = catalogueModel(c);
        const evidence = cataloguePlacement(c, catalogueFrame(c, t).pose);
        const magnetic = illustrativeContact(evidence, layer.className);
        return electricalContact(illustratedForm(c), magnetic);
      });
      expect(responses).toEqual(
        t === 0.5 ? ["closed", "open", "closed"] : ["open", "closed", "open"],
      );
    }
    const a = simulateCycle(select({ ...DEFAULT_WORKSHOP, mode: "education" }, "A"));
    const b = simulateCycle(select({ ...DEFAULT_WORKSHOP, mode: "education" }, "B"));
    expect(b.samples.map((s) => s.contact)).toEqual(
      a.samples.map((s) => electricalContact("B", s.contact)),
    );
  });
  test("old form-less projects, AT classes, prior published models and incompatible imports", () => {
    const { contactForm: _, ...legacy } = DEFAULT_WORKSHOP;
    for (const sensitivity of ["A", "B", "C"]) {
      const c = parseWorkshopConfig({ ...legacy, sensitivity })!;
      expect(selectedContact(c)).toBeNull();
      expect(illustratedForm(c)).toBe("A");
      expect(contactSummary(c)).toContain("À préciser");
      expect(select(c, "B").sensitivity).toBe(sensitivity);
    }
    expect(selectedContact(parseWorkshopConfig({ ...legacy, sensorId: "MK01" })!)).toBe("C");
    expect(parseWorkshopConfig({ ...legacy, sensorId: "MK01", contactForm: "A" })).toBeNull();
    expect(parseWorkshopConfig({ ...legacy, sensorId: "MK16", contactForm: "C" })).toBeNull();
    expect(parseWorkshopConfig({ ...legacy, contactForm: "1B" })).toBeNull();
    expect(parseWorkshopConfig({ ...legacy, contactForm: ["A"] })).toBeNull();
    expect(
      parseWorkshopConfig({ ...legacy, contactForm: "B", sensitivity: { toString: null } }),
    ).toBeNull();
    expect(
      parseWorkshopConfig({ ...legacy, sensorId: "MK37", contactForm: "B", sensitivity: "1B90C" }),
    ).toBeNull();
    for (const id of ["MK37", "MK38"]) {
      const initial = applySensorSelection(DEFAULT_WORKSHOP, id);
      expect(selectedContact(initial)).toBeNull();
      expect(selectedContact(parseWorkshopConfig(initial)!)).toBeNull();
    }
    expect(() => select(applySensorSelection(DEFAULT_WORKSHOP, "MK01"), "B")).toThrow();
    for (const [id, model, form] of [
      ["MK37", "1B", "B"],
      ["MK38", "1A85C", "A"],
      ["MK38", "1B90C", "B"],
      ["MK38", "1C90C", "C"],
    ] as const) {
      const c = parseWorkshopConfig({ ...legacy, sensorId: id, sensitivity: model })!;
      if (form !== "A") {
        expect(selectedContact({ ...DEFAULT_WORKSHOP, sensorId: id, sensitivity: model })).toBe(
          form,
        );
      }
      expect(illustratedForm(c)).toBe(form);
      expect(select(c, form).sensitivity).toBe(model);
      expect(parseWorkshopConfig({ ...c, contactForm: form === "B" ? "A" : "B" })).toBeNull();
      expect(parseWorkshopConfig(select(c, "B"))?.sensitivity).toBe(id === "MK37" ? "1B" : "1B90C");
    }
    const b = select(applySensorSelection(DEFAULT_WORKSHOP, "MK38"), "B");
    expect(applyPairSelection(b, "MK38", "M04").contactForm).toBe("B");
    expect(applySensorSelection(b, "MK16").contactForm).toBe("A");
    expect(applySensorSelection(b, "MK03").contactForm).toBeNull();
    expect(applySensorSelection(b, "MK03").sensitivity).not.toMatch(/^1B/);
  });
});

describe("Project, Standex handoff and reopening", () => {
  test("each choice survives a frozen submission, report and re-import with a distinct consent hash", async () => {
    const initial = createDossier();
    const hashes = new Set<string>();
    for (const form of ["A", "B", "C"] as const) {
      const config = select(DEFAULT_WORKSHOP, form),
        d = recordClientTrace(initial, config, 0.25);
      const snapshot = await buildSnapshot({
        dossier: d,
        nda: INITIAL_NDA,
        consents: [],
        reviewAcknowledged: false,
        additionalConstraints: "",
      });
      hashes.add(snapshot.hash);
      expect(snapshot.dto.workshop?.contactForm).toBe(form);
      expect(snapshot.dto.clientPedagogical?.contactForm).toBe(form);
      expect(Object.isFrozen(snapshot.dto.workshop)).toBe(true);
      expect(snapshot.dto.guidedMounting?.computed).toBeNull();
      expect(technicalSummary(d)).toContain(contactSummary(config));
      expect(englishReportBody(snapshot.dto, { revision: 1 })).toContain("Form " + form);
      const entries = projectReportSections(d).flatMap((s) => s.entries);
      expect(entries.find((e) => e.label === "Forme du contact")?.value).toBe(
        contactSummary(config),
      );
      expect(entries.some((e) => ["Ferme à", "Ouvre à"].includes(e.label))).toBe(false);
      expect(parseWorkshopNote(serializeWorkshop(config))?.contactForm).toBe(form);
      for (const loaded of [
        parseDossierExport(JSON.parse(JSON.stringify(buildDossierExport(d)))),
        parseServerSnapshot(snapshot.dto),
      ]) {
        expect(loaded.ok).toBe(true);
        if (loaded.ok) {
          expect(loaded.dossier.workshop?.contactForm).toBe(form);
          expect(currentClientTrace(loaded.dossier)?.contactForm).toBe(form);
          expect(currentClientTrace(loaded.dossier)?.indicative?.progress).toBe(0.25);
        }
      }
      expect(
        currentClientTrace({ ...d, workshop: select(config, form === "A" ? "C" : "A") }),
      ).toBeNull();
    }
    expect(hashes.size).toBe(3);
  });
  test("changing a cable alone keeps the contact result, unlike changing the pose or form", () => {
    const config = select(DEFAULT_WORKSHOP, "B");
    const dossier = recordClientTrace(createDossier(), config, 0.63);
    const workshop = { ...config, cableLengthMm: 500 };
    const clientPedagogical = traceForWorkshopEdit(dossier, workshop);
    const edited = { ...dossier, workshop, clientPedagogical };
    expect(currentClientTrace(edited)?.contactForm).toBe("B");
    expect(currentClientTrace(edited)?.indicative?.progress).toBe(0.63);
    expect(traceForWorkshopEdit(dossier, select(workshop, "A"))).toBeNull();
    expect(traceForWorkshopEdit(dossier, { ...workshop, lateralShift: 2 })).toBeNull();
    expect(traceForWorkshopEdit({ ...dossier, id: "another" }, workshop)).toBeNull();
  });
  test("the guided mounting keeps the form and inverts NC after the proximity loop", () => {
    for (const form of ["B", "C"] as const) {
      const config = select(DEFAULT_WORKSHOP, form);
      const mounting = mountingFromWorkshop(config);
      const parsed = parseGuidedMounting(JSON.parse(JSON.stringify(mounting)))!;
      expect(parsed.couple.contactForm).toBe(form);
      expect(workshopPatchFromMounting(parsed, DEFAULT_WORKSHOP).contactForm).toBe(form);
      expect(
        parseGuidedMounting({ ...mounting, couple: { ...mounting.couple, sensorId: "MK16" } }),
      ).toBeNull();
      const result = simulateMounting(parsed, 20, undefined, undefined, { nearMm: 50, farMm: 60 });
      expect(result.coverage).not.toBe("covered");
      expect(result.illustrative).toBe(true);
      expect(result.pullInMm).toBeNull();
      expect(result.dropOutMm).toBeNull();
      expect(result.reasons).toContain("CONTACT_FORM_ILLUSTRATIVE_ONLY");
      const [rest, actuated] = form === "B" ? ["closed", "open"] : ["open", "closed"];
      expect([0, 10, 20].map((i) => result.samples[i]!.contact)).toEqual([rest, actuated, rest]);
      expect(result.transitions.map((s) => s.contact)).toEqual([actuated, rest]);
    }
  });
  test("no normally-open guide distances are transferred to normally-closed or changeover", () => {
    const c = applySensorSelection(DEFAULT_WORKSHOP, "MK07");
    expect(workshopGuideRange(c)).not.toBeNull();
    expect(workshopGuideRange(select(c, "B"))).toBeNull();
    const inverse = select(applySensorSelection(DEFAULT_WORKSHOP, "MK38"), "C");
    expect(summarizeWorkshop(inverse)).not.toContain("Seuils typiques");
    expect(summarizeWorkshop(inverse)).toContain("Liaison COM–NO");
    const nc = select({ ...DEFAULT_WORKSHOP, mode: "education", initialContact: "unknown" }, "B");
    expect(summarizeWorkshop(nc)).toContain("fermé par convention pédagogique");
    for (const form of ["B", "C"] as const) {
      const d = { ...createDossier(), workshop: select(DEFAULT_WORKSHOP, form) };
      const result = projectReportSections(d).flatMap((s) => s.entries);
      expect(result.some((e) => ["Ferme à", "Ouvre à"].includes(e.label))).toBe(false);
    }
  });
  test("a portable .sensorstudio demonstration keeps SPDT and the current instant", async () => {
    const bytes = await readFile(new URL("./fixtures/studio-socle-mobile.glb", import.meta.url));
    try {
      const key = await storeMachineFileInMemory(new File([bytes], "contact.glb"));
      const c = select(
        { ...DEFAULT_WORKSHOP, machine: { ...COFFEE_ASSEMBLY, assetKey: key } },
        "C",
      );
      const file = await exportWorkshopBundle(c, 0.43, "memory");
      clearMemoryMachineFiles();
      const reopened = await importWorkshopBundle(new File([file], "contact.sensorstudio"));
      expect(reopened.config.contactForm).toBe("C");
      expect(reopened.progress).toBe(0.43);
      expect(reopened.config.machine?.sensorPosition).toEqual(c.machine!.sensorPosition);
    } finally {
      clearMemoryMachineFiles();
    }
  });
});

describe("Exact MK06 references", () => {
  test("the B suffix is not NC and each of the six sheets has its own limits", () => {
    expect(MK06_PARTS.map((p) => p.part)).toEqual([
      "MK06-4-B",
      "MK06-5-B",
      "MK06-6-B",
      "MK06-7-B",
      "MK06-8-B",
      "MK06-8-H",
    ]);
    const limits = [
      [170, 0.5, 0.5],
      [200, 0.4, 0.5],
      [200, 0.4, 0.5],
      [180, 0.5, 1.5],
      [180, 0.5, 1],
      [175, 0.5, 1],
    ];
    for (const [i, p] of MK06_PARTS.entries()) {
      const c = applyMk06Part(applySensorSelection(DEFAULT_WORKSHOP, p.id), p);
      expect(c.contactForm).toBe(p.part.endsWith("-H") ? "C" : "A");
      expect(c.sensitivity).toBe(p.part.at(-1)!);
      expect(contactSummary(c)).toContain(p.part);
      expect(sensorForms(p.id)).not.toContain("B");
      const s = specificationsFor(p.id, p)!;
      expect(s.electrical.map((v) => [v.voltage, v.switching, v.carry])).toEqual([limits[i]]);
      expect(s.electrical[0]!.power).toBe(10);
      expect(thermalWarning(p.id, { min: -20, max: 85 }, p)).toBeNull();
      expect(thermalWarning(p.id, { min: -20, max: 86 }, p)?.status).toBe("exceeded");
      const matches = filterCatalog({ ...EMPTY_CATALOG_FILTERS, query: p.part.toLowerCase() });
      expect(matches.filter((s) => s.sourceFile).map((s) => s.id)).toEqual([p.id]);
    }
    expect(mk06Part("MK06-8", "A", "C")).toBeUndefined();
    expect(mk06Part("MK06-4", "C")).toBeUndefined();
    expect(mk06Part("MK06-8", "B")).toBeUndefined();
    expect(thermalWarning("MK06-8", { min: 0, max: 90 }, null)).toBeNull();
    expect(requestedContactForm([req("MK06-8-H")])).toBe("C");
    expect(requestedContactForm([req("MK06-8-B")])).not.toBe("B");
    expect(suggestions("MK06-8-H").filter((s) => s.startsWith("MK06"))).toEqual(["MK06-8"]);
  });
  test("the size 8 changeover has its own footprint, reference and schematic", () => {
    const no = select(applySensorSelection(DEFAULT_WORKSHOP, "MK06-8"), "A");
    const c = select(no, "C");
    expect(mk06Pins(sensorById(c.sensorId), "C").map((pin) => [pin.name, pin.x])).toEqual([
      ["NO", -10.16],
      ["NC", -7.62],
      ["COM", 10.16],
    ]);
    expect(mk06Pins(sensorById(no.sensorId), "A")).toHaveLength(2);
    expect(c.sensitivity).toBe("H");
    expect(c.guideReference).toBeNull();
    expect(workshopGuideRange(c)).toBeNull();
    expect(catalogueModel(c)).toMatchObject({ family: "90", status: "analogy" });
    expect(parseWorkshopConfig({ ...c, sensitivity: "B" })?.sensitivity).toBe("H");
    expect(parseWorkshopConfig({ ...c, contactForm: "A" })).toBeNull();
    expect(parseWorkshopConfig({ ...DEFAULT_WORKSHOP, sensitivity: "H" })).toBeNull();
    expect(parseGuidedMounting(mountingFromWorkshop(c))?.couple.sensitivityClass).toBe("H");
    expect(applyPairSelection(c, c.sensorId, "M04").sensitivity).toBe("H");
    expect(applySensorSelection(c, "MK07").sensitivity).not.toBe("H");
    expect(select(c, "A")).toMatchObject({ contactForm: "A", sensitivity: "B" });
    expect(select(no, "C").magnetModel).toBe(no.magnetModel);
    expect(() => select(c, "B")).toThrow();
    expect(() => select(applySensorSelection(c, "MK07"), "C")).toThrow();
  });
  test("part codes survive project and Standex round trips without losing the saved size 10", async () => {
    for (const c of [
      select(applySensorSelection(DEFAULT_WORKSHOP, "MK06-8"), "A"),
      select(applySensorSelection(DEFAULT_WORKSHOP, "MK06-8"), "C"),
      applySensorSelection(DEFAULT_WORKSHOP, "MK06-10"),
    ]) {
      const d = recordClientTrace(createDossier(), c, 0.44);
      const snapshot = await buildSnapshot({
        dossier: d,
        nda: INITIAL_NDA,
        consents: [],
        reviewAcknowledged: false,
        additionalConstraints: "",
      });
      const ref = c.sensorId === "MK06-10" ? null : "MK06-8-" + c.sensitivity;
      if (ref) {
        expect(technicalSummary(d)).toContain(ref);
        expect(englishReportBody(snapshot.dto, { revision: 1 })).toContain(ref);
        expect(
          projectReportSections(d)
            .flatMap((s) => s.entries)
            .some((e) => e.value.includes(ref)),
        ).toBe(true);
      }
      for (const restored of [
        parseServerSnapshot(snapshot.dto),
        parseDossierExport(buildDossierExport(d)),
      ]) {
        if (!restored.ok) throw new Error("Cannot reopen " + c.sensorId);
        expect(restored.dossier.selectedSensorId).toBe(c.sensorId);
        expect(restored.dossier.workshop?.sensorId).toBe(c.sensorId);
        expect(restored.dossier.workshop?.contactForm).toBe(c.contactForm);
        expect(restored.dossier.workshop?.sensitivity).toBe(c.sensitivity);
        expect(currentClientTrace(restored.dossier)?.indicative?.progress).toBe(0.44);
      }
    }
    const legacy = { ...DEFAULT_WORKSHOP, sensorId: "MK06-10", contactForm: undefined };
    expect(selectedContact(parseWorkshopConfig(legacy)!)).toBe("A");
    expect(sensorById("MK06-10").body[0]).toBe(28.5);
    expect(suggestions("NO", "MK06-10")).not.toContain("MK06-10");
    expect(
      filterCatalog({ ...EMPTY_CATALOG_FILTERS, query: "MK06-10" }).filter((s) => s.sourceFile),
    ).toEqual([]);
    expect(pairCards(["MK06-10", "MK06-8"]).map((p) => p.sensorId)).toEqual(["MK06-8"]);
  });
});
