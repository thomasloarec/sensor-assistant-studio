import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof document === "undefined") GlobalRegistrator.register({ url: "https://example.invalid/" });
import { afterEach, expect, test } from "bun:test";
import { act, cleanup, fireEvent, render, within } from "@testing-library/react";
import { setLocale } from "../src/lib/i18n/core";
import LevelJourney, { RangeField } from "../src/components/level/level-journey";

afterEach(() => { cleanup(); setLocale("fr"); });

test("sensor choice presents both images immediately without a WebGL canvas or scene loader", () => {
  setLocale("fr");
  const view = render(<LevelJourney />);
  const pictures = view.container.querySelectorAll(".lv-type-picture img");
  expect(pictures.length).toBe(2);
  for (const picture of pictures) {
    expect(picture.getAttribute("src")).toMatch(/\.webp$/);
    expect(picture.getAttribute("loading")).toBe("eager");
    expect(picture.getAttribute("width")).toBe("1056");
  }
  expect(view.container.querySelector("canvas")).toBeNull();
  expect(view.queryByText("Préparation de l’aperçu…")).toBeNull();
  expect(view.getByRole("button", { name: "Configurer un capteur de position" })).toBeTruthy();
  expect(view.getByRole("button", { name: "Configurer un capteur de niveau" })).toBeTruthy();
});

test("Start returns to the sensor choice without erasing level answers; position keeps its existing callback", async () => {
  setLocale("fr");
  let classicCalls = 0;
  const props = { active: false, onClassic: () => { classicCalls++; } };
  const view = render(<LevelJourney {...props} choiceRequest={1} />);
  await act(async () => fireEvent.click(view.getByRole("button", { name: "Configurer un capteur de niveau" })));
  const purpose = view.getByRole("textbox");
  await changeInput(purpose, "Surveiller ma cuve");
  view.rerender(<LevelJourney {...props} choiceRequest={1} />);
  expect(view.queryByRole("heading", { name: "Que souhaitez-vous détecter ?" })).toBeNull();
  view.rerender(<LevelJourney {...props} choiceRequest={2} />);
  expect(view.getByRole("heading", { name: "Que souhaitez-vous détecter ?" })).toBeTruthy();
  await act(async () => fireEvent.click(view.getByRole("button", { name: "Configurer un capteur de position" })));
  expect(classicCalls).toBe(1);
  await act(async () => fireEvent.click(view.getByRole("button", { name: "Configurer un capteur de niveau" })));
  expect((view.getByRole("textbox") as HTMLTextAreaElement).value).toBe("Surveiller ma cuve");
});

