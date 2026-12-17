/** Catalogue adaptation v1, separate from the frozen Form66 calibration.
 * Internal datums are explicit modelling hypotheses. No brochure bound is fitted.
 * All responses use the shared C1% response and the common k×AT threshold.
 */
import { insertionParts } from './insertion-profile';
import { workshopHousingYawDeg } from './housing-pose';
import { illustratedForm } from './contact-forms';
import { SENSOR_CATALOG, sensorById, customLayout, bladeOffsetX, bladeOffsetY, overallEnvelope } from './sensor-catalog';
import { BARE_MAGNETS, packagedMagnet, ACTIVATION_BROCHURE } from './magnet-catalog';
import { guideRangesFor, guideSensitivityClasses } from './activation-guide';
import { pedagogicalFrame, type PedagogicalFrame } from './pedagogical-poses';
import { rotate, componentPose, cycleU } from './machine-assembly';
import type { Vec3 } from './magnetic-workshop';
import { momentFor, magnetSize, poseAt, type WorkshopConfig } from './magnetic-workshop';
import { PILOT_MAGNETS, type PilotMagnet } from '../detection-lab/magnets';
import { gaussLegendre, reedResponse, type MagnetPose, type PoseEvaluation } from '../detection-lab/pose';
import { cylinderExteriorFieldX } from '../detection-lab/field';
import { PROFILE, type ReedScenario } from '../detection-lab/profile';
import { prepareBlockField } from './magnetics/field';
import { axisNodes, type PlacementEvidence, type SampledVolume, type TableSample } from '../detection-lab/workshop-experiment';
import { magnetObb, obstacleOverlap, prepareObstacleOverlap, obstacleCacheData, type Obb } from '../detection-lab/obstacles';
import { publishedRowsForCouple, publishedRowsSourceUrl, PUBLISHED_REGISTRY } from './magnetics/registries';
import { CATALOGUE_RESPONSE, catalogueThresholds as classThresholds, catalogueScenarios, catalogueNominalScenario as nominalScenario } from './catalogue-response';

