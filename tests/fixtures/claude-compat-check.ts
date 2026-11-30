import { afterEach, expect, mock, test } from "bun:test";
import { readFileSync } from "node:fs";
import { claudeProjectIdentity, identityHandler } from "../../src/lib/leadmagnet/project-identity.server";
import { identityInput } from "../../src/lib/leadmagnet/project-identity";
import { createDossier } from "../../src/lib/leadmagnet/dossier";
import { anthropicProvider } from "../../src/lib/leadmagnet/english-report.server";

// Only the framework transport is mocked. The real tester authorization and
// actual provider request/response code execute against synthetic HTTP replies.
mock.module("@tanstack/react-start", () => ({ createServerFn: () => ({
  inputValidator: () => ({ handler: (fn: any) => fn }),
}) }));
const { generateExperimentalResponse } = await import("../../src/lib/standex/experimental.functions");
const realFetch = globalThis.fetch;
const oldKey = process.env.ANTHROPIC_API_KEY, oldModel = process.env.ANTHROPIC_MODEL;
afterEach(() => {
  globalThis.fetch = realFetch;
  if(oldKey === undefined) delete process.env.ANTHROPIC_API_KEY; else process.env.ANTHROPIC_API_KEY = oldKey;
  if(oldModel === undefined) delete process.env.ANTHROPIC_MODEL; else process.env.ANTHROPIC_MODEL = oldModel;
});
const dossier = createDossier();
dossier.requirements[0]!.value = "Fermeture du capot d’une machine d’emballage";
const input = identityInput(dossier);
const identity = { title: "Fermeture du capot de machine", industry: "Industrial Applications", certainty: "clear", evidence: { key: "detection_goal", quote: "machine d’emballage" } };
const experimental = { customer_response: "Ce cas nécessite une étude Standex.", validation_response_fr: "Ce cas nécessite une étude Standex.", output_type: "S2_BE_DOSSIER", confidence: "low", routing_reason: "Entrefer réel 500 mm", guardrails_triggered: [], missing_questions: [], be_dossier: {} };
const segments = [{ id: "title", text: "Fermeture du capot" }];
const data = { accessToken: "synthetic-test-token", locale: "fr", scenarioId: "S018", userPrompt: "Cas fictif : entrefer réel de 500 mm.", expectedOutputType: "S2_BE_DOSSIER", expectedGuardrails: [], contractItems: [], forbiddenItems: [] };
const response = (name: string, value: unknown) => ({ stop_reason: "tool_use", content: [{ type: "tool_use", name, input: value }] });

for (const path of ["identity", "english", "experimental"] as const) {
  for (const kind of ["success", "provider-error", "empty", "invalid-json", "invalid-tool"] as const) {
    test(`${path}: ${kind} (simulated provider)`, async () => {
      process.env.ANTHROPIC_API_KEY = "synthetic-not-a-secret";
      delete process.env.ANTHROPIC_MODEL;
      const calls: any[] = [];
      globalThis.fetch = (async (url, init) => {
        if (String(url).endsWith("/auth/v1/user")) return Response.json({ id: "test", email: "tloarec@standexelectronics.com", email_confirmed_at: "2026-01-01" });
        expect(String(url)).toBe("https://api.anthropic.com/v1/messages");
        calls.push(JSON.parse(String(init?.body)));
        if(kind === "provider-error") return new Response("synthetic provider failure", {status:404});
        if(kind === "empty") return Response.json({ stop_reason: "end_turn", content: [] });
        if(kind === "invalid-json") return new Response("not JSON");
        const name = path === "identity" ? "project_identity" : path === "english" ? "traduction_anglaise" : "reponse_capteur";
        const value = kind === "invalid-tool" ? {} : path === "identity" ? identity : path === "english" ? {segments:[{id:"title", en:"Cover closure"}]} : experimental;
        return Response.json(response(name, value));
      }) as typeof fetch;
      if(path === "identity") {
        const handler = identityHandler({ origins:["https://example.test"], configured:()=>true, allow:async()=>true, generate: value=>claudeProjectIdentity(value,"synthetic-not-a-secret","claude-sonnet-5") });
        const out = await handler(new Request("https://example.test",{method:"POST",headers:{origin:"https://example.test"},body:JSON.stringify(input)}));
        expect(out.status).toBe(kind === "success" ? 200 : 503);
        if(kind === "success") expect(await out.json()).toEqual({title:identity.title,industry:identity.industry});
      } else if(path === "english") {
        if(kind === "success") expect(await anthropicProvider()!.translate(segments)).toEqual({segments:[{id:"title",en:"Cover closure"}]});
        else if(kind === "invalid-tool") {
          expect(await anthropicProvider()!.translate(segments)).toEqual({});
          expect(calls).toHaveLength(2); // downstream pipeline rejects it; existing pipeline tests cover this.
        } else await expect(anthropicProvider()!.translate(segments)).rejects.toThrow();
      } else {
        const out = await (generateExperimentalResponse as any)({data});
        expect(out.ok).toBe(kind === "success");
        expect(out.model).toBe("claude-sonnet-5");
        if(kind !== "success") expect(out.payload).toBeNull();
      }
      expect(calls.length).toBeGreaterThan(0);
      for(const call of calls) {
        expect(call.model).toBe("claude-sonnet-5");
        expect(call.tool_choice.type).toBe("tool");
        expect(call.tools).toHaveLength(1);
      }
    });
  }
}
test("edge keeps targeted override ahead of global override and the compatible default", () => {
  const text = readFileSync("supabase/edge-functions-src/project-identity/index.ts", "utf8");
  expect(text).toContain('Deno.env.get("ANTHROPIC_PROJECT_IDENTITY_MODEL") ??\n  Deno.env.get("ANTHROPIC_MODEL") ??\n  "claude-sonnet-5"');
});