test("multiple level intake prepares five points in cm and percent and preserves the original endpoint objectives",async()=>{
  setLocale("fr");
  const view=render(<LevelJourney active={false}/>);
  const click=async(name:string)=>{await act(async()=>fireEvent.click(view.getByRole("button",{name,exact:true})));};
  const select=async(name:string,value:string)=>{await act(async()=>fireEvent.change(view.getByLabelText(name),{target:{value}}));};
  await click("Configurer un capteur de niveau"); await click("Continuer"); await click("Continuer");
  await select("Accès pour installer le capteur","top");
  await changeInput(view.getByRole("textbox",{name:/Hauteur utile de la cuve/}),"100");
  await click("Continuer"); await select("Niveau à détecter","multiple");
  await select("Combien de niveaux faut-il détecter ?","5");
  for(const i of [4,2,0,3,1]) {
    const target=[5,25,50,75,95][i]!;
    await changeInput(view.getByRole("textbox",{name:`Point ${i+1} (%)`}),String(target));
    expect((view.getByRole("textbox",{name:`Point ${i+1} (cm)`}) as HTMLInputElement).value).toBe(String(target));
  }
  await click("Ouvrir le configurateur");
  expect((view.getByLabelText("Points de détection souhaités") as HTMLSelectElement).value).toBe("5");
  expect(view.getByRole("heading",{name:"LS05",exact:true})).toBeTruthy();
  expect(view.queryByText(/La première proposition ajuste/)).toBeNull();
  expect((view.getByRole("slider",{name:"Hauteur du liquide",exact:true}) as HTMLInputElement).max).toBe("100");
  expect(within(view.getByRole("complementary",{name:"Moniteur de niveau"})).getByText("50 cm · 50 %")).toBeTruthy();
  const cm=view.getByRole("textbox",{name:"Point 3 (cm)"}), percent=view.getByRole("textbox",{name:"Point 3 (%)"});
  await changeInput(percent,"55"); await act(async()=>fireEvent.blur(percent));
  expect((cm as HTMLInputElement).value).toBe("55");
  await click("Continuer vers le résultat");
  expect(view.queryByRole("heading",{name:"Détails du projet"})).toBeNull();
  await click("4. Avec Standex");
  expect(await view.findByText("5 cm · 5 % ; 25 cm · 25 % ; 50 cm · 50 % ; 75 cm · 75 % ; 95 cm · 95 %",{}, {timeout:5000})).toBeTruthy();
  expect(view.getByText(/55 cm · 55 %/)).toBeTruthy();
  await click("2. Configuration");
  expect((view.getByRole("textbox",{name:"Point 3 (cm)"}) as HTMLInputElement).value).toBe("55");
  await click("Retour à mon besoin"); await click("Continuer"); await click("Continuer"); await click("Continuer");
  expect((view.getByRole("textbox",{name:"Point 3 (%)"}) as HTMLInputElement).value).toBe("50");
});

test("single targets receive a feasible proposal; exact cm and percent remain editable in the configurator",async()=>{
  setLocale("fr");
  const view=render(<LevelJourney active={false}/>);
  const click=async(name:string)=>{await act(async()=>fireEvent.click(view.getByRole("button",{name,exact:true})));};
  await click("Configurer un capteur de niveau"); await click("Continuer"); await click("Continuer");
  await changeInput(view.getByRole("textbox",{name:/Hauteur utile de la cuve/}),"200");
  await click("Continuer");
  for(const value of ["high","low"]){
    await act(async()=>fireEvent.change(view.getByLabelText("Niveau à détecter"),{target:{value}}));
    expect(view.queryByRole("textbox",{name:/Hauteur du niveau à détecter/})).toBeNull();
    expect(view.getByText(/Une position adaptée au montage/)).toBeTruthy();
  }
  await click("Ouvrir le configurateur");
  const percent=view.getByRole("textbox",{name:"Point 1 (%)"});
  await changeInput(percent,"95,25"); await act(async()=>fireEvent.blur(percent));
  expect((view.getByRole("textbox",{name:"Point 1 (cm)"}) as HTMLInputElement).value).toBe("190,5");
  expect(view.queryByText("Lecture en attente")).toBeNull();
  expect(view.container.querySelector(".lv-config-actions .simulation-run")?.textContent).toBe("Lancer la simulation");
  expect(view.container.querySelectorAll(".lv-playback button")).toHaveLength(2);
});

test("focusing a rounded percentage never changes the exact height; invalid text restores the current value",async()=>{
  let committed=23;
  const view=render(<RangeField label="Point" value={23} heightMm={312} min={10} max={300} onChange={v=>{committed=v;}}/>);
  const percent=view.getByRole("textbox",{name:"Point (%)"});
  await act(async()=>{fireEvent.focus(percent);fireEvent.blur(percent);});
  expect(committed).toBe(23);
  await changeInput(percent,"abc"); await act(async()=>fireEvent.blur(percent));
  expect(committed).toBe(23);
  expect((percent as HTMLInputElement).value).toBe("7,37");
});

// Same input adapter as questionnaire-render: Happy DOM may share a React DOM
// loaded before the DOM existed. Exercise the rendered handler and real state.
async function changeInput(element: HTMLElement, value: string) {
  const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(prototype, "value")!.set!;
  const key = Object.keys(element).find(key => key.startsWith("__reactProps$"))!;
  const props = (element as unknown as Record<string, { onChange: (event: { target: HTMLElement }) => void }>)[key]!;
  await act(async () => { setter.call(element, value); props.onChange({ target: element }); });
}