export const CATALOGUE_MODEL_VERSION='catalogue-c1-analogy-4.3.1';
/* i18n-canonical: internal diagnostic codes, never UI labels. */
const INTERNAL={missing:'catalogue_profile_missing',prior:'catalogue_modelling_prior',source:'catalogue_illustrative',leads:'length_only_analogy_leads_uncharacterized'};
/* i18n-canonical: model status, not product qualification. */
export const CATALOGUE_LABELS={form66:'Modèle 66 adapté',documented:'Distances constructeur disponibles · géométrie estimée',analogy:'Modèle par analogie',notice:'Simulation indicative · distances à confirmer avec Standex',datum:'Centre et axe internes estimés, non mesurés par le fabricant.',proxy:'Aimant représenté par un cylindre équivalent approximatif ; identité et boîtier conservés.',class:'Classe de modèle indicative ; le contact électrique ne définit pas une classe AT.',ferrous:'MK02 est un détecteur de métal ferreux à aimant intégré : cette illustration reed + aimant externe ne prédit pas sa fonction.',f1:'L’implantation interne supposée ne reproduit pas encore la distance frontale publiée. Les zones affichées ne permettent pas de conclure sur cette approche ; faire confirmer le placement par Standex.',fallbackC:'Classe de modèle C de repli : classe du produit non connue.',reed66:'Reed 66 identifié par la variante choisie',reed66assumed:'Reed 66 supposé : variante non précisée',analogyReed:'Analogie avec un autre reed : réponse transposée, non mesurée',partialA:'Classe A : seule la borne prudente de 10 AT est modélisée ; aucune conclusion en dessous.',material:'Matériaux et implantation non caractérisés : zones indicatives, pas de prédiction affirmative.'};
type Family='66-capable'|'other'|'illustrative';
/** Each entry is intentional. The length is a bounded modelling prior, NOT glass specification. */
export const CATALOGUE_PROFILES:Record<string,{family:Family;lengthMm:number;method:string}>= {
 MK01:{family:'other',lengthMm:12,method:'board-centre'}, MK15:{family:'other',lengthMm:10,method:'body-centre'},
 'MK15-NC':{family:'other',lengthMm:10,method:'body-centre'},
 MK16:{family:'other',lengthMm:8,method:'body-centre'}, MK17:{family:'other',lengthMm:6,method:'body-centre'},
 MK22:{family:'other',lengthMm:8,method:'body-centre'}, MK30:{family:'other',lengthMm:14,method:'board-centre'},
 MK31:{family:'other',lengthMm:4,method:'board-centre'}, 'MK06-4':{family:'other',lengthMm:8,method:'body-centre'},
 'MK06-5':{family:'other',lengthMm:8,method:'body-centre'}, 'MK06-6':{family:'other',lengthMm:10,method:'body-centre'},
 'MK06-7':{family:'66-capable',lengthMm:14,method:'body-centre'}, 'MK06-8':{family:'66-capable',lengthMm:14,method:'body-centre'}, 'MK06-10':{family:'66-capable',lengthMm:14,method:'body-centre'},
 'MK24-A-J':{family:'other',lengthMm:3,method:'miniature-centre'},
 'MK24-B-J':{family:'other',lengthMm:3,method:'miniature-centre'}, MK03:{family:'66-capable',lengthMm:14,method:'body-centre'},
 MK07:{family:'66-capable',lengthMm:14,method:'nose-datum-estimate-2mm-cover'},
 MK02:{family:'other',lengthMm:14,method:'body-centre'}, MK04:{family:'66-capable',lengthMm:14,method:'body-centre'},
 MK05:{family:'66-capable',lengthMm:14,method:'body-centre'}, MK13:{family:'66-capable',lengthMm:14,method:'body-centre'},
 MK14:{family:'66-capable',lengthMm:14,method:'body-centre'}, MK18:{family:'other',lengthMm:10,method:'body-centre'},
 MK20_1:{family:'other',lengthMm:6,method:'body-centre'}, MK20_2:{family:'other',lengthMm:5,method:'body-centre'},
 MK21:{family:'66-capable',lengthMm:14,method:'body-centre'}, MK21PR:{family:'other',lengthMm:14,method:'body-centre'},
 MK26:{family:'other',lengthMm:14,method:'body-centre'}, MK27:{family:'other',lengthMm:14,method:'body-centre'},
 'MK11-M5':{family:'other',lengthMm:14,method:'body-centre'}, 'MK11-M8':{family:'66-capable',lengthMm:14,method:'body-centre'},
 'MK11-P-M8':{family:'other',lengthMm:14,method:'body-centre'}, 'MK11-B-M6':{family:'other',lengthMm:14,method:'body-centre'},
 MK36:{family:'other',lengthMm:10,method:'body-centre'}, MK37:{family:'other',lengthMm:14,method:'body-centre'},
 MK38:{family:'66-capable',lengthMm:14,method:'body-centre'}, GENERIC:{family:'illustrative',lengthMm:14,method:'illustrative-centre'},
 CUSTOM:{family:'illustrative',lengthMm:14,method:'illustrative-centre'},
};
export function catalogueModel(c:WorkshopConfig){
 const p=CATALOGUE_PROFILES[c.sensorId];if(!p)throw Error(INTERNAL.missing);
 const sensor=sensorById(c.sensorId),rows=guideRangesFor(c.sensorId,c.magnetModel),publishedRows=publishedRowsForCouple(c.sensorId,c.magnetModel,PUBLISHED_REGISTRY);
 const form = illustratedForm(c);
 const publishedSelection=publishedRows.find(r=>r.sensitivityClass===c.sensitivity && r.contactForm==="1"+form);
 const selected=(form==="A" ? c.guideReference : null)??publishedSelection?.sensorReference??'';
 // Keep the illustrative magnetic thresholds unchanged. Do not attribute a
 // normally-open reed or its documentary distances to another switch form.
 const illustrativeSwitch = form !== "A" && !publishedSelection;
 const family = (() => {
   if (illustrativeSwitch) return c.sensorId==="MK01" || c.sensorId==="MK06-8" ? "90" : "analogy";
   if (selected.includes("GP501")) return "GP501";
   if (selected.includes("85")) return "85";
   if (selected.includes("90")) return "90";
   if (p.family === "66-capable") {
     if (selected.includes("66") || sensor.productFamily === "MK06") return "66";
     if (!selected && c.sensorId !== "MK38") return "66-assumed";
   }
   return "analogy";
 })();
 const status = illustrativeSwitch ? "analogy"
   : family === "66" || family === "66-assumed" ? "form66"
   : rows.length || publishedRows.length ? "documented" : "analogy";
 const lengthMm=family==='GP501'?Math.min(10,sensor.body[0]*.7):p.lengthMm;
 const bare=BARE_MAGNETS.find(m=>m.id===c.magnetModel),pack=packagedMagnet(c.magnetModel);
 const body=magnetSize(c);
 const moments=pack?.momentTypE6Vscm;const q=bare?.moment??(typeof moments==='number'?moments:Array.isArray(moments)?Math.min(...moments):null);
 // Explicit same-family prior for uncharacterised N42 variants. This is NOT
 // a measured N42 moment: documentary q stays null and favorable stays variable.
 const familySource=q===null&&pack?.grade==='N42'&&pack.documentedAs?packagedMagnet(pack.documentedAs):null;
 const familyMoment=typeof familySource?.momentTypE6Vscm==='number'?familySource.momentTypE6Vscm:null;
 const fieldMoment=q??familyMoment??7.2;
 const verified=PILOT_MAGNETS.find(m=>m.id===c.magnetModel);
 // Field source in PHYSICAL mm (never rescaled by the reed length):
 // verified pilots keep their frozen cylinder; bare catalogue blocks use the
 // analytic block field; bare cylinders use their own geometry; packaged inserts
 // are an explicit equivalent-cylinder hypothesis inside the real outer body.
 const vol=(bare?.shape==='block'?body[0]*body[1]*body[2]:Math.PI*(body[1]/2)**2*body[0])*1e-9;
 const insertD=Math.min(5,body[1],body[2]),insertL=Math.min(8,body[0]);
 const J=fieldMoment*1e-8/(pack?Math.PI*(insertD/2000)**2*(insertL/1000):vol);
 const field:CatalogueField=verified?{kind:'cylinder',radiusMm:verified.diameterMm/2,lengthMm:verified.lengthMm,jT:verified.jT}:bare?.shape==='block'?{kind:'block',dims:[body[0],body[1],body[2]],brMt:J*1000}:pack?{kind:'cylinder',radiusMm:insertD/2,lengthMm:insertL,jT:J}:{kind:'cylinder',radiusMm:body[1]/2,lengthMm:body[0],jT:J};
 const magnet:PilotMagnet=verified??{...PILOT_MAGNETS[0]!,label:c.magnetModel,material:bare?.material??pack?.magnetMaterial??'unknown',momentRaw:INTERNAL.prior};
 // MK06.pdf p. 2 maps H to the same 15–20 AT interval as class C.
 // Only the illustrative threshold is shared. Keep the 90 model and no NO distances.
 const className=['A','B','C','D','E','F'].includes(c.sensitivity)?c.sensitivity:'C';
 const reasons=[CATALOGUE_LABELS.notice,CATALOGUE_LABELS.datum,...(pack||(!verified&&bare?.shape!=='block')?[CATALOGUE_LABELS.proxy]:[]),...(className!==c.sensitivity?[CATALOGUE_LABELS.class]:[]),...(className==='A'?[CATALOGUE_LABELS.partialA]:[]),...(c.sensorId==='MK02'?[CATALOGUE_LABELS.ferrous]:[]),...(c.ferromagnetic||c.temperature!=='ambient'?[CATALOGUE_LABELS.material]:[])];
 return {version:CATALOGUE_MODEL_VERSION,sensorId:c.sensorId,magnetId:c.magnetModel,family,status:status as 'form66'|'documented'|'analogy',lengthMm,scale:lengthMm/14,centre:rotate([bladeOffsetX(sensor),bladeOffsetY(sensor),0],[0,c.machine?0:workshopHousingYawDeg(c.sensorId,c.geometry,sensor.cableSide),0]),axis:[1,0,0] as Vec3,body:sensor.body,magnetBody:body,magnet,field,magnetGeometry:verified?'verified-cylinder':bare?.shape==='block'?'analytic-block':bare?.shape==='cylinder'&&q!==null?'moment-cylinder':'equivalent-cylinder',moment:q,fieldMoment,familyAnalogy:familyMoment!==null,familyMagnet:familyMoment!==null?familySource?.id:null,unknownMoment:q===null,className,contact:sensor.contact,reference:selected,rows,publishedRows,publishedSource:publishedRowsSourceUrl(publishedRows),familyReferences:PUBLISHED_REGISTRY.rows.filter(r=>r.sensorFamily===c.sensorId).map(r=>r.sensorReference),reasons,sources:[ACTIVATION_BROCHURE,publishedRowsSourceUrl(publishedRows)??sensor.sourceFile??INTERNAL.source,...(familyMoment!==null?['/datasheets/Packaged-Magnets.pdf']:[])],method:p.method,leadEffect:INTERNAL.leads};
}
type Frame=[Vec3,Vec3,Vec3];
export type CatalogueField={kind:'cylinder';radiusMm:number;lengthMm:number;jT:number}|{kind:'block';dims:Vec3;brMt:number};
/** Magnet pose with its full BODY frame (rows = body X/Y/Z), independent of the pole axis. */
export type CataloguePose=MagnetPose&{frame?:Frame};
const dot=(a:readonly number[],b:readonly number[])=>a.reduce((sum,n,i)=>sum+n*(b[i]??0),0);
const E:Frame=[[1,0,0],[0,1,0],[0,0,1]];
/** Body frame in WORLD axes, same rotation as the scene and approachOffset. */
export function magnetBodyFrame(c:WorkshopConfig,angle:number):Frame{return E.map(e=>rotate(e,[0,-angle,c.magnetTilt])) as Frame;}
/** Shares poseAt (surface-gap convention incl. F1 faces) for position and the scene rotation for the body. */
export function catalogueFrame(c:WorkshopConfig,t:number):PedagogicalFrame&{pose:CataloguePose;world:CataloguePose}{
 const f=pedagogicalFrame(c,t);
 if(c.machine){
  const mp=componentPose(c.machine,'magnet',cycleU(c.machine,t)),axis=mp.transform(momentFor({...c,magnetTilt:0},0));
  const wf=magnetBodyFrame({...c,magnetTilt:0},0).map(v=>mp.transform(v)) as Frame;
  const toLocal=(v:Vec3)=>f.basis.map(b=>dot(b,v)) as Vec3;
  return {...f,world:{...f.world,axis,frame:wf},pose:{...f.pose,axis:toLocal(axis),frame:wf.map(toLocal) as Frame}};
 }
 // Global mounting (mountX/Z, mountAngle) then the sensor's own rotation, as in the scene.
 const p=poseAt(c,t),M=(v:Vec3)=>rotate(v,[0,-c.mountAngle,0]),origin:Vec3=[c.mountX,0,c.mountZ];
 const axis=M(momentFor(c,p.angle)),wf=magnetBodyFrame(c,p.angle).map(M) as Frame;
 const basis=E.map(e=>M(rotate(e,[0,-c.sensorAngle,0]))) as Frame,mp=M(p.position);
 const center=mp.map((v,i)=>v+(origin[i]??0)) as Vec3;
 const toLocal=(v:Vec3)=>basis.map(b=>dot(b,v)) as Vec3;
 return {origin,basis,world:{center,axis,frame:wf},pose:{center:toLocal(mp),axis:toLocal(axis),frame:wf.map(toLocal) as Frame}};
}
export function catalogueBodyObb(c:WorkshopConfig):Obb{const s=sensorById(c.sensorId);return {path:'sensor-body',c:[0,0,0],a:E,h:(s.insertionMount?overallEnvelope(s):s.body).map(n=>n/2) as Vec3};}
/** The custom PCB is not a solid box up to the top of the reed. Keep separate
 * conservative envelopes for the board and its moulded component. */
