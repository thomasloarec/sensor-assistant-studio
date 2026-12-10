import { mkdir, copyFile, writeFile } from "node:fs/promises";
const dest = "tmp/workshop-help/supabase/functions/workshop-help";
await mkdir(dest, {recursive: true});
await copyFile("supabase/edge-functions-src/workshop-help/index.ts", dest + "/index.ts");
for (const file of ["workshop-help.server.ts", "workshop-help.ts", "workshop-help-knowledge.server.ts"])
  await copyFile("src/lib/standex/" + file, dest + "/" + file);
await writeFile("tmp/workshop-help/supabase/config.toml", "[functions.workshop-help]\nverify_jwt = true\n");
console.log("Edge bundle: " + dest);
