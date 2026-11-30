import { expect, test } from "bun:test";

// Isolate the TanStack transport mock and provider credentials from other suites.
test("three Claude boundaries: success, provider failure, empty and invalid responses", () => {
  const result = Bun.spawnSync([process.execPath, "test", "./tests/fixtures/claude-compat-check.ts"], {
    cwd: process.cwd(), stdout: "pipe", stderr: "pipe",
  });
  expect(new TextDecoder().decode(result.stderr)).not.toContain("(fail)");
  expect(result.exitCode).toBe(0);
});