export function catalogueBodyObbs(c:WorkshopConfig):Obb[]{
 const sensor=sensorById(c.sensorId),layout=customLayout(sensor);
 if(sensor.insertionMount){
  const yaw=c.machine?0:workshopHousingYawDeg(c.sensorId,c.geometry,sensor.cableSide);
  return insertionParts(sensor).map(p=>({path:`sensor-${p.name}`,c:rotate([p.center,0,0],[0,yaw,0]),a:E.map(v=>rotate(v,[0,yaw,0])) as Frame,h:[p.length/2,p.diameter/2,p.diameter/2] as Vec3}));
 }
 if(!layout)return [catalogueBodyObb(c)];
 return [
  {path:'custom-pcb',c:[0,-sensor.body[1]/2+layout.pcbThickness/2,0],a:E,h:[layout.pcbLength/2,layout.pcbThickness/2,layout.pcbWidth/2]},
  {path:'custom-reed',c:[0,bladeOffsetY(sensor),0],a:E,h:[layout.reedLength/2,layout.reedDiameter/2,layout.reedDiameter/2]},
 ];
}
/** Catalogue evaluator (physical mm). Same blade integral, Gauss nodes and shared blade means as the
 * frozen kernel; reed effective length and scenario shifts scale with the profile's estimated
 * reed length (documented hypothesis); the calculation domain does NOT. */
