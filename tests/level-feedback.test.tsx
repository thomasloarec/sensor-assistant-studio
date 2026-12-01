import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof document === "undefined") GlobalRegistrator.register({url:"https://example.invalid/"});
import {afterEach, expect, test} from "bun:test";
import {act, cleanup, fireEvent, render, within} from "@testing-library/react";
import LevelJourney from "../src/components/level/level-journey";
import {INITIAL_CONTEXT, horizontalFloatPosition, horizontalMountHeight, illustrativeReading, type LevelContext} from "../src/lib/level/configuration";
import {seedConfiguration} from "../src/lib/level/intake";
import {levelDossier, levelStudySchema, levelProjectFacts} from "../src/lib/level/dossier";
import {createDossier, type DesignDossier} from "../src/lib/leadmagnet/dossier";
import {assessLevelProject} from "../src/lib/level/requirements";
import {formatAnimatedNumber} from "../src/lib/level/dimensions";
import {setLocale} from "../src/lib/i18n/core";
import {IndustryField} from "../src/components/leadmagnet/industry-field";

afterEach(()=>{cleanup();setLocale("fr");});
const base:LevelContext={...INITIAL_CONTEXT,purpose:"Détecter le niveau haut de l’eau",fluid:"water",temperatureMin:"10",temperatureMax:"40",tankHeight:"250",mountingAccess:"top",detectionGoal:"high"};
const cable={lengthChoice:"undecided" as const,lengthMm:null,connectorChoice:"undecided" as const,termination:{kind:"bare_leads" as const}};
async function setup(patch:Partial<LevelContext>={}) {
  setLocale("fr"); const context={...base,...patch};
  const d=levelDossier(createDossier(),context,seedConfiguration(context),cable,"TEST");
  const edits:DesignDossier[]=[];
  const view=render(<LevelJourney active={false} initialDossier={d} reviewContent={<p>Revue conservée</p>} onDossierChange={d=>edits.push(d)}/>);
  const click=async(name:string)=>{await act(async()=>fireEvent.click(view.getByRole("button",{name,exact:true})));};
  await click("2. Configuration");
  return {view,click,edits};
}
async function change(element:HTMLElement,value:string) {
  const key=Object.keys(element).find(key=>key.startsWith("__reactProps$"))!;
  await act(async()=>{(element as HTMLInputElement).value=value;(element as any)[key].onChange({target:element});});
}
test("LS03 high threshold at 18 cm shares mount, horizontal float and contact on both sides",()=>{
  const c={...seedConfiguration({...base,mountingAccess:"side"}),pointsMm:[180]};
  expect(horizontalMountHeight(c)).toBe(180);
  expect(horizontalFloatPosition(c,180)).toBe(1);
  expect(illustrativeReading(c,180).active).toBe(true);
  expect(horizontalFloatPosition(c,179.9)).toBeLessThan(1);
  expect(illustrativeReading(c,179.9).active).toBe(false);
  expect(illustrativeReading(c,180.1).active).toBe(true);
});
test("precision is a Standex review, no new obligatory question and no invitation to rewrite supplied performance",async()=>{
  const {view}=await setup({purpose:"Suivre le niveau en continu avec une sortie 4–20 mA et une précision de ±5 mm",detectionGoal:"continuous",tankHeight:"1200"});
  expect(view.queryByText(/0,01 mm/)).toBeNull();
  expect(view.queryByRole("button",{name:"Modifier le besoin"})).toBeNull();
  expect(view.getByRole("button",{name:"Lancer la simulation"}).hasAttribute("disabled")).toBe(false);
  const notice=view.getByRole("status",{name:"À revoir avec Standex"});
  await act(async()=>fireEvent.click(within(notice).getByRole("button",{name:"Revoir avec Standex"})));
  expect(view.getByRole("button",{name:"4. Avec Standex"}).getAttribute("aria-current")).toBe("step");
});
test("power load warning preserves a functional level illustration and the engineering warning",async()=>{
  const context={...base,purpose:"Couper directement une pompe 230 V AC, 8 A, sans relais ni contacteur au niveau bas",detectionGoal:"low" as const,tankHeight:"500"};
  expect(assessLevelProject(context,seedConfiguration(context)).requirements.some(r=>r.id==="load")).toBe(true);
  const {view}=await setup(context);
  expect(view.getByText(/Séparez la puissance du moteur/)).toBeTruthy();
  expect(view.getByRole("button",{name:"Lancer la simulation"}).hasAttribute("disabled")).toBe(false);
  expect(view.queryByText("Lecture en attente")).toBeNull();
});
test("five metre continuous request has central guidance, direct review, no clipped request",async()=>{
  const {view,edits}=await setup({purpose:"Mesurer toute la hauteur de cinq mètres",tankHeight:"5000",detectionGoal:"continuous"});
  const centre=view.getByRole("group",{name:"Cuve, liquide et flotteurs mobiles"});
  expect(within(centre).getByText(/Le suivi de toute cette hauteur/)).toBeTruthy();
  expect(within(view.getByRole("complementary",{name:"Votre configuration"})).queryByText(/Le suivi de toute cette hauteur/)).toBeNull();
  await act(async()=>fireEvent.click(within(centre).getByRole("button",{name:"Revoir avec Standex"})));
  expect(view.getByRole("button",{name:"4. Avec Standex"}).getAttribute("aria-current")).toBe("step");
  expect(edits.at(-1)?.levelStudy?.context.tankHeight ?? "5000").toBe("5000");
});
test("chemical lateral request retains two LS03 illustrations and no mounting finish chooser",async()=>{
  const {view}=await setup({purpose:"Deux seuils dans une cuve d’acide chlorhydrique à 30 %",fluid:"other",fluidName:"Acide chlorhydrique 30 %",temperatureMax:"60",tankHeight:"600",mountingAccess:"side",detectionGoal:"multiple",detectionCount:2,detectionHeights:["60","480"],tank:"pressurised",pressure:"10 bar relatifs",cableExposure:"wet",bodyExposure:"permanent"});
  expect(view.getByRole("heading",{name:"2 × LS03"})).toBeTruthy();
  expect(view.getByRole("button",{name:"Lancer la simulation"}).hasAttribute("disabled")).toBe(false);
  expect(view.queryByLabelText("Finition de montage")).toBeNull();
  expect(within(view.getByRole("status",{name:"À revoir avec Standex"})).getByText(/Câble immergé/)).toBeTruthy();
});
for(const constraints of ["Miel alimentaire, nettoyage CIP à 85 °C, viscosité importante", "ATEX SIL 2 OSSD, densité 0,72"])
test(`engineering constraints route to review: ${constraints}`,async()=>{
  const {view}=await setup({constraints});
  expect(view.queryByRole("button",{name:"Modifier le besoin"})).toBeNull();
  expect(within(view.getByRole("status",{name:"À revoir avec Standex"})).getByRole("button",{name:"Revoir avec Standex"})).toBeTruthy();
});
test("reset clears old custom state, points, pressure and answers",async()=>{
  const {view,click,edits}=await setup({pressure:"10 bar",tank:"pressurised",detectionGoal:"multiple",detectionCount:2,detectionHeights:["50","200"]});
  await click("Prévoir une forme spécifique");
  expect(view.getByRole("button",{name:"4. Avec Standex"}).getAttribute("aria-current")).toBe("step");
  await click("1. Mon besoin");await click("Réinitialiser ma recherche");
  expect((view.getByLabelText("Votre application") as HTMLTextAreaElement).value).toBe("");
  expect(edits.at(-1)?.levelStudy?.configuration.count).toBe(1);
  expect(edits.at(-1)?.levelStudy?.customRequest).toBeUndefined();
  expect(edits.at(-1)?.levelStudy?.context.pressure).toBeUndefined();
});
test("invalid multiple heights appear before the wave question",async()=>{
  const {view,click}=await setup();await click("Retour à mon besoin");
  await click("Continuer");await click("Continuer");await click("Continuer");
  await act(async()=>fireEvent.change(view.getByLabelText("Niveau à détecter"),{target:{value:"multiple"}}));
  await change(view.getByRole("textbox",{name:"Point 1 (cm)"}),"20");
  await change(view.getByRole("textbox",{name:"Point 2 (cm)"}),"5");
  const error=view.getByRole("alert"),waves=view.getByLabelText("Le liquide peut-il faire des vaguelettes ?");
  expect(error.compareDocumentPosition(waves) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(view.getByRole("button",{name:"Ouvrir le configurateur"}).hasAttribute("disabled")).toBe(true);
});
test("pressure is optional, roundtrips and is included in shared review/PDF facts only for pressure tanks",()=>{
  const c={...base,tank:"pressurised" as const,pressure:"−0,5 bar relatif"};
  const d=levelDossier(createDossier(),c,seedConfiguration(c),cable,"TEST");
  const restored=levelStudySchema.parse(JSON.parse(JSON.stringify(d.levelStudy)));
  expect(levelProjectFacts(restored,s=>s)).toContainEqual(["Pression ou vide annoncé","−0,5 bar relatif"]);
  restored.context.tank="vented";
  expect(levelProjectFacts(restored,s=>s).some(([label])=>label==="Pression ou vide annoncé")).toBe(false);
  expect(levelStudySchema.safeParse({...restored,context:base}).success).toBe(true);
});
test("animated decimals remain stable without changing editable dimensions",()=>{
  setLocale("fr");expect(formatAnimatedNumber(18)).toBe("18,0");expect(formatAnimatedNumber(18.2)).toBe("18,2");
  setLocale("en");expect(formatAnimatedNumber(18)).toBe("18.0");
});
test("Other industry is selectable and explicitly confirmed",()=>{
  setLocale("fr");let patch:any;
  const view=render(<IndustryField business={createDossier().business} onChange={p=>patch=p}/>);
  expect(view.getByRole("option",{name:"Autre"})).toBeTruthy();
  fireEvent.change(view.getByLabelText("Industrie *"),{target:{value:"Other"}});
  expect(patch).toMatchObject({industry:"Other",industryConfirmed:true,industrySource:"user"});
});
