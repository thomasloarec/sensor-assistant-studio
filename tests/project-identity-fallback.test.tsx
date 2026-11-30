import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof document === "undefined") GlobalRegistrator.register({ url: "https://sensor-pal-tester.lovable.app/" });
import { afterEach, expect, test } from "bun:test";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { useState } from "react";
import { useProjectIdentity } from "../src/components/leadmagnet/use-project-identity";
import { createDossier } from "../src/lib/leadmagnet/dossier";
const realFetch = globalThis.fetch, oldUrl = window.location.href, oldEnv = process.env.VITE_SUPABASE_URL;
afterEach(() => {
  cleanup(); globalThis.fetch = realFetch; window.location.href = oldUrl;
  if(oldEnv === undefined) delete process.env.VITE_SUPABASE_URL; else process.env.VITE_SUPABASE_URL = oldEnv;
});
for (const succeeds of [true, false]) test(`identity hook: ${succeeds ? "suggestions" : "provider error"} preserves subsequent manual entry`, async () => {
  window.location.href = "https://sensor-pal-tester.lovable.app/";
  process.env.VITE_SUPABASE_URL = "https://identity-test.example.invalid";
  let calls = 0;
  globalThis.fetch = (async url => {
    expect(String(url)).toBe("https://identity-test.example.invalid/functions/v1/project-identity");
    calls++;
    return new Response(JSON.stringify(succeeds ? { title: "Fermeture du capot de machine", industry: "Industrial Applications" } : {code:"UNAVAILABLE"}), {status: succeeds ? 200 : 503});
  }) as typeof fetch;
  const {result} = renderHook(() => {
    const [dossier, setDossier] = useState(() => {
      const d = createDossier(undefined, "fr");
      d.requirements[0]!.value = "Fermeture du capot d’une machine d’emballage";
      return d;
    });
    const status = useProjectIdentity(dossier, setDossier, true);
    return {dossier, setDossier, status};
  });
  await waitFor(() => expect(result.current.status).toBe(succeeds ? "ready" : "unavailable"), {timeout:3000});
  expect(calls).toBe(1);
  if(succeeds) {
    expect(result.current.dossier.title).toBe("Fermeture du capot de machine");
    expect(result.current.dossier.business.industry).toBe("Industrial Applications");
    expect(result.current.dossier.business.industryConfirmed).toBe(false);
  }
  act(() => result.current.setDossier(d => ({...d, title:"Capot — titre manuel", titleSource:"user", business:{...d.business, industry:"Industrial Applications", industrySource:"user", industryConfirmed:true}})));
  expect(result.current.dossier.title).toBe("Capot — titre manuel");
  expect(result.current.dossier.business.industryConfirmed).toBe(true);
  expect(calls).toBe(1);
});