test("level questions start with free application text; examples never fill it and fluid edits return to question two", async () => {
  setLocale("fr");
  // active=false keeps only the GPU scene asleep; the real journey and its state remain mounted.
  const view = render(<LevelJourney active={false} />);
  await act(async () => fireEvent.click(view.getByRole("button", { name: "Configurer un capteur de niveau" })));
  expect(view.getByRole("heading", { name: "Dans quel équipement, et pour quoi faire ?" })).toBeTruthy();
  expect(view.queryByRole("button", { name: "Commander une pompe" })).toBeNull();
  const answer = view.getByRole("textbox", { name: "Votre application" }) as HTMLTextAreaElement;
  await act(async () => fireEvent.click(view.getByRole("button", { name: "Exemple suivant" })));
  expect(view.getByText(/Dans un climatiseur/)).toBeTruthy();
  expect(answer.value).toBe("");
  await changeInput(answer, "Cuve sous la machine ; alarme avant débordement.");
  await act(async () => fireEvent.click(view.getByRole("button", { name: "Continuer", exact: true })));
  expect(view.getByRole("heading", { name: "Quel liquide, à quelles températures ?" })).toBeTruthy();
  await changeInput(view.getByLabelText("Température minimale (°C)"), "10");
  await changeInput(view.getByLabelText("Température maximale (°C)"), "25");
  await act(async () => fireEvent.click(view.getByRole("button", { name: "Continuer", exact: true })));
  expect(view.getByText(/seul un orifice de 2,5 cm/)).toBeTruthy();
  expect(view.queryByText(/Vous comparerez les montages/)).toBeNull();
  await act(async () => fireEvent.click(view.getByRole("button", { name: "Continuer", exact: true })));
  await act(async () => fireEvent.click(view.getByRole("button", { name: "Ouvrir le configurateur" })));
  await act(async () => fireEvent.change(view.getByLabelText("Points de détection souhaités"), { target: { value: "4" } }));
  expect(view.getByRole("heading", { name: "LS04", exact: true })).toBeTruthy();
  const length = view.getByRole("slider", { name: "Longueur souhaitée sous fixation" }) as HTMLInputElement;
  expect(Number(length.value)).toBe(9.9);
  await act(async () => fireEvent.click(view.getByRole("button", { name: /Modifier le liquide et les températures/ })));
  expect(view.getByRole("heading", { name: "Quel liquide, à quelles températures ?" })).toBeTruthy();
  expect((view.getByLabelText("Température maximale (°C)") as HTMLInputElement).value).toBe("25");
  await act(async () => fireEvent.click(view.getByRole("button", { name: "Revenir au configurateur" })));
  expect((view.getByLabelText("Points de détection souhaités") as HTMLSelectElement).value).toBe("4");
  await act(async () => fireEvent.click(view.getByRole("button", { name: "Retour à mon besoin" })));
  expect((view.getByRole("textbox", { name: "Votre application" }) as HTMLTextAreaElement).value).toContain("Cuve sous la machine");
});

