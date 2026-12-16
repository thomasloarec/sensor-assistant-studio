import { GlobalRegistrator } from "@happy-dom/global-registrator";
if(typeof document === "undefined") GlobalRegistrator.register({url:"https://example.invalid/"});
import { afterEach, expect, test } from "bun:test";
import { act,cleanup,fireEvent,render,within } from "@testing-library/react";
import LevelJourney from "../src/components/level/level-journey";
import { setLocale,t,type Locale } from "../src/lib/i18n/core";
import { LEVEL_REQUIREMENT_MESSAGES } from "../src/lib/level/requirements";
import { createDossier } from "../src/lib/leadmagnet/dossier";
afterEach(()=>{cleanup();setLocale("fr");});
async function change(element:HTMLElement,value:string){
  const setter=Object.getOwnPropertyDescriptor(element instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,"value")!.set!;
  const key=Object.keys(element).find(k=>k.startsWith("__reactProps$"))!;
  await act(async()=>{setter.call(element,value);(element as any)[key].onChange({target:element});});
}
async function journey(){
  setLocale("fr");const view=render(<LevelJourney active={false}/>);
  const click=async(name:string)=>{await act(async()=>fireEvent.click(view.getByRole("button",{name,exact:true})));};
  await click("Configurer un capteur de niveau");await change(view.getByLabelText("Votre application"),"TEST — Niveau bas d’eau dans un réservoir industriel.");
  return {view,click};
}
test("CFG007/CFG008/CFG009: invalid cable cannot bypass through the stepper, and unknown is an explicit recovery",async()=>{
  const {view,click}=await journey();await click("3. Résultat");await click("Sur mesure");
  const field=view.getByRole("textbox",{name:"Longueur sur mesure (cm)"});
  for(const value of ["-10","0","abc"]) {
    await change(field,value);await click("4. Avec Standex");
    expect((view.getByRole("button",{name:"Continuer avec Standex →"}) as HTMLButtonElement).disabled).toBe(true);
    expect(view.queryByRole("heading",{name:"Détails du projet"})).toBeNull();
    expect(view.getByRole("alert").textContent).toContain("longueur positive");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(field.getAttribute("aria-describedby")).toBe(view.getByRole("alert").id);
    expect(view.getByRole("alert").id).not.toBe("");
  }
  await change(field,"20,5");
  expect(field.getAttribute("aria-invalid")).toBeNull();
  expect(field.getAttribute("aria-describedby")).toBeNull();
  expect(view.queryByRole("alert")).toBeNull();
  expect((view.getByRole("button",{name:"Continuer avec Standex →"}) as HTMLButtonElement).disabled).toBe(false);
  await act(async()=>fireEvent.click(within(view.getByRole("group",{name:"Longueur de câble"})).getByRole("button",{name:"Je ne sais pas"})));
  await click("4. Avec Standex");expect(await view.findByRole("heading",{name:"Détails du projet"})).toBeTruthy();
});
test("NDA001/SUB001: level review exposes confidentiality and incomplete submission feedback",async()=>{
  const {view,click}=await journey();await click("4. Avec Standex");
  expect(await view.findByRole("checkbox",{name:/Mon projet est confidentiel/})).toBeTruthy();
  expect(view.queryByRole("checkbox",{name:/fichier 3D/}) === null).toBe(true);
  expect(view.queryByText("Aucun fichier 3D importé : rien à partager.") === null).toBe(true);
  await click("Envoyer mon projet");
  const dialog=await view.findByRole("dialog");expect(dialog.textContent).toContain("Choisissez une industrie");
  expect(dialog.textContent).toContain("Consentement");
});

test("standard sensor review keeps the 3D sharing control",async()=>{
  const { DesignSpace } = await import("../src/components/leadmagnet/design-space");
  setLocale("fr");
  const view=render(<DesignSpace chrome="embedded" visible reviewOnly={{dossier:createDossier(),onEditProject:()=>{},onEditConfiguration:()=>{}}}/>);
  const share=await view.findByRole("checkbox",{name:"Aucun fichier 3D importé : rien à partager."});
  expect((share as HTMLButtonElement).disabled).toBe(true);
});
test("CFG001: manual level project name survives configuration and review navigation",async()=>{
  const {view,click}=await journey();await click("Renommer le projet « Nouveau projet »");
  const title=view.getByRole("textbox",{name:/Nom du projet/}); await change(title,"TEST — Mon nom manuel");
  await act(async()=>fireEvent.keyDown(title,{key:"Enter"}));await click("3. Résultat");
  expect(view.getByRole("heading",{name:"TEST — Mon nom manuel",exact:true})).toBeTruthy();
});

