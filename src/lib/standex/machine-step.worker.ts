import init from "occt-import-js";
import wasmUrl from "occt-import-js/dist/occt-import-js.wasm?url";
import { STEP_ERROR, STEP_LIMIT } from "./machine-step";
import { convertStepLocally } from "./machine-step-convert";

self.onmessage = async ({ data }: MessageEvent<ArrayBuffer>) => {
  try {
    // Suppress native diagnostics: they can contain customer STEP entities.
    const occt = await init({ locateFile: () => wasmUrl, print: () => {}, printErr: () => {} });
    const bytes = convertStepLocally(data, occt, phase => self.postMessage({ phase }));
    self.postMessage({ bytes }, { transfer: [bytes] });
  } catch (e) {
    self.postMessage({
      error: e instanceof Error && e.message === STEP_LIMIT ? STEP_LIMIT : STEP_ERROR,
    });
  }
};
