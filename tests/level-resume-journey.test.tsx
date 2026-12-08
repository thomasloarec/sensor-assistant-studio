import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof document === "undefined") GlobalRegistrator.register({url:"https://example.invalid/"});
import { afterEach, expect, test } from "bun:test";
import { act, cleanup, fireEvent, render, within } from "@testing-library/react";
import { createRef } from "react";
import LevelJourney, { type LevelJourneyEditor } from "../src/components/level/level-journey";
import { createDossier, toClientDto, type DesignDossier } from "../src/lib/leadmagnet/dossier";
import { parseServerSnapshot } from "../src/lib/leadmagnet/dossier-io";
import { levelDossier } from "../src/lib/level/dossier";
import { INITIAL_CONTEXT } from "../src/lib/level/configuration";
import { seedConfiguration } from "../src/lib/level/intake";
import { mergeLevelEdits } from "../src/lib/level/resume";
import { setLocale } from "../src/lib/i18n/core";

afterEach(() => { cleanup(); setLocale("fr"); });
function fixture(custom = false, choice: DesignDossier["cabling"]["lengthChoice"] = "custom_to_confirm") {
  const context = {...INITIAL_CONTEXT, purpose:"TEST — Niveau bas dans une cuve", fluid:"water" as const,
    temperatureMin:"5",temperatureMax:"40",tankHeight:"250",mountingAccess:"top" as const,detectionGoal:"low" as const};
  const configuration = {...seedConfiguration(context),reachMm:223,pointsMm:[50],customDescription:custom?"Corps coudé, accès 18 mm":""};
  const d = levelDossier(createDossier(),context,configuration,{
    lengthChoice:choice,lengthMm:choice==="standard_to_confirm"?1000:choice==="custom_to_confirm"?1375:null,
    connectorChoice:"bare",termination:{kind:"bare_leads"},
  },"TEST — Dossier rouvert",custom?{adjustments:{}}:undefined);
  d.business.contactEmail="test@example.invalid";
  d.business.contactCompany="TEST";
  const parsed = parseServerSnapshot(toClientDto(d));
  if(!parsed.ok) throw new Error(parsed.reason);
  return parsed.dossier;
}
async function change(element:HTMLElement,value:string) {
  const key=Object.keys(element).find(k=>k.startsWith("__reactProps$"))!;
  await act(async()=>{(element as HTMLInputElement).value=value;(element as any)[key].onChange({target:element});});
}

for(const custom of [false,true]) for(const choice of ["undecided","standard_to_confirm","custom_to_confirm"] as const)
test(`reopen ${custom?"custom":"catalogue"} / ${choice}: navigation preserves raw data and cable`,async()=>{
  setLocale("fr"); const source=fixture(custom,choice), before=structuredClone(source);
  const editor=createRef<LevelJourneyEditor>(); const edits:DesignDossier[]=[];
  const view=render(<LevelJourney initialDossier={source} active={false} editorRef={editor}
    reviewContent={<p>Review retained</p>} onDossierChange={d=>edits.push(d)}/>);
  expect(view.getByRole("button",{name:"4. Avec Standex"}).getAttribute("aria-current")).toBe("step");
  expect(view.queryByText("Configurer un capteur de niveau")).toBeNull();
  await act(async()=>editor.current!.editConfiguration());
  const group=view.getByRole("group",{name:"Longueur de câble"});
  const label=choice==="standard_to_confirm"?"Standard":choice==="custom_to_confirm"?"Sur mesure":"Je ne sais pas";
  expect(within(group).getByRole("button",{name:label}).getAttribute("aria-pressed")).toBe("true");
  if(choice==="custom_to_confirm") expect((view.getByLabelText("Longueur sur mesure (cm)") as HTMLInputElement).value).toBe("137,5");
  if(choice==="standard_to_confirm"&&!custom) expect((view.getByLabelText("Longueurs standard documentées") as HTMLSelectElement).value).toBe("1000");
  await act(async()=>fireEvent.click(view.getByRole("button",{name:"2. Configuration"})));
  if(custom) expect((view.getByLabelText("Votre forme et vos contraintes") as HTMLTextAreaElement).value).toBe("Corps coudé, accès 18 mm");
  else expect((view.getByRole("textbox",{name:"Hauteur utile de la cuve (cm)"}) as HTMLInputElement).value).toBe("25");
  await act(async()=>fireEvent.click(view.getByRole("button",{name:"Retour à mon besoin"})));
  await act(async()=>fireEvent.click(view.getByRole("button",{name:"4. Avec Standex"})));
  await act(async()=>editor.current!.editProject());
  expect((view.getByLabelText("Votre application") as HTMLTextAreaElement).value).toBe(before.levelStudy!.context.purpose);
  expect(edits).toHaveLength(0); expect(source).toEqual(before);
});

