import {afterEach,expect,test} from "bun:test";
import {createDossier,toClientDto} from "../src/lib/leadmagnet/dossier";
import {dossierForReport} from "../src/lib/leadmagnet/report-revision";
import {parseServerSnapshot,parseDossierExport,buildDossierExport} from "../src/lib/leadmagnet/dossier-io";
import {projectReportData,projectReportSections} from "../src/lib/leadmagnet/project-report";
import {projectPdfFilename} from "../src/lib/leadmagnet/project-reference";
import {levelDossier,levelTechnicalFacts} from "../src/lib/level/dossier";
import {INITIAL_CONTEXT} from "../src/lib/level/configuration";
import {seedConfiguration} from "../src/lib/level/intake";
import {t,setLocale,type Locale} from "../src/lib/i18n/core";
afterEach(()=>setLocale("fr"));
const source=levelDossier(createDossier(),INITIAL_CONTEXT,{...seedConfiguration(INITIAL_CONTEXT),customDescription:"Corps coudé"},
  {lengthChoice:"custom_to_confirm",lengthMm:1375,connectorChoice:"bare",termination:{kind:"bare_leads"}},"TEST",{adjustments:{}});
for(const [label,context,revision] of [
  ["latest saved version",{serverDossierId:"server-id",serverRevision:2},2],
  ["older reopened version",{serverDossierId:"server-id",serverRevision:5,reopenedRevision:2},2],
  ["new send after older reopen",{serverDossierId:"server-id",serverRevision:6,reopenedRevision:2,sentRevision:6},6],
  ["unsaved draft",{serverDossierId:null,serverRevision:0},1],
] as const) test(`PDF ${label}: sections, filename and attachment agree without changing consent data`,()=>{
  const parsed=parseServerSnapshot(toClientDto(source));if(!parsed.ok)throw new Error(parsed.reason);
  const original=structuredClone(parsed.dossier);
  const d=dossierForReport(parsed.dossier,context);
  expect(projectReportSections(d,{},s=>s,context.serverDossierId).find(s=>s.title==="Identification")!.entries.find(e=>e.label==="révision")!.value).toBe(String(revision));
  expect(projectPdfFilename(d.title,d.id,d.revision,context.serverDossierId)).toEndWith(`-r${revision}.pdf`);
  expect(projectReportData(d,{}).dossier.revision).toBe(revision);
  expect(d.levelStudy).toEqual(source.levelStudy);expect(d.selectedSensorId).toBeNull();
  expect(parsed.dossier).toEqual(original);
});
test("a local import cannot restore a server revision, even from a previously exported PDF dossier",()=>{
  const exported=dossierForReport(source,{serverDossierId:"server-id",serverRevision:42});
  const parsed=parseDossierExport(buildDossierExport(exported));if(!parsed.ok)throw new Error(parsed.reason);
  expect(dossierForReport(parsed.dossier,{serverDossierId:null,serverRevision:42}).revision).toBe(1);
});
for(const [locale,label] of [["en","Request"],["de","Anfrage"],["es","Solicitud"],["it","Richiesta"],["ru","Запрос"],["zh","需求"],["ja","ご要望"]] as [Locale,string][])
test(`custom request label is translated in both UI facts and PDF in ${locale}`,()=>{
  setLocale(locale);
  expect(levelTechnicalFacts(source,t)[0]![0]).toBe(label);
  const section=projectReportSections(source,{},t).find(s=>s.title===t("Votre demande de personnalisation"))!;
  expect(section.entries.find(e=>e.label===label)?.value).toBe(t("Personnalisation avec Standex"));
  expect(section.entries.some(e=>e.label==="Demande")).toBe(false);
});
