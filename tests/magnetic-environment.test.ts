import { expect, test } from "bun:test";
import { createDossier, toClientDto, dossierHash } from "../src/lib/leadmagnet/dossier";
import { buildDossierExport, parseDossierExport, parseServerSnapshot } from "../src/lib/leadmagnet/dossier-io";
import { magneticEnvironmentSchema, magneticEnvironmentLines } from "../src/lib/leadmagnet/magnetic-environment";
import { projectReportSections } from "../src/lib/leadmagnet/project-report";
import { technicalSummary, submissionDto, submissionBinding } from "../src/lib/leadmagnet/submission";
import { INITIAL_NDA } from "../src/lib/leadmagnet/nda";
import { collectSegments, englishReportBody } from "../src/lib/leadmagnet/english-translation";
import { t } from "../src/lib/i18n/core";
import { layoutProjectBrief } from "../src/lib/leadmagnet/project-brief-layout";

const observations = { present: true, sources: [
  { kind: "motor" as const, distanceMm: 12.5, description: "Moteur du volet" },
  { kind: "steel" as const, distanceMm: 0, description: "Acier au contact" },
  { kind: "pump" as const, distanceMm: null, description: "Distance à mesurer" },
] };
const fixture = () => ({ ...createDossier(), magneticEnvironment: structuredClone(observations) });
test("sources, distinct distances, zero and unknown survive export and CRM snapshot reopening", () => {
  const d = fixture();
  const input = { dossier: d, nda: INITIAL_NDA, consents: [], reviewAcknowledged: false, additionalConstraints: "" };
  for (const result of [parseDossierExport(JSON.parse(JSON.stringify(buildDossierExport(d)))), parseServerSnapshot(JSON.parse(JSON.stringify(submissionDto(input))))]) {
    expect(result.ok).toBe(true); if (!result.ok) throw new Error(result.reason);
    expect(result.dossier.magneticEnvironment).toEqual(observations);
    expect(result.dossier.workshop).toBeNull();
  }
});
test("reports and extracted English CRM content include observations and explicit simulation limitation", () => {
  const d = fixture();
  const tr = (s: string) => t(s, "en");
  const sections = projectReportSections(d, {}, tr);
  const environment = sections.find(s => s.title === "Application")!.entries.find(e => e.label === "Environment")!.value;
  expect(environment).toContain("12.5 mm"); expect(environment).toContain("0 mm");
  expect(environment).toContain(tr("À préciser")); expect(environment).toContain("not calculated");
  const pages = layoutProjectBrief(sections, (s, size) => s.length * size * .5, "");
  expect(pages.flatMap(p => p.items).filter(i => i.kind === "text").map(i => i.text).join(" ")).toContain("12.5 mm");
  expect(technicalSummary(d, tr)).toContain("Electric motor");
  const dto = toClientDto(d);
  expect(englishReportBody(dto, { revision: 1 })).toContain("12.5 mm");
  expect(collectSegments(dto).find(s => s.id === "magnetic.0.description")?.text).toBe("Moteur du volet");
});
test("a source distance change invalidates the consent binding", async () => {
  const d = fixture();
  const input = { dossier: d, nda: INITIAL_NDA, consents: [], reviewAcknowledged: false, additionalConstraints: "" };
  const before = await submissionBinding(input);
  d.magneticEnvironment.sources[0]!.distanceMm = 40;
  expect((await submissionBinding(input)).contentHash).not.toBe(before.contentHash);
  expect(await dossierHash(toClientDto(d))).not.toBe(before.contentHash);
});
test("unchecked drafts are not sent as active sources and legacy dossiers remain unknown", () => {
  const d = fixture(); d.magneticEnvironment.present = false;
  expect(toClientDto(d).magneticEnvironment).toEqual({ present: false, sources: [] });
  expect(d.magneticEnvironment.sources).toHaveLength(3);
  expect(magneticEnvironmentLines(d.magneticEnvironment)).toEqual([]);
  expect(collectSegments(toClientDto(d)).some(s => s.id.startsWith("magnetic."))).toBe(false);
  const old = parseServerSnapshot(toClientDto(createDossier()));
  expect(old.ok && old.dossier.magneticEnvironment).toBeUndefined();
});
test("malformed imported observations are rejected, never silently rewritten as zero", () => {
  for (const distanceMm of [-1, Infinity, "25"]) expect(magneticEnvironmentSchema.safeParse({ ...observations, sources: [{ ...observations.sources[0], distanceMm }] }).success).toBe(false);
  expect(magneticEnvironmentSchema.safeParse({ present: true, sources: [] }).success).toBe(true);
  expect(magneticEnvironmentLines({ present: true, sources: [] })).toContain("Sources et distances à préciser avec Standex.");
});
