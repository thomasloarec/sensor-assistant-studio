import {
  STEP_LIMIT, STEP_PARAMS, STEP_OPTIMIZED_PARAMS, STEP_OPTIMIZE_BYTES, stepToGlb, validateStep,
  type StepResult,
} from './machine-step';

type StepReader = { ReadStepFile(data: Uint8Array, params: object): StepResult };

/** Worker-only conversion. Previously accepted inputs keep their original bytes
 * and stable identities. Inputs above the former 30 MiB source cap start with
 * a bounded 0.1 mm tessellation. If a smaller input exceeds the mesh budget,
 * retry once at that same tolerance; never drop
 * solids or silently keep increasing the approximation error. */
export function convertStepLocally(
  data: ArrayBuffer,
  reader: StepReader,
  onPhase: (phase: 'convert' | 'optimize' | 'assemble') => void = () => {},
): ArrayBuffer {
  validateStep(data);
  const optimized = data.byteLength >= STEP_OPTIMIZE_BYTES;
  const attempt = (light: boolean) => {
    onPhase(light ? 'optimize' : 'convert');
    const result = reader.ReadStepFile(new Uint8Array(data), light ? STEP_OPTIMIZED_PARAMS : STEP_PARAMS);
    onPhase("assemble");
    return stepToGlb(result);
  };
  try { return attempt(optimized); }
  catch (error) {
    if (optimized || !(error instanceof Error) || error.message !== STEP_LIMIT) throw error;
    return attempt(true);
  }
}
