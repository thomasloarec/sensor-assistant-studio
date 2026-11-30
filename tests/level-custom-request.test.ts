import { expect, test } from "bun:test";
import { createDossier, toClientDto, dossierHash } from "../src/lib/leadmagnet/dossier";
import { parseServerSnapshot, parseDossierExport, buildDossierExport } from "../src/lib/leadmagnet/dossier-io";
import { levelDossier, levelTechnicalFacts } from "../src/lib/level/dossier";
import { customRequestFacts, type LevelAdjustments } from "../src/lib/level/custom-request";
import { INITIAL_CONTEXT } from "../src/lib/level/configuration";
import { seedConfiguration } from "../src/lib/level/intake";
import { projectReportSections } from "../src/lib/leadmagnet/project-report";
import { technicalSummary } from "../src/lib/leadmagnet/submission";
import { englishReportBody, collectSegments } from "../src/lib/leadmagnet/english-translation";
import { t } from "../src/lib/i18n/core";

const context = {...INITIAL_CONTEXT,purpose:"Detect a liquid level in an industrial tank",fluid:"water" as const,temperatureMin:"5",temperatureMax:"40"};
function fixture(adjustments:LevelAdjustments={}) {
  return levelDossier(createDossier(undefined,"fr"),context,{...seedConfiguration(context),customDescription:"Angled body; restricted access"},{lengthChoice:"standard_to_confirm",lengthMm:1000,connectorChoice:"bare",termination:{kind:"bare_leads"}},"Custom level request",{adjustments});
}
const rows=(d=fixture())=>Object.fromEntries(levelTechnicalFacts(d,s=>s));

test("unanswered requirements never become the proposed 10 cm tank, stem or threshold",()=>{
  const d=fixture();expect(d.selectedSensorId).toBeNull();expect(d.mounting.kind).toBe("undecided");
  const facts=rows(d);
  for(const key of ["Détection","Hauteur utile de la cuve","Points de détection souhaités","Niveaux demandés","Accès de montage"]) expect(facts[key]).toBe("À définir");
  expect(facts["Forme de contact proposée"]).toBeUndefined();expect(facts["Longueur souhaitée sous fixation"]).toBeUndefined();
  expect(facts["Adaptations souhaitées"]).toBe("Angled body; restricted access");
  expect(facts["Câble"]).toBe("100 cm");expect(facts["Choix de longueur"]).toBe("Standard");
});

test("partial multi-point requirements stay partial, with no interpolated targets",()=>{
  const c={...context,tankHeight:"400",detectionGoal:"multiple" as const,detectionCount:3,detectionHeights:["50","","350"]};
  const facts=Object.fromEntries(customRequestFacts(c,{pointHeights:{"1":200}},s=>s));
  expect(facts["Niveaux demandés"]).toBe("5 cm ; 20 cm ; 35 cm");
  expect(Object.fromEntries(customRequestFacts(c,{},s=>s))["Niveaux demandés"]).toBe("5 cm ; À définir ; 35 cm");
});

test("explicit edits override the questionnaire without accepting automatic geometry",()=>{
  const facts=Object.fromEntries(customRequestFacts({...context,tankHeight:"100",detectionGoal:"low"},{tankHeightMm:250,closedWhen:"high",reachMm:120,pointHeights:{"0":200}},s=>s));
  expect(facts["Hauteur utile de la cuve"]).toBe("25 cm");expect(facts["Détection"]).toBe("Niveau haut");expect(facts["Niveaux demandés"]).toBe("20 cm");expect(facts["Longueur souhaitée sous fixation"]).toBe("12 cm");expect(facts["Orientation"]).toBeUndefined();
});

test("continuous requests omit obsolete point details and empty edit maps remain valid",()=>{
  const facts=Object.fromEntries(customRequestFacts({...context,detectionGoal:"multiple",detectionCount:3},{mode:"continuous"},s=>s));
  expect(facts["Détection"]).toBe("En continu");expect(facts["Niveaux demandés"]).toBeUndefined();
  expect(()=>customRequestFacts(context,{pointHeights:{}},s=>s)).not.toThrow();
});

for(const choice of ["standard_to_confirm","custom_to_confirm","undecided"] as const) test(`${choice}: customization survives saved snapshots and JSON without a model`,()=>{
  const d=fixture({orientation:"horizontal",connection:"DK",pointHeights:{"0":48}});d.cabling.lengthChoice=choice;
  // A stale or externally supplied selected model must not turn into client approval.
  d.selectedSensorId="LS05";
  expect(toClientDto(d).selectedSensorId).toBeNull();
  for(const result of [parseServerSnapshot({...toClientDto(d),selectedSensorId:"LS04",mounting:{kind:"other",description:"obsolete proposed mounting"}}),parseDossierExport(buildDossierExport(d))]) {
    expect(result.ok).toBe(true);if(!result.ok)throw new Error(result.reason);
    expect(result.dossier.selectedSensorId).toBeNull();expect(result.dossier.mounting.kind).toBe("undecided");
    expect(result.dossier.levelStudy).toEqual(d.levelStudy);expect(result.dossier.cabling.lengthChoice).toBe(choice);
    expect(result.dossier.termination).toEqual(d.termination);
    const report=projectReportSections(result.dossier);expect(report.find(s=>s.title==="Votre demande de personnalisation")).toBeTruthy();
    for(const output of [JSON.stringify(report),technicalSummary(result.dossier),englishReportBody(toClientDto(result.dossier),{revision:1})]) {
      expect(output).not.toMatch(/LS0[1-5]/);expect(output).toContain("Angled body; restricted access");
    }
  }
});

test("request mode and customization notes are covered by the consent hash and translation segments",async()=>{
  const d=fixture();const original=await dossierHash(toClientDto(d));
  const catalogue=structuredClone(d);delete catalogue.levelStudy!.customRequest;
  expect(await dossierHash(toClientDto(catalogue))).not.toBe(original);
  const edited=structuredClone(d);edited.levelStudy!.configuration.customDescription="Different clearance";
  expect(await dossierHash(toClientDto(edited))).not.toBe(original);
  expect(collectSegments(toClientDto(d)).find(segment=>segment.id==="level.customDescription")?.text).toBe("Angled body; restricted access");
});

for(const locale of ["fr","en","zh","de","es","ru","it","ja"] as const) test(`customization facts and CTAs translated in ${locale}`,()=>{
  const tr=(text:string)=>t(text,locale);const facts=Object.fromEntries(levelTechnicalFacts(fixture(),tr));
  expect(facts[tr("Capteur")]).toBe(tr("Aucun modèle retenu"));expect(facts[tr("Hauteur utile de la cuve")]).toBe(tr("À définir"));
  if(locale!=="fr")for(const key of ["Personnaliser avec Standex","Votre demande de personnalisation","Adaptations souhaitées","Aucun modèle retenu"])expect(tr(key)).not.toBe(key);
});
