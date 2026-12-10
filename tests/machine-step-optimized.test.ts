import { expect, test } from 'bun:test';
import { convertStepLocally } from '../src/lib/standex/machine-step-convert';
import { MODEL_BYTES_LIMIT, STEP_BYTES_LIMIT, STEP_OPTIMIZE_BYTES, STEP_PARAMS, STEP_OPTIMIZED_PARAMS, STEP_LIMIT, validateStep, validateStepEnvelope, type StepResult } from '../src/lib/standex/machine-step';
const input=(size=1000)=>{
  const a=new Uint8Array(size);a.fill(32);
  a.set(new TextEncoder().encode('ISO-10303-21;\nHEADER;\nENDSEC;\nDATA;\n'));
  const end=new TextEncoder().encode('ENDSEC;\nEND-ISO-10303-21;');a.set(end,size-end.length);return a.buffer;
};
const triangle=():StepResult=>({success:true,root:{name:'assembly',meshes:[0],children:[]},meshes:[{name:'part',attributes:{position:{array:[0,0,0,1,0,0,0,1,0]}},index:{array:[0,1,2]}}]});

test('STEP source budget exceeds the unchanged rendered GLB budget',()=>{
  expect(()=>validateStepEnvelope(input(MODEL_BYTES_LIMIT+1))).not.toThrow();
  expect(()=>validateStepEnvelope(input(STEP_BYTES_LIMIT))).not.toThrow();
  expect(()=>validateStepEnvelope(new ArrayBuffer(STEP_BYTES_LIMIT+1))).toThrow('100 Mo');
  expect(MODEL_BYTES_LIMIT).toBe(30*1024*1024);
});
test('newly accepted large STEP starts optimized; all previously accepted sizes keep their exact bytes and settings',()=>{
  for(const size of [1000,MODEL_BYTES_LIMIT,STEP_OPTIMIZE_BYTES]){
    const params:object[]=[],phases:string[]=[];
    const glb=convertStepLocally(input(size),{ReadStepFile(_data,p){params.push(p);return triangle();}},p=>phases.push(p));
    expect(params).toEqual([size<STEP_OPTIMIZE_BYTES?STEP_PARAMS:STEP_OPTIMIZED_PARAMS]);
    expect(phases).toEqual([size<STEP_OPTIMIZE_BYTES?'convert':'optimize','assemble']);
    expect(new DataView(glb).getUint32(0,true)).toBe(0x46546c67);
  }
});
test('a dense small STEP gets one bounded retry; malformed files are never retried',()=>{
  const tooLarge=triangle();tooLarge.meshes[0]!.attributes.position.array=new Array(4500003);
  let calls=0;
  expect(()=>convertStepLocally(input(),{ReadStepFile(){return ++calls===1?tooLarge:triangle();}})).not.toThrow();
  expect(calls).toBe(2);calls=0;
  expect(()=>convertStepLocally(input(),{ReadStepFile(){calls++;return tooLarge;}})).toThrow(STEP_LIMIT);
  expect(calls).toBe(2);calls=0;
  expect(()=>convertStepLocally(input(),{ReadStepFile(){calls++;return {...triangle(),success:false};}})).toThrow('STEP illisible');
  expect(calls).toBe(1);
});
test('full worker validation still rejects external references that pass cheap envelope checks',()=>{
  const a=new Uint8Array(input());a.set(new TextEncoder().encode("#1=DOCUMENT_FILE('missing.step');"),100);
  expect(()=>validateStepEnvelope(a.buffer)).not.toThrow();expect(()=>validateStep(a.buffer)).toThrow('STEP complet');
  let read=false;expect(()=>convertStepLocally(a.buffer,{ReadStepFile(){read=true;return triangle();}})).toThrow('STEP complet');expect(read).toBe(false);
});
