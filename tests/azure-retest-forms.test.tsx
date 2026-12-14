import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
// React DOM must initialize after this fixture creates its document. Other suites
// initialize server rendering first and share the module cache in Bun.
test("isolated DOM: labels in both journeys and rejected/decimal cable input", () => {
  const run = spawnSync(process.execPath, ["tests/fixtures/azure-forms-check.tsx"], {
    encoding: "utf8",
    timeout: 15000,
  });
  expect({ status: run.status, error: run.stderr }).toEqual({ status: 0, error: "" });
}, 20000);
