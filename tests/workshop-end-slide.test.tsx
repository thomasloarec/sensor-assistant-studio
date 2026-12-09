import { GlobalRegistrator } from '@happy-dom/global-registrator';
import { expect, test } from 'bun:test';
import React, { useState } from 'react';
import { render, fireEvent, act } from '@testing-library/react';
import { DEFAULT_WORKSHOP, parseWorkshopConfig, poseAt, approachOffset, type WorkshopConfig } from '../src/lib/standex/magnetic-workshop';
import { discoveryPatch } from '../src/lib/standex/discovery-preset';
import { slideClearance } from '../src/lib/standex/discovery-slide';
import { catalogueFrame, cataloguePlacement } from '../src/lib/standex/catalogue-pedagogical';
import { COFFEE_ASSEMBLY } from '../src/lib/standex/machine-assembly';
import { ClientPedagogicalControls } from '../src/components/standex/workshop/client-pedagogical-controls';
import { setLocale } from '../src/lib/i18n/core';
if (typeof document === 'undefined') GlobalRegistrator.register({ url: 'http://localhost/' });
const initial: WorkshopConfig = {...DEFAULT_WORKSHOP, sensorId:'MK18', magnetModel:'ALNICO500-4X19', geometry:'D3'};
const sweep = () => ({...initial,...discoveryPatch(initial,{motion:'slide'})});

test('end sweep keeps axial gap and orientation fixed over a complete out-and-back cycle',()=>{
  const c=sweep();
  expect(c.slideVersion).toBe(2);
  expect(c.offset-approachOffset(c)).toBeCloseTo(2);
  const poses=[0,.25,.5,.75,1].map(t=>poseAt(c,t));
  expect(poses.map(p=>p.position[2])).toEqual([-c.travel,0,c.travel,0,-c.travel]);
  for(let i=0;i<=100;i++){
    const p=poseAt(c,i/100),f=catalogueFrame(c,i/100);
    expect(p.position[0]).toBe(c.offset);expect(p.position[1]).toBe(0);expect(p.angle).toBe(c.magnetAngle);
    expect(p.distance).toBeCloseTo(2);
    expect(f.world.center).toEqual(p.position);
    expect(cataloguePlacement(c,f.pose).cause).not.toBe('overlap');
  }
});

test('selecting the end sweep previews alignment; playback restarts the full path with the chosen gap', async()=>{
  setLocale('fr');
  const {default:Workshop}=await import('../src/components/standex/workshop/workshop');
  const view=render(<Workshop embedded clientPedagogical initialConfig={initial} storageMode="memory" onClose={()=>{}} onSave={async()=>{}}/>);
  try{
    await act(async()=>fireEvent.click(view.getByRole('button',{name:'Passage latéral',exact:true})));
    const cycle=()=>view.getByRole('slider',{name:'Position dans le cycle'}) as HTMLInputElement;
    expect(cycle().value).toBe('25');
    const gap=view.getByRole('slider',{name:'Écart fixe entre les extrémités'}) as HTMLInputElement;
    await act(async()=>fireEvent.input(gap,{target:{value:'8'}}));
    expect(cycle().value).toBe('25');
    await act(async()=>fireEvent.click(view.getByRole('button',{name:'Lancer le mouvement',exact:true})));
    expect(Number(cycle().value)).toBeLessThan(10);
    expect(gap.value).toBe('8');
  }finally{view.unmount();}
});

test('rotated and tilted magnet uses its projected end envelope, with the same shared scene/evaluator pose',()=>{
  const base={...initial,magnetAngle:90,magnetTilt:25,mountAngle:90,mountX:3,mountZ:4};
  const c={...base,...discoveryPatch(base,{motion:'slide'})};
  expect(c.offset-slideClearance(c)).toBeCloseTo(2);
  const f=catalogueFrame(c,.25);
  expect(f.world.center[0]).toBeCloseTo(3);expect(f.world.center[2]).toBeCloseTo(4+c.offset);
});

test('old saved D3 sweeps round-trip unchanged until an explicit motion/disposition choice',()=>{
  const old=JSON.parse(JSON.stringify({...initial,motion:'slide',offset:15,travel:25}));delete old.slideVersion;
  const parsed=parseWorkshopConfig(old)!;
  expect(parsed.slideVersion).toBe(1);
  expect(poseAt(parsed,.25).position).toEqual([0,0,15]);
  expect(parseWorkshopConfig(JSON.parse(JSON.stringify(parsed)))).toEqual(parsed);
  const changed={...parsed,...discoveryPatch(parsed,{motion:'slide'})};
  expect(changed.slideVersion).toBe(2);expect(poseAt(changed,.25).position).toEqual([changed.offset,0,0]);
  const rotated={...parsed,...discoveryPatch(parsed,{magnetAngle:90})};expect(rotated.slideVersion).toBe(1);
  expect(parseWorkshopConfig({...parsed,slideVersion:3})).toBeNull();
});

test('D1 sweeps and imported kinematics are independent of the new end sweep',()=>{
  const d1={...sweep(),geometry:'D1' as const};
  expect(poseAt(d1,.25).position).toEqual([0,0,d1.offset]);
  const imported={...sweep(),machine:structuredClone(COFFEE_ASSEMBLY)};
  for(const t of [0,.25,.5,1])expect(poseAt(imported,t)).toEqual(poseAt({...imported,slideVersion:1},t));
  expect(discoveryPatch(imported,{motion:'slide'})).toEqual({motion:'slide'});
});

test('end sweep uses existing movement buttons and one axial gap slider; reopening does not switch the old path',()=>{
  setLocale('fr');let last={...sweep(),slideVersion:1 as const} as WorkshopConfig;
  function Harness(){const [config,setConfig]=useState(last);return <ClientPedagogicalControls config={config} update={patch=>{last={...config,...patch};setConfig(last);}} onCatalog={()=>{}} onCable={()=>{}}/>;}
  const view=render(<Harness/>);
  try{
    expect(last.slideVersion).toBe(1);expect(view.getByText(/Trajectoire enregistrée conservée/)).toBeTruthy();
    fireEvent.click(view.getByRole('button',{name:'Passage latéral',exact:true}));
    expect(last.slideVersion).toBe(2);
    const slider=view.getByRole('slider',{name:'Écart fixe entre les extrémités'});
    fireEvent.input(slider,{target:{value:'8'}});
    expect(poseAt(last,.25).position[0]-approachOffset(last)).toBeCloseTo(8);
    expect(view.queryByRole('slider',{name:'Décalage de l’aimant'})).toBeNull();
    expect(view.getByText(/Balayage devant l’extrémité/)).toBeTruthy();
  }finally{view.unmount();}
});