test("intake seeds a top-mounted low level with a local float range; subsequent edits retain manual settings", async () => {
  setLocale("fr");
  const view = render(<LevelJourney active={false} />);
  const click = async (name: string) => { await act(async () => fireEvent.click(view.getByRole("button", { name, exact: true }))); };
  const select = async (name: string, value: string) => { await act(async () => fireEvent.change(view.getByLabelText(name), { target: { value } })); };
  await click("Configurer un capteur de niveau"); await click("Continuer"); await click("Continuer");
  await select("Accès pour installer le capteur", "top");
  await changeInput(view.getByRole("textbox", { name: /Hauteur utile de la cuve \(cm\)/ }), "18");
  await click("Continuer"); await select("Niveau à détecter", "low");
  await click("Ouvrir le configurateur");
  expect(view.getByRole("heading", { name: "LS04", exact: true })).toBeTruthy();
  expect((view.getByLabelText("Fixation dans la cuve") as HTMLSelectElement).value).toBe("top");
  expect(Number((view.getByRole("slider", { name: "Point 1" }) as HTMLInputElement).value)).toBe(3.6);
  expect(Number((view.getByRole("slider", { name: "Course du flotteur entre les butées" }) as HTMLInputElement).value)).toBe(1.05);
  await changeInput(view.getByRole("slider", { name: "Course du flotteur entre les butées" }), "2");
  await click("Retour à mon besoin"); await click("2. Configuration");
  expect(Number((view.getByRole("slider", { name: "Course du flotteur entre les butées" }) as HTMLInputElement).value)).toBe(2);
  await click("Retour à mon besoin"); await click("Continuer"); await click("Continuer");
  await select("Accès pour installer le capteur", "free"); await click("Continuer"); await click("Ouvrir le configurateur");
  expect(view.getByRole("heading", { name: "LS01", exact: true })).toBeTruthy();
  const monitor = within(view.getByRole("complementary", { name: "Moniteur de niveau" }));
  expect(monitor.getByText("Forme A")).toBeTruthy();
  await click("Niveau haut"); expect(monitor.getByText("Forme B")).toBeTruthy();
  await changeInput(view.getByRole("slider", { name: "Hauteur du liquide", exact: true }), "17.2");
  expect(monitor.getByText("Niveau haut non détecté")).toBeTruthy();
  await changeInput(view.getByRole("slider", { name: "Hauteur du liquide", exact: true }), "17.3");
  expect(monitor.getByText("Niveau haut détecté")).toBeTruthy();
});

test("operator monitor follows resizes and explicit repairs across point, horizontal and continuous modes", async () => {
  setLocale("fr");
  const view = render(<LevelJourney active={false} />);
  const click = async (name: string) => { await act(async () => fireEvent.click(view.getByRole("button", { name, exact: true }))); };
  await click("Configurer un capteur de niveau");
  await changeInput(view.getByLabelText("Votre application"),"Détecter le niveau du liquide dans un réservoir.");
  await click("Continuer"); await click("Continuer"); await click("Continuer"); await click("Ouvrir le configurateur");
  await act(async () => fireEvent.change(view.getByLabelText("Points de détection souhaités"), { target: { value: "4" } }));
  const monitor = view.getByRole("complementary", { name: "Moniteur de niveau" });
  expect(monitor.querySelectorAll("input, select, textarea, button")).toHaveLength(0);
  expect([...monitor.querySelectorAll("li .t-body")].map(el => el.textContent)).toEqual(["P4 · Niveau haut", "P3 · Niveau intermédiaire", "P2 · Niveau intermédiaire", "P1 · Niveau bas"]);
  for (const height of [60, 150, 6]) {
    await changeInput(view.getByRole("slider", { name: "Hauteur utile de la cuve" }), String(height));
    expect(view.queryByText("Lecture en attente")).toBeNull();
    const points = [1,2,3,4].map(n => Number((view.getByRole("slider", { name: `Point ${n}`, exact: true }) as HTMLInputElement).value));
    expect(points.every((p, i) => p <= height && (i === 0 || p > points[i - 1]!))).toBe(true);
  }
  await changeInput(view.getByRole("slider", { name: "Hauteur du liquide", exact: true }), "6");
  expect(monitor.querySelector('[data-point="4"]')?.getAttribute("data-reached")).toBe("true");
  expect(monitor.querySelector('[data-point="1"]')?.getAttribute("data-reached")).toBe("true");
  await changeInput(view.getByRole("slider", { name: "Hauteur du liquide", exact: true }), "0");
  expect(monitor.querySelector('[data-point="1"]')?.getAttribute("data-reached")).toBe("false");
  expect(monitor.querySelector('[data-point="4"]')?.getAttribute("data-reached")).toBe("false");
  await click("Horizontale");
  expect(within(monitor).getByText("Lecture en attente")).toBeTruthy();
  expect((view.getByLabelText("Points de détection souhaités") as HTMLSelectElement).value).toBe("4");
  await act(async () => fireEvent.change(view.getByLabelText("Points de détection souhaités"), { target: { value: "1" } }));
  expect(view.queryByRole("button", {name:"Recentrer le point"}) === null).toBe(true);
  expect(view.getByRole("heading", { name: "LS03", exact: true })).toBeTruthy();
  expect(monitor.querySelector('[data-contact="open"]')).toBeTruthy();
  await click("En continu");
  await click("Passer en vertical");
  expect(Number((view.getByRole("slider", { name: "Longueur souhaitée sous fixation" }) as HTMLInputElement).value)).toBe(6);
  await changeInput(view.getByRole("slider", { name: "Hauteur du liquide", exact: true }), "4.3");
  const meter = within(monitor).getByRole("meter");
  expect(meter.getAttribute("aria-valuenow")).toBe("4");
  expect(within(monitor).getByText("67 %")).toBeTruthy();
  await click("Prévoir une forme spécifique");
  expect(view.getByRole("button",{name:"4. Avec Standex"}).getAttribute("aria-current")).toBe("step");
  await changeInput(await view.findByLabelText("Adaptations souhaitées"), "Corps coudé pour accès latéral.");
  expect(view.getByRole("heading", { name:"Votre demande de personnalisation" })).toBeTruthy();
});