test("customization opens Standex directly, with optional editable constraints",async()=>{
  const {view,click}=await journey();await click("3. Résultat");await click("2. Configuration");
  expect(view.queryByText("Pourquoi cette piste ?")).toBeNull();
  expect(view.queryByRole("button",{name:"Personnaliser avec Standex"})).toBeNull();
  await click("Prévoir une forme spécifique");
  await change(await view.findByLabelText("Adaptations souhaitées"),"Corps coudé et sortie latérale pour accès étroit");
  const heading=await view.findByRole("heading",{name:"Votre demande de personnalisation"});
  const card=heading.closest("section")!;
  expect(card.textContent).toContain("Aucun modèle retenu");expect(card.textContent).not.toMatch(/LS0[1-5]/);
  expect(card.textContent).not.toContain("3,25 cm");expect(card.textContent).not.toContain("9,3 cm");
  expect((view.getByLabelText("Adaptations souhaitées") as HTMLTextAreaElement).value).toContain("Corps coudé");
  expect(view.queryByRole("checkbox",{name:/fichier 3D/})).toBeNull();
  await change(view.getByLabelText("Adaptations souhaitées"),"Sortie latérale, câble étanche");
  await click("2. Configuration");expect((view.getByLabelText("Votre forme et vos contraintes") as HTMLTextAreaElement).value).toBe("Sortie latérale, câble étanche");
  await click("Revoir avec Standex");expect((view.getByLabelText("Adaptations souhaitées") as HTMLTextAreaElement).value).toBe("Sortie latérale, câble étanche");
  await click("2. Configuration");await click("Revenir aux familles");await click("Continuer vers le résultat");await click("4. Avec Standex");
  expect(view.queryByRole("heading",{name:"Votre demande de personnalisation"})).toBeNull();
  expect(view.getByRole("heading",{name:"Configuration technique"})).toBeTruthy();
});

test("customization retains a previously chosen standard cable and only explicitly adjusted dimensions",async()=>{
  const {view,click}=await journey();await click("3. Résultat");await click("Standard");
  await act(async()=>fireEvent.change(view.getByLabelText("Longueurs standard documentées"),{target:{value:"1000"}}));
  await click("2. Configuration");
  const height=view.getByRole("textbox",{name:"Hauteur utile de la cuve (cm)"});
  await change(height,"25");await act(async()=>fireEvent.blur(height));
  await click("Prévoir une forme spécifique");await change(await view.findByLabelText("Adaptations souhaitées"),"Besoin de montage spécifique");
  const card=(await view.findByRole("heading",{name:"Votre demande de personnalisation"})).closest("section")!;
  expect(card.textContent).toContain("25 cm");expect(card.textContent).toContain("100 cm");expect(card.textContent).toContain("Standard");
  expect(card.textContent).not.toContain("Longueur souhaitée sous fixation");
  await click("Modifier la configuration");
  expect(view.getByRole("heading",{level:1,name:"Votre demande de personnalisation"})).toBeTruthy();
  expect(view.queryByText("Forme de contact proposée")).toBeNull();
});
for(const [index,locale] of (["en","de","es","it","ru","zh","ja"] as Locale[]).entries()) test(`I18N00${index+1}: level review and constraint messages in ${locale} preserve the request`,async()=>{
  const {view,click}=await journey();await click("4. Avec Standex");await view.findByRole("heading",{name:"Détails du projet"});
  await act(async()=>setLocale(locale));
  expect(view.getByRole("heading",{name:t("Détails du projet"),exact:true})).toBeTruthy();
  expect(view.getByText("TEST — Niveau bas d’eau dans un réservoir industriel.")).toBeTruthy();
  for(const message of Object.values(LEVEL_REQUIREMENT_MESSAGES)) expect(t(message)).not.toBe(message);
  await act(async()=>setLocale("fr"));expect(view.getByRole("heading",{name:"Détails du projet"})).toBeTruthy();
});