export function catalogueEvaluate(m:ReturnType<typeof catalogueModel>,pose:CataloguePose,s:ReedScenario,frame:Frame,quadrature=PROFILE.reed.quadraturePerBlade):PoseEvaluation{
 return prepareCatalogueEvaluation(m,pose.axis,s,frame,quadrature)(pose.center);
}
/** Batch form of the exact evaluator: fixed orientation, quadrature and field
 * geometry are shared by all centres in a volume. No sampling or threshold changes. */
export function prepareCatalogueEvaluation(m:ReturnType<typeof catalogueModel>,direction:Vec3,s:ReedScenario,frame:Frame,quadrature=PROFILE.reed.quadraturePerBlade){
 const n=Math.hypot(...direction),axis=direction.map(v=>v/n) as Vec3,k=m.lengthMm/14,half=PROFILE.reed.effectiveLengthMm*s.lengthFactor*k/2,sh=s.shift.map(v=>v*k);
 const fd=m.field;
 const proj=frame.map(r=>dot(r,axis)),ax=proj.map(Math.abs).indexOf(Math.max(...proj.map(Math.abs))) as 0|1|2;
 const block=fd.kind==='block'?prepareBlockField(fd.dims,ax,fd.brMt*s.momentFactor,(proj[ax]??1)<0?-1:1):null;
 const g=gaussLegendre(quadrature);
 const points=(from:number,to:number)=>g.x.map(v=>[from+((v+1)/2)*(to-from)+(sh[0]??0)+m.centre[0],(sh[1]??0)+m.centre[1],(sh[2]??0)+m.centre[2]] as Vec3);
 const left=points(-half,0),right=points(0,half);
 return (center:Vec3):PoseEvaluation=>{
  if(!(n>0)||!center.every(Number.isFinite))return {ok:false,reason:'invalid'};
  if(Math.hypot(...center.map((v,i)=>v-(m.centre[i]??0)))>PROFILE.domain.maxCenterMm)return {ok:false,reason:'domain'};
  const body=fd.kind==='cylinder'?{radiusMm:fd.radiusMm,lengthMm:fd.lengthMm,jT:fd.jT*s.momentFactor,center,axis}:null;
  const B=(q:Vec3):number=>{
   if(body)return cylinderExteriorFieldX(body,q);
   const d=q.map((v,i)=>v-(center[i]??0)) as Vec3,local=frame.map(r=>dot(r,d)) as Vec3;
   const r=block!(local);if(!r.ok)return NaN;return frame.reduce((sum,row,i)=>sum+(r.vector[i]??0)*(row[0]??0),0);
  };
  const blade=(qs:Vec3[])=>{let sum=0;for(let i=0;i<qs.length;i++)sum+=(g.w[i]!/2)*B(qs[i]!);return sum;};
  const m1=blade(left),m2=blade(right);
  if(!Number.isFinite(m1)||!Number.isFinite(m2))return {ok:false,reason:'collision'};
  return {ok:true,response:reedResponse(m1,m2,CATALOGUE_RESPONSE.model,CATALOGUE_RESPONSE.relativeSignEpsilon),m1,m2};
 };
}

/** Nominal grid evaluation, sharing the same full-body collision test and exact
 * response as cataloguePlacement without reconstructing invariant data per node. */
export function catalogueNominalSampler(c:WorkshopConfig,axis:Vec3,frame:Frame,obstacles:readonly Obb[]=[],model=catalogueModel(c)){
 const evaluate=prepareCatalogueEvaluation(model,axis,nominalScenario(),frame),bodies=[...catalogueBodyObbs(c),...obstacles];
 const half=model.magnetBody.map(n=>n/2) as Vec3,validAxis=Math.hypot(...axis)>0;
 const overlaps=bodies.map(o=>prepareObstacleOverlap({path:'magnet',c:[0,0,0],a:frame,h:half},o));
 return (center:Vec3)=>{
  if(!validAxis||!center.every(Number.isFinite))return {response:null,blocked:false};
  const blocked=overlaps.some(overlap=>overlap(center));
  const e=blocked?null:evaluate(center);
  return {response:e?.ok?e.response:null,blocked};
 };
}
/** The calibration domain is not a switch. Beyond it, only establish rest
 * when even an upper bound is below the illustrative threshold. Never invent
 * a field sample, activation or operating distance outside that domain. */
export type CataloguePlacementEvidence = PlacementEvidence & { nominalUpperBoundMt?: number };