test("dimension entry accepts exact decimals, refuses out-of-range values and rejects empty or invalid text", async () => {
  let committed = 220;
  const view = render(<RangeField label="Dimension" value={220} min={60} max={540} step={10} onChange={v => { committed = v; }} />);
  const field = view.getByRole("textbox", {name:"Dimension (cm)"});
  for (const [text, expected] of [["22,15",221.5],["900",221.5],["1.2",221.5],["",221.5],["abc",221.5]] as const) {
    await changeInput(field,text); await act(async()=>fireEvent.blur(field)); expect(committed).toBe(expected);
  }
  await changeInput(field,"333"); await act(async()=> {
    const key=Object.keys(field).find(k=>k.startsWith("__reactProps$"))!;
    (field as unknown as Record<string,{onKeyDown:(event:{key:string})=>void}>)[key]!.onKeyDown({key:"Escape"});
  });
  expect((field as HTMLInputElement).value).toBe("22");
});

test("decimal centimetres survive intake, configuration, cable review and Standex; manual impossible points stay explicit", async()=>{
  setLocale('fr');
  const view=render(<LevelJourney active={false}/>);
  const click=async(name:string)=>{await act(async()=>fireEvent.click(view.getByRole('button',{name,exact:true})));};
  await click('Configurer un capteur de niveau'); await click('Continuer'); await click('Continuer');
  await changeInput(view.getByRole('textbox',{name:/Hauteur utile de la cuve/}),'200');
  await click('Continuer');
  await act(async()=>fireEvent.change(view.getByLabelText('Niveau à détecter'),{target:{value:'high'}}));
  await click('Ouvrir le configurateur');
  const height=view.getByRole('textbox',{name:'Point 1 (cm)'});
  await changeInput(height,'190,5'); await act(async()=>fireEvent.blur(height));
  expect((view.getByRole('textbox',{name:'Point 1 (cm)'}) as HTMLInputElement).value).toBe('190,5');
  const level=view.getByRole('slider',{name:'Hauteur du liquide',exact:true}) as HTMLInputElement;
  expect(Number(level.max)).toBe(191.2);
  await changeInput(level,'200');
  expect(Number(level.value)).toBe(191.2);
  expect(view.getByText('Niveau haut détecté')).toBeTruthy();
  await click('Continuer vers le résultat');
  await click('Sur mesure');
  await changeInput(view.getByRole('textbox',{name:'Longueur sur mesure (cm)'}),'20,5');
  expect((view.getByRole('textbox',{name:'Longueur sur mesure (cm)'}) as HTMLInputElement).value).toBe('20,5');
  expect(view.getByText(/1 point\(s\) · 190,5 cm/)).toBeTruthy();
  await click('4. Avec Standex');
  expect(await view.findByText('20,5 cm',{}, {timeout:5000})).toBeTruthy();
  expect(view.getByText(/1 point\(s\) · 190,5 cm/)).toBeTruthy();
  await click('2. Configuration'); await click('Horizontale'); await click('Niveau bas');
  const point=view.getByRole('slider',{name:'Point 1',exact:true}) as HTMLInputElement;
  expect(Number(point.min)).toBe(4.5);
  await changeInput(point,point.min);
  expect(view.queryByText('Lecture en attente')===null).toBe(true);
  const input=view.getByRole('textbox',{name:'Point 1 (cm)',exact:true});
  await changeInput(input,'0'); await act(async()=>fireEvent.blur(input));
  expect((input as HTMLInputElement).value).toBe('4,5');
  expect(view.queryByText('Lecture en attente')).toBeNull();
  expect(view.getByRole('alert').textContent).toContain('Valeur conservée');
  await changeInput(input,'4,5'); await act(async()=>fireEvent.blur(input));
  expect(view.queryByText('Lecture en attente')===null).toBe(true);
});

