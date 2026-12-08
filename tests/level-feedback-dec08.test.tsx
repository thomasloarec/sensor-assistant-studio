import { BRACKET_NOTICE, hasIllustratedBracket } from "../src/lib/level/presentation";
import { levelTechnicalFacts } from "../src/lib/level/dossier";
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
test("150 cm boundary applies to continuous and tubular vertical sensors, not independent point detectors",()=>{
 for(const goal of ["continuous","multiple"] as const) for(const height of [1499,1500,1501,2000]) {
  const context={...base,purpose:"Détecter le niveau du liquide",detectionGoal:goal,tankHeight:String(height),detectionCount:2};
  const c=seedConfiguration(context),result=assessLevelProject(context,c);
  expect(result.selected!==null).toBe(height<=1500);
  expect(result.warnings.some(w=>w.includes("150 cm"))).toBe(height>1500);
  expect(c.tankHeightMm).toBe(height);
 }
 for(const mountingAccess of ["free","side"] as const) for(const height of [1501,3000,10000]) for(const goal of ["low","high"] as const) {
  const context={...base,purpose:"Détecter le niveau du liquide",mountingAccess,detectionGoal:goal,tankHeight:String(height),responsePriority:"movement" as const};
  const c=seedConfiguration(context),result=assessLevelProject(context,c);
  expect(result.selected?.family).toBe(mountingAccess==="free"?"LS01":"LS03");
  expect(illustrativeReading(c,c.pointsMm[0]!).usable).toBe(true);
 }
});
test("density and mounting survive import and appear in review facts without changing legacy imports",()=>{
 const context={...base,fluid:"oil" as const,fluidName:"Hydraulic oil",fluidDensity:"0.85 g/cm³ at 20 °C",mountingMethod:"threaded" as const};
 const d=levelDossier(createDossier(),context,seedConfiguration(context),cable,"TEST");
 const parsed=levelStudySchema.parse(JSON.parse(JSON.stringify(d.levelStudy)));
 expect(levelProjectFacts(parsed,s=>s)).toContainEqual(["Densité du liquide",context.fluidDensity]);
 expect(levelProjectFacts(parsed,s=>s)).toContainEqual(["Type de fixation du capteur","Filetée"]);
 parsed.context.fluid="water";
 expect(levelProjectFacts(parsed,s=>s).some(([k])=>k==="Densité du liquide")).toBe(false);
 delete parsed.context.fluidDensity;delete parsed.context.mountingMethod;
 expect(levelStudySchema.safeParse(parsed).success).toBe(true);
});
test("oil and other liquids expose optional density; detection has neither waves nor an example",async()=>{
 const {view,click,edits}=await setup({fluid:"oil",mountingAccess:"free",detectionGoal:"low"});
 expect(view.getByRole("note").textContent).toBe(BRACKET_NOTICE);
 await click("Retour à mon besoin");await click("Continuer");
 await change(view.getByRole("textbox",{name:/^Densité du liquide/}),"850 kg/m³ at 20 °C");
 await act(async()=>fireEvent.change(view.getByLabelText("Liquide",{exact:true}),{target:{value:"water"}}));
 expect(view.queryByRole("textbox",{name:/^Densité du liquide/})===null).toBe(true);
 await act(async()=>fireEvent.change(view.getByLabelText("Liquide",{exact:true}),{target:{value:"other"}}));
 expect((view.getByRole("textbox",{name:/^Densité du liquide/}) as HTMLInputElement).value).toBe("850 kg/m³ at 20 °C");
 await click("Continuer");await act(async()=>fireEvent.change(view.getByLabelText("Type de fixation du capteur"),{target:{value:"flanged"}}));
 await click("Continuer");
 expect(view.queryByLabelText("Le liquide peut-il faire des vaguelettes ?")===null).toBe(true);
 expect(view.queryByRole("button",{name:"Exemple suivant"})===null).toBe(true);
 await click("Ouvrir le configurateur");
 const d=edits.at(-1)!;
 expect(d.levelStudy?.context.fluidDensity).toBe("850 kg/m³ at 20 °C");
 expect(d.levelStudy?.context.mountingMethod).toBe("flanged");
 expect(levelTechnicalFacts(d,s=>s)).toContainEqual(["Support de fixation",BRACKET_NOTICE]);
 expect(hasIllustratedBracket({...d.levelStudy!.configuration,mounting:"top"})).toBe(false);
});