function distantPlacement(
  model: ReturnType<typeof catalogueModel>,
  center: Vec3,
  thresholds: { low: number | null; high: number },
  nominalOnly: boolean,
): CataloguePlacementEvidence | null {
  const field = model.field;
  const cylinder = field.kind === "cylinder";
  const radius = cylinder
    ? Math.hypot(field.radiusMm, field.lengthMm / 2)
    : Math.hypot(...field.dims) / 2;
  const volume = cylinder
    ? Math.PI * field.radiusMm ** 2 * field.lengthMm
    : field.dims[0] * field.dims[1] * field.dims[2];
  const polarizationMt = cylinder ? field.jT * 1000 : field.brMt;
  const distance = Math.hypot(...center.map((v, i) => v - model.centre[i]!));
  if (!Number.isFinite(distance) || distance <= PROFILE.domain.maxCenterMm) return null;

  // For a uniformly magnetized volume the dipole kernel has norm 2/(4π r³).
  // On one blade every point is at least r from the source, on the other
  // at least r - half. C1% can only reduce the mean of these two bounds.
  const ceiling = (scenario: ReedScenario) => {
    const r = distance - radius - Math.hypot(...scenario.shift) * model.scale;
    const half = PROFILE.reed.effectiveLengthMm * scenario.lengthFactor * model.scale / 2;
    if (r <= half) return Infinity;
    return Math.abs(polarizationMt * scenario.momentFactor) * volume / (4 * Math.PI)
      * (1 / r ** 3 + 1 / (r - half) ** 3);
  };
  const nominalUpperBoundMt = ceiling(nominalScenario());
  if (!(nominalUpperBoundMt < (thresholds.low ?? thresholds.high))) return null;
  const low = thresholds.low;
  const allBelow = !nominalOnly && low !== null && catalogueScenarios().every(s => ceiling(s) < low);
  return {
    state: allBelow ? "unfavorable" : "variable", cause: "distance",
    nominal: null, nominalUpperBoundMt, scenarios: [], zone: 0, partial: low === null,
  };
}

export function cataloguePlacement(c:WorkshopConfig,pose:CataloguePose,obstacles:readonly Obb[]=[],model=catalogueModel(c),nominalOnly=false):CataloguePlacementEvidence{
 const m=model,th=classThresholds(m.className);
 const unavailable=(cause:PlacementEvidence['cause']):PlacementEvidence=>({state:'unavailable',cause,nominal:null,scenarios:[],zone:0,partial:false});
 if(!th)return unavailable('missing');
 const frame=pose.frame??magnetBodyFrame(c,c.magnetAngle);
 const axisLength = Math.hypot(...pose.axis);
 if(!Number.isFinite(axisLength)||axisLength===0||!pose.center.every(Number.isFinite)||
    !frame.every(row=>row.every(Number.isFinite)))return unavailable('domain');
 const realMagnet:Obb={path:'magnet',c:[...pose.center],a:frame,h:m.magnetBody.map(n=>n/2) as Vec3};
 if(catalogueBodyObbs(c).some(o=>obstacleOverlap(realMagnet,o))||obstacles.some(o=>obstacleOverlap(realMagnet,o)))return unavailable('overlap');
 // Actual pose for both mechanical exclusion and response. No morphology map.
 const nominal=catalogueEvaluate(m,pose,nominalScenario(),frame);
 if(!nominal.ok) {
  // Imported motion and clip readiness are checked before posing the loaded
  // meshes. The worker receives the same posed obstacles as the live view.
  if(nominal.reason==='domain' && c.machine && obstacles.length) {
   return distantPlacement(m,pose.center,th,nominalOnly) ?? unavailable('domain');
  }
  return unavailable(nominal.reason==='domain'?'domain':'collision');
 }
 const scenarios=nominalOnly?[]:catalogueScenarios().map(s=>({id:s.id,result:catalogueEvaluate(m,pose,s,frame)}));
 const responses=scenarios.flatMap(s=>s.result.ok?[s.result.response]:[]);
 const partial=th.low===null;
 const zone=nominal.response>=th.high?2:th.low!==null&&nominal.response>=th.low?1:0;
 // Class A: only the prudent 10 AT bound exists; below it nothing is claimed (never zero-filled).
 let state:PlacementEvidence['state']=nominalOnly||responses.length!==scenarios.length?'variable':responses.every(r=>r>=th.high)?'favorable':th.low!==null&&responses.every(r=>r<th.low!)?'unfavorable':'variable';
 if((c.ferromagnetic||c.temperature!=='ambient'||m.unknownMoment||m.className!==c.sensitivity)&&state==='favorable')state='variable';
 return {state,cause:nominal.response===0?'orientation':'distance',nominal,scenarios,zone,partial};
}
/** Rendering grid: every node's nominal response (null = not computable) and mechanical mask.
 * Display data only — the verdict never reads it. Indexed [(k*ny+j)*nx+i]. */
export type VolumeField={xs:number[];ys:number[];zs:number[];values:(number|null)[];blocked:boolean[]};
export type CatalogueVolume=SampledVolume&{field:VolumeField};
/** Larger press-fit pairs need room beyond both frontal faces. The kernel's
 * physical domain and thresholds remain unchanged; only sampling bounds grow. */
export function catalogueExtent(c:WorkshopConfig):number {
 const body=sensorById(c.sensorId);
 return body.shape==='pressfit'?48:body.insertionMount?40:24;
}
/** Expand the display grid until the nominal outer surface no longer reaches a face.
 * Test the SAME nodes/response/threshold as the volume, before mechanical masking so
 * an obstacle cannot hide a lobe continuing behind it. Grow only the necessary axes.
 * An explicit extent is an audit crop and is deliberately kept fixed. This changes
 * neither the point evaluator nor sensitivity; the old 24 mm crop was not an OFF zone.
 */
