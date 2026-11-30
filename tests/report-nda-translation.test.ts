import {expect,test} from "bun:test";
import {createDossier} from "../src/lib/leadmagnet/dossier";
import {projectReportData,projectReportSections} from "../src/lib/leadmagnet/project-report";
import {t} from "../src/lib/i18n/core";

test("English PDF translates the stored NDA status without changing exported source data",()=>{
  const dossier=createDossier();
  const nda={requis:false,statut:"NDA non requis",contraintesComplementaires:"Texte client à conserver"};
  const tr=(s:string)=>t(s,"en");
  const entries=projectReportSections(dossier,nda,tr).flatMap(s=>s.entries);
  expect(entries.find(e=>e.label===tr("Statut"))?.value).toBe("NDA not required");
  expect(entries.find(e=>e.label===tr("Contraintes supplémentaires"))?.value).toBe(nda.contraintesComplementaires);
  expect(projectReportData(dossier,nda).confidentialite.statut).toBe("NDA non requis");
  expect(projectReportSections(dossier,nda).flatMap(s=>s.entries).find(e=>e.label==="Statut")?.value).toBe("NDA non requis");
});

test("Missing NDA status still uses the localized unknown placeholder",()=>{
  for(const statut of [undefined,null,""]) {
    const entries=projectReportSections(createDossier(),{statut},s=>t(s,"en")).flatMap(s=>s.entries);
    expect(entries.find(e=>e.label===t("Statut","en"))?.value).toBe(t("Non défini pour le moment","en"));
  }
});