test("points keep physical order and rejected cm or percent edits leave the working monitor unchanged",async()=>{
  setLocale("fr"); const view=render(<LevelJourney active={false}/>);
  const click=async(name:string)=>{await act(async()=>fireEvent.click(view.getByRole("button",{name,exact:true})));};
  await click("Configurer un capteur de niveau"); await click("Continuer"); await click("Continuer");
  await changeInput(view.getByRole("textbox",{name:/Hauteur utile de la cuve/}),"30"); await click("Continuer");
  await act(async()=>fireEvent.change(view.getByLabelText("Niveau à détecter"),{target:{value:"multiple"}}));
  expect(view.getAllByRole("textbox").map(e=>e.closest("label")?.textContent).filter(Boolean).slice(0,2)).toEqual(["Point 2 (cm)","Point 2 (%)"]);
  await changeInput(view.getByRole("textbox",{name:"Point 2 (cm)"}),"20");
  await changeInput(view.getByRole("textbox",{name:"Point 1 (cm)"}),"10");
  expect(view.getByRole("region",{name:"Vos repères dans la cuve"})).toBeTruthy();
  await click("Ouvrir le configurateur");
  const cm=view.getByRole("textbox",{name:"Point 1 (cm)"});
  const monitor=view.getByRole("complementary",{name:"Moniteur de niveau"});
  const before=monitor.textContent;
  for(const [name,raw] of [["Point 1 (cm)","25"],["Point 1 (%)","90"],["Point 1 (cm)","abc"]]) {
    const field=view.getByRole("textbox",{name}); await changeInput(field,raw); await act(async()=>fireEvent.blur(field));
    expect((cm as HTMLInputElement).value).toBe("10"); expect(monitor.textContent).toBe(before);
    expect(view.getByRole("alert").closest(".lv-point-entry")?.textContent).toContain("Point 1");
    expect(view.queryByText("Lecture en attente")).toBeNull();
  }
  await changeInput(cm,"11"); await act(async()=>fireEvent.blur(cm));
  expect((cm as HTMLInputElement).value).toBe("11"); expect(view.queryByRole("alert")).toBeNull();
});