export function catalogueSamplingAxes(c:WorkshopConfig,axis:Vec3,planeZ:number,frame?:Frame,extent?:number,model=catalogueModel(c),planeOnly=false):[number[],number[],number[]]{
 const extents=[extent??catalogueExtent(c),extent??catalogueExtent(c),extent??catalogueExtent(c)];
 const axes=():[number[],number[],number[]]=>{
  const ns=extents.map((r,i)=>axisNodes(-r,r,i===0)) as [number[],number[],number[]];
  if(planeOnly){ns[2]=[planeZ];return ns;}
  if(!ns[2].includes(planeZ)&&Math.abs(planeZ)<=extents[2]!){ns[2].push(planeZ);ns[2].sort((a,b)=>a-b);}
  return ns;
 };
 if(extent!==undefined)return axes();
 const th=classThresholds(model.className)!,threshold=th.low??th.high;
 const bodyFrame=frame??magnetBodyFrame(c,c.magnetAngle),scenario=nominalScenario();
 const evaluate=prepareCatalogueEvaluation(model,axis,scenario,bodyFrame);
 const limit=Math.ceil(PROFILE.domain.maxCenterMm+Math.max(...model.centre.map(Math.abs)));
 const memo=new Map<string,boolean>();
 const active=(center:Vec3)=>{
  const key=center.join(',');const known=memo.get(key);if(known!==undefined)return known;
  const e=evaluate(center);
  const hit=e.ok&&e.response>=threshold;memo.set(key,hit);return hit;
 };
 for(;;){
  const ns=axes(),grow=extents.map((r,a)=>{
   if(r>=limit||(planeOnly&&a===2))return false;
   const b=(a+1)%3,d=(a+2)%3;
   for(const side of [-r,r])for(const u of ns[b]!)for(const v of ns[d]!){
    const p:Vec3=[0,0,0];p[a]=side;p[b]=u;p[d]=v;if(active(p))return true;
   }
   return false;
  });
  if(!grow.some(Boolean))return ns;
  grow.forEach((yes,i)=>{if(yes)extents[i]=Math.min(limit,extents[i]!+8);});
 }
}
const nodeBounds=(ns:number[],i:number):[number,number]=>[i===0?ns[0]!:((ns[i-1]??0)+(ns[i]??0))/2,i===ns.length-1?ns.at(-1)!:((ns[i]??0)+(ns[i+1]??0))/2];
export function catalogueVolume(c:WorkshopConfig,axis:Vec3,planeZ:number,obstacles:readonly Obb[]=[],extent?:number,frame?:Frame):CatalogueVolume{
 const start=performance.now(),model=catalogueModel(c);
 const [xs,ys,zs]=catalogueSamplingAxes(c,axis,planeZ,frame,extent,model);
 const displayedExtent=Math.max(xs.at(-1)!,ys.at(-1)!,zs.at(-1)!);
 const cells:SampledVolume['cells']=[],cut:SampledVolume['cut']=[];
 const field:VolumeField={xs,ys,zs,values:[],blocked:[]};
 const th=classThresholds(model.className)!;
 // Nominal uniform magnets + centred reed/body are invariant under central inversion.
 // In a planar body frame with a planar pole axis, reflection in y=0 is invariant too.
 // Reuse exact samples only under those symmetries (never with imported obstacles or a shifted grid).
 const symmetric=obstacles.length===0&&planeZ===0&&model.centre.every(n=>n===0);
 const bodyFrame=frame??magnetBodyFrame(c,c.magnetAngle);
 const sample=catalogueNominalSampler(c,axis,bodyFrame,obstacles,model);
 const planar=obstacles.length===0&&planeZ===0&&model.centre[1]===0&&Math.abs(axis[1])<1e-12&&bodyFrame.every(a=>Math.abs(a[1])<1e-12||Math.abs(Math.abs(a[1])-1)<1e-12);
 // Same evaluator as point/cut/timeline, including body collision; no angle quantization.
 for(let k=0;k<zs.length;k++)for(let j=0;j<ys.length;j++)for(let i=0;i<xs.length;i++){
  const x=xs[i]??0,y=ys[j]??0,z=zs[k]??0,index=(k*ys.length+j)*xs.length+i;
  const inverse=((zs.length-1-k)*ys.length+(ys.length-1-j))*xs.length+(xs.length-1-i);
  const reflected=(k*ys.length+(ys.length-1-j))*xs.length+i;
  const both=((zs.length-1-k)*ys.length+j)*xs.length+(xs.length-1-i);
  const reuse=symmetric?Math.min(index,inverse,...(planar?[reflected,both]:[])):planar?Math.min(index,reflected):index;
  const e=reuse<index?null:sample([x,y,z]);
  const response=reuse<index?field.values[reuse]??null:e!.response;
  const blocked=reuse<index?field.blocked[reuse]??false:e!.blocked;
  const zone:0|1|2=response===null?0:response>=th.high?2:th.low!==null&&response>=th.low?1:0;
  field.values.push(response);field.blocked.push(blocked);
  if(zone||z===planeZ){
   const [x0,x1]=nodeBounds(xs,i),[y0,y1]=nodeBounds(ys,j),[z0,z1]=nodeBounds(zs,k);
   const cell={i,j,k,x,y,z,x0,x1,y0,y1,z0,z1,zone,response,blocked};
   if(zone)cells.push(cell);if(z===planeZ)cut.push(cell);
  }
 }
 const truncated=cells.some(p=>p.i===0||p.i===xs.length-1||p.j===0||p.j===ys.length-1||p.k===0||p.k===zs.length-1||Math.hypot(p.x-model.centre[0],p.y-model.centre[1],p.z-model.centre[2])>=PROFILE.domain.maxCenterMm-Math.sqrt(3));
 return {key:JSON.stringify([CATALOGUE_MODEL_VERSION,c,axis,frame??null,planeZ,obstacleCacheData(obstacles)]),cells,cut,field,axis,planeZ,extent:displayedExtent,computeMs:performance.now()-start,nodeCount:xs.length*ys.length*zs.length,truncated};
}
/** Plane-only cut: the SAME evaluator as the volume, but only the chosen plane is computed —
 * never the whole 3D grid. Used while reading so a paused instant costs one plane, not one volume. */