test("editing a reopened custom request keeps no model and leaves business/server-owned fields intact",async()=>{
  setLocale("fr"); let current=fixture(true);const original=structuredClone(current);const editor=createRef<LevelJourneyEditor>();
  const view=render(<LevelJourney initialDossier={current} active={false} editorRef={editor} reviewContent={<p>Review retained</p>}
    onDossierChange={edited=>{current=mergeLevelEdits(current,edited);}}/>);
  await act(async()=>editor.current!.editConfiguration());
  await change(view.getByLabelText("Longueur sur mesure (cm)"),"180");
  await act(async()=>editor.current!.editCustomization("Corps coudé et câble étanche"));
  await act(async()=>editor.current!.editProject());
  await change(view.getByLabelText("Votre application"),"TEST — Cuve étroite, niveau bas");
  await act(async()=>fireEvent.click(view.getByRole("button",{name:"4. Avec Standex"})));
  expect(current.levelStudy!.cableLengthMm).toBe(1800);
  expect(current.levelStudy!.configuration.customDescription).toBe("Corps coudé et câble étanche");
  expect(current.levelStudy!.context.purpose).toBe("TEST — Cuve étroite, niveau bas");
  expect(current.levelStudy!.customRequest).toEqual({adjustments:{}});
  expect(current.selectedSensorId).toBeNull();expect(current.mounting.kind).toBe("undecided");
  expect(current.business).toEqual(original.business);expect(current.id).toBe(original.id);expect(current.revision).toBe(original.revision);
  expect(mergeLevelEdits({...current,id:"other-project"},current).id).toBe("other-project");
});

/** Exercise the actual account callbacks with a validated server-response fixture.
 * The account/network transport is outside this component regression test. */
function accountCallbacks(container:HTMLElement):any {
  const key=Object.keys(container).find(k=>k.startsWith("__reactContainer$"))!;
  const root=(container as any)[key].stateNode.current;
  function walk(node:any):any {
    if(!node)return null;
    if(node.memoizedProps?.onSelectDossier)return node.memoizedProps;
    return walk(node.child)||walk(node.sibling);
  }
  const props=walk(root);if(!props)throw new Error("Mounted account callback not found");return props;
}

for(const custom of [false,true]) test(`cold account reopen routes ${custom?"custom":"catalogue"} level to editable level steps`,async()=>{
  const {DesignSpace}=await import("../src/components/leadmagnet/design-space");
  setLocale("fr");const source=fixture(custom);
  const view=render(<DesignSpace chrome="embedded" visible={false} onGoHome={()=>{}}/>);
  await act(async()=>fireEvent.click(within(view.container.querySelector("header")!).getByRole("button",{name:"Mon espace",hidden:true})));
  const props=accountCallbacks(view.container);
  await act(async()=>{expect(props.onSelectDossier({id:"server-level",revision:2,title:source.title,snapshot:toClientDto(source)}).ok).toBe(true);});
  view.rerender(<DesignSpace chrome="embedded" visible={false} onGoHome={()=>{}}/>);
  // Host intentionally inactive: no 3D renderer, identity API or scroll during tests.
  expect(await view.findByRole("navigation",{name:"Étapes du projet de niveau",hidden:true})).toBeTruthy();
  expect(view.queryByText("2. Couples proposés")).toBeNull();
  const edit=view.getByRole("button",{name:"Modifier la configuration",hidden:true});
  await act(async()=>fireEvent.click(edit));
  expect((view.getByLabelText("Longueur sur mesure (cm)") as HTMLInputElement).value).toBe("137,5");
  await change(view.getByLabelText("Longueur sur mesure (cm)"),"150");
  await act(async()=>fireEvent.click(view.getByRole("button",{name:"4. Avec Standex",hidden:true})));
  expect(view.queryByText("Aucun fichier 3D importé : rien à partager.")).toBeNull();
  expect(view.getByDisplayValue("test@example.invalid")).toBeTruthy();
  if(custom) expect(view.getByText("Aucun modèle retenu")).toBeTruthy();
  await act(async()=>fireEvent.click(within(view.container.querySelector("header")!).getByRole("button",{name:"Mon espace",hidden:true})));
  expect(accountCallbacks(view.container).serverDossierId).toBe("server-level");
});

test("account reopen replaces a suspended level journey; choosing Position from a restored level opens the position questions", async () => {
  const {DesignSpace}=await import("../src/components/leadmagnet/design-space");
  setLocale("fr"); const source=fixture(false);
  const props={chrome:"embedded" as const,detectionChoiceRequest:1,onGoHome:()=>{}};
  const view=render(<DesignSpace {...props} visible />);
  await view.findByRole("heading",{name:"Que souhaitez-vous détecter ?"});
  await act(async()=>fireEvent.click(view.getByRole("button",{name:"Configurer un capteur de niveau"})));
  await change(view.getByLabelText("Votre application"),"Ancien brouillon suspendu");
  view.rerender(<DesignSpace {...props} visible={false} accountRequest={1}/>);
  const account=accountCallbacks(view.container);
  await act(async()=>{expect(account.onSelectDossier({id:"server-level",revision:2,title:source.title,snapshot:toClientDto(source)}).ok).toBe(true);});
  view.rerender(<DesignSpace {...props} visible accountRequest={1}/>);
  expect(view.queryByRole("region",{name:"Types de capteurs"})).toBeNull();
  expect(await view.findByRole("navigation",{name:"Étapes du projet de niveau"})).toBeTruthy();
  await act(async()=>fireEvent.click(view.getByRole("button",{name:"1. Mon besoin"})));
  expect(view.getByLabelText("Votre application")).toHaveProperty("value",source.levelStudy!.context.purpose);
  await act(async()=>fireEvent.click(view.getByRole("button",{name:"Types de capteurs",exact:true})));
  await act(async()=>fireEvent.click(view.getByRole("button",{name:"Configurer un capteur de position"})));
  expect(view.queryByRole("navigation",{name:"Étapes du projet de niveau"})).toBeNull();
  expect(view.getByRole("navigation",{name:"Progression"})).toBeTruthy();
});