test("Result owns cable choices; Standex owns business fields and keeps contact and cable decisions on return",async()=>{
  setLocale("fr"); const view=render(<LevelJourney active={false}/>);
  const click=async(name:string)=>{await act(async()=>fireEvent.click(view.getByRole("button",{name,exact:true})));};
  await click("Configurer un capteur de niveau");
  await changeInput(view.getByLabelText("Votre application"),"Détecter le niveau du liquide dans un réservoir.");
  await click("2. Configuration");
  const controls=view.getByRole("complementary",{name:"Votre configuration"});
  expect(within(controls).getByRole("button",{name:/Modifier le liquide/})).toBeTruthy();
  expect(within(controls).queryByRole("button",{name:"Continuer vers le résultat"})).toBeNull();
  await click("Continuer vers le résultat");
  expect(view.queryByRole("heading",{name:"Détails du projet"})).toBeNull();
  expect(view.queryByRole("heading",{name:"Vos coordonnées"})).toBeNull();
  await click("Standard");
  expect([...view.getByLabelText("Longueurs standard documentées").querySelectorAll("option")].map(el=>el.textContent)).toEqual(["À définir","50 cm","100 cm","500 cm"]);
  await click("Sur mesure");
  await changeInput(view.getByRole("textbox",{name:"Longueur sur mesure (cm)"}),"20,5");
  await click("Pas besoin de connecteur");
  await click("Continuer avec Standex →");
  expect(await view.findByRole("heading",{name:"Détails du projet"})).toBeTruthy();
  expect(view.getByRole("button",{name:"Envoyer mon projet",exact:true})).toBeTruthy();
  expect(view.getByRole("button",{name:"Télécharger le rapport complet du projet (PDF)",exact:true})).toBeTruthy();
  expect(view.queryByRole("button",{name:"Télécharger le dossier de travail",exact:true})).toBeNull();
  expect(view.queryByRole("heading",{name:"Câble et connexion"})).toBeNull();
  expect(view.getByText("20,5 cm")).toBeTruthy(); expect(view.getByText("Fils nus")).toBeTruthy();
  await changeInput(view.getByRole("textbox",{name:"Nom",exact:true}),"Test local");
  await click("Modifier la configuration");
  expect((view.getByRole("textbox",{name:"Longueur sur mesure (cm)"}) as HTMLInputElement).value).toBe("20,5");
  const length=within(view.getByRole("group",{name:"Longueur de câble"}));
  await act(async()=>fireEvent.click(length.getByRole("button",{name:"Je ne sais pas"})));
  const connector=within(view.getByRole("group",{name:"Connecteur"}));
  await act(async()=>fireEvent.click(connector.getByRole("button",{name:"Je ne sais pas"})));
  await click("Continuer avec Standex →");
  expect(view.queryByText("20,5 cm")).toBeNull(); expect(view.queryByText("Fils nus")).toBeNull();
  expect((view.getByRole("textbox",{name:"Nom",exact:true}) as HTMLInputElement).value).toBe("Test local");
});


test("immersive configuration shares the workshop header and preserves settings across navigation", async () => {
  setLocale("fr"); const changes:boolean[]=[]; let closed=0;
  const view=render(<LevelJourney active={false} onConfigurationChange={open=>changes.push(open)} onCloseConfiguration={()=>closed++}/>);
  const click=async(name:string)=>{await act(async()=>fireEvent.click(view.getByRole("button",{name,exact:true})));};
  await click("Configurer un capteur de niveau");
  await changeInput(view.getByLabelText("Votre application"),"Détecter le niveau haut d’eau dans une cuve.");
  await click("2. Configuration");
  expect(changes.at(-1)).toBe(true);
  expect(view.queryByRole("navigation",{name:"Étapes du projet de niveau"})).toBeNull();
  expect(view.container.querySelectorAll(".workspace-panel-header")).toHaveLength(1);
  expect(view.container.querySelector(".immersive .lv-continue")?.textContent).toBe("Continuer vers le résultat");
  await changeInput(view.getByRole("textbox",{name:"Hauteur utile de la cuve (cm)"}),"25");
  await act(async()=>fireEvent.blur(view.getByRole("textbox",{name:"Hauteur utile de la cuve (cm)"})));
  await click("Fermer"); expect(closed).toBe(1);
  await click("Retour à mon besoin"); expect(changes.at(-1)).toBe(false);
  expect(view.getByLabelText("Votre application")).toHaveProperty("value","Détecter le niveau haut d’eau dans une cuve.");
  await click("2. Configuration");
  expect(view.getByRole("textbox",{name:"Hauteur utile de la cuve (cm)"})).toHaveProperty("value","25");
  await click("Continuer vers le résultat"); expect(changes.at(-1)).toBe(false);
  expect(view.getByRole("button",{name:"3. Résultat"}).getAttribute("aria-current")).toBe("step");
});