export function catalogueCut(c:WorkshopConfig,axis:Vec3,planeZ:number,obstacles:readonly Obb[]=[],extent?:number,frame?:Frame):CatalogueVolume{
 const start=performance.now(),model=catalogueModel(c);
 // A standalone cut only needs its four edges: do not precompute six 3D faces.
 const [xs,ys,zs]=catalogueSamplingAxes(c,axis,planeZ,frame,extent,model,true);
 const displayedExtent=Math.max(xs.at(-1)!,ys.at(-1)!,zs.at(-1)!);
 const cut:SampledVolume['cut']=[];
 const sample=catalogueNominalSampler(c,axis,frame??magnetBodyFrame(c,c.magnetAngle),obstacles,model),th=classThresholds(model.className)!;
 for(let j=0;j<ys.length;j++)for(let i=0;i<xs.length;i++){
  const x=xs[i]??0,y=ys[j]??0,e=sample([x,y,planeZ]);
  const [x0,x1]=nodeBounds(xs,i),[y0,y1]=nodeBounds(ys,j);
  cut.push({i,j,k:0,x,y,z:planeZ,x0,x1,y0,y1,z0:planeZ,z1:planeZ,zone:e.response===null?0:e.response>=th.high?2:th.low!==null&&e.response>=th.low?1:0,response:e.response,blocked:e.blocked});
 }
 return {key:'',cells:[],cut,field:{xs,ys,zs:[planeZ],values:[],blocked:[]},axis,planeZ,extent:displayedExtent,computeMs:performance.now()-start,nodeCount:xs.length*ys.length,truncated:cut.some(p=>p.zone>0&&(p.i===0||p.i===xs.length-1||p.j===0||p.j===ys.length-1))};
}
export function catalogueTimeline(c:WorkshopConfig,table?:readonly TableSample[],steps=128){
 const samples=table??Array.from({length:steps*2+1},(_,i)=>{const t=i/(steps*2);return {t,pose:catalogueFrame(c,t).pose,obstacles:[]};});
 const points=samples.map(s=>{const e=s.obstacles===null?{state:'unavailable' as const,nominal:null,zone:0 as const}:cataloguePlacement(c,s.pose,s.obstacles);return {t:s.t,state:e.state,response:e.nominal?.ok?e.nominal.response:null,zone:e.zone};});
 const events=points.flatMap((p,i)=>{const before=points[i-1];return before&&before.state!==p.state?[{from:before.t,to:p.t,resolved:false,before:before.state,after:p.state}]:[];});
 return {points,events,electrical:'uncharacterized' as const,baseResolution:1/(steps*2),resolutionCertified:false as const};
}
export function catalogueCoverage(){return SENSOR_CATALOG.map(s=>({sensorId:s.id,body:s.body,profile:CATALOGUE_PROFILES[s.id]}));}
/** AT classes selectable for the couple: published registry classes plus the 66-reed guide rows
 * (class letter right after "66"). Contact form (1A/1B/1C) is never an AT class. */
export function catalogueClasses(sensorId:string,magnetModel:string,published:readonly string[]):string[]{
 // MK15-B-X etc. encode a sensitivity too; MK24-A-J is a contact variant,
 // so never infer a class from an arbitrary standalone letter in every family.
 const guide=[...guideSensitivityClasses(sensorId,magnetModel),...(sensorById(sensorId).productFamily==='MK06'?['B','C','D','E']:[])];
 return [...new Set([...published,...guide])].sort();
}

/** Notes shown next to the verdict (never remedies). */
export function catalogueVerdictNotes(c:WorkshopConfig,m:ReturnType<typeof catalogueModel>):string[]{
 return [...(m.familyAnalogy?['Zones estimées avec l’aimant de la même famille ; variante N42 non caractérisée.']:[]),...(m.className==='A'?[CATALOGUE_LABELS.partialA]:[]),...(c.sensorId==="MK06-8" && c.sensitivity==="H" ? ["MK06-8-H · illustration sur la plage de 15 à 20 AT."] : m.className!==c.sensitivity?[CATALOGUE_LABELS.fallbackC]:[]),...(c.geometry==='F1'&&['MK37','MK38'].includes(c.sensorId)?[CATALOGUE_LABELS.f1]:[]),...(c.sensorId==='MK02'?[CATALOGUE_LABELS.ferrous]:[])];
}
/** Plain-language family sentence for Sources et limites. */
export function catalogueFamilySentence(m:ReturnType<typeof catalogueModel>):string{return m.family==='66'?CATALOGUE_LABELS.reed66:m.family==='66-assumed'?CATALOGUE_LABELS.reed66assumed:CATALOGUE_LABELS.analogyReed;}
/** Current mechanical exclusion for a prepared orientation field: the SAME magnet-body OBB test as
 * cataloguePlacement, at each node, against the obstacles of the current instant. Rendering only;
 * the verdict keeps calling cataloguePlacement with exact obstacles. */
export function obstacleBlocked(c:WorkshopConfig,field:VolumeField,frame:[Vec3,Vec3,Vec3]|undefined,obstacles:readonly Obb[],model=catalogueModel(c)):boolean[]{
 if(!obstacles.length)return field.blocked;
 const a=frame??magnetBodyFrame(c,c.magnetAngle),h=model.magnetBody.map(n=>n/2) as Vec3,{xs,ys,zs}=field,out=field.blocked.slice();
 for(let k=0;k<zs.length;k++)for(let j=0;j<ys.length;j++)for(let i=0;i<xs.length;i++){
  const idx=(k*ys.length+j)*xs.length+i;if(out[idx])continue;
  const m:Obb={path:'magnet',c:[xs[i]??0,ys[j]??0,zs[k]??0],a,h};
  if(obstacles.some(o=>obstacleOverlap(m,o)))out[idx]=true;
 }
 return out;
}
/** Central-boundary probe of the pivot at instant t: on rays y=0, z∈PROBE_Z, first x≥0 (step
 * 0.25 mm) where the nominal response reaches the shell (zone≥1) AND, separately, the core
 * (zone===2). Output = [shell z0, core z0, shell z1, core z1, …]; null = none within the domain.
 * Three rays are a sentinel, not a proof for the whole volume. */
export const PIVOT_PROBE_Z=[8,12,16] as const;
export const PIVOT_TOL_MM=0.5;
export function pivotBoundary(c:WorkshopConfig,t:number,model=catalogueModel(c),extent=24):(number|null)[]{
 return orientationBoundary(c,catalogueFrame(c,t).pose,model,extent);
}
/** Numeric pose adapter also works for loaded clips. Tracks stay in the browser tab. */
export function orientationBoundary(c:WorkshopConfig,pose:CataloguePose,model=catalogueModel(c),extent=24):(number|null)[]{
 const sample=catalogueNominalSampler(c,pose.axis,pose.frame??magnetBodyFrame(c,c.magnetAngle),[],model),th=classThresholds(model.className)!;
 return PIVOT_PROBE_Z.flatMap(z=>{let shell:number|null=null,core:number|null=null;
  for(let x=0;x<=extent+1e-9&&core===null;x+=0.25){const e=sample([x,0,z]);
   if(e.response!==null){if(shell===null&&e.response>=(th.low??th.high))shell=x;if(e.response>=th.high)core=x;}}
  return [shell,core];});
}
export type PivotPlan={samples:number[];intervals:{t0:number;t1:number;certified:boolean}[];truncated?:boolean};
export const PIVOT_SEED=16;
/** Adaptive orientation plan. [0,1] is first SEEDED into PIVOT_SEED sub-intervals (out-and-back:
 * t=0 and t=1 are the same orientation, so endpoints alone never certify the cycle). Each
 * interval compares start/middle/end; it is certified only when all three pairs differ by
 * ≤ tol on every probe (null≠number fails), otherwise bisected down to minDt, then kept
 * uncertified — its zones are never shown as current. No volume is interpolated. */
export function adaptivePivotPlan(probe:(t:number)=>(number|null)[],minDt=1/128,tol=PIVOT_TOL_MM,orientationFits:(a:number,m:number,b:number)=>boolean=()=>true):PivotPlan{
 const memo=new Map<number,(number|null)[]>(),at=(t:number)=>{let v=memo.get(t);if(!v){v=probe(t);memo.set(t,v);}return v;};
 const ok=(a:(number|null)[],b:(number|null)[])=>a.length===b.length&&a.every((x,i)=>{const y=b[i]??null;return x===null||y===null?x===y:Math.abs(x-y)<=tol;});
 const intervals:PivotPlan['intervals']=[];
 const split=(t0:number,t1:number)=>{const m=(t0+t1)/2,a=at(t0),b=at(m),c=at(t1);
  if(ok(a,b)&&ok(b,c)&&ok(a,c)&&orientationFits(t0,m,t1)){intervals.push({t0,t1,certified:true});return;}
  if(t1-t0<=minDt){intervals.push({t0,t1,certified:false});return;}split(t0,m);split(m,t1);};
 for(let s=0;s<PIVOT_SEED;s++)split(s/PIVOT_SEED,(s+1)/PIVOT_SEED);
 return {samples:[...new Set(intervals.flatMap(i=>[i.t0,i.t1]))].sort((a,b)=>a-b),intervals};
}
/** Sample displayed at progress u: nearest end of its interval, only when that interval is certified. */
export function pivotSampleAt(plan:PivotPlan,u:number):number|null{
 const iv=plan.intervals.find(i=>u>=i.t0&&u<=i.t1);
 if(!iv||!iv.certified)return null;
 return u-iv.t0<=iv.t1-u?iv.t0:iv.t1;
}
/** Orientation used for zones: a prepared sample ONLY while playing; paused/scrubbed => null,
 * i.e. the caller uses the exact catalogueFrame(config, progress). */
export function activePivotT(playing:boolean,plan:PivotPlan|null,u:number):number|null{
 return playing&&plan?pivotSampleAt(plan,u):null;
}

/** Display only: select one computed orientation, never blend two volumes. The sentinel
 * result remains available separately; an unresolved transition is labelled, not certified. */
export function nearestPreparedT(plan:PivotPlan,u:number):number|null{
 let nearest:number|null=null,delta=Infinity;
 for(const t of plan.samples){const d=Math.abs(u-t);if(d<delta){delta=d;nearest=t;}}
 return nearest;
}
