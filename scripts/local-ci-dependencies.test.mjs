import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import test from "node:test";
import { pathToFileURL } from "node:url";

// These are the consumers of the temporary Local CI overrides in ADR-259.
// Retire the probes when upstream supports the patched versions directly.
const launcher = import.meta.resolve("run-local-ci/native-launcher");

test("Local CI applies branch and path globs together", async () => {
  const { isWorkflowRelevant } = await import(new URL("./workflow/workflow-parser.js", launcher).href);
  const workflow = { events: { push: { branches: ["release/**"], paths: ["src/**/*.ts"] } } };
  assert.equal(isWorkflowRelevant(workflow, "release/next", ["src/client/app.ts"]), true);
  assert.equal(isWorkflowRelevant(workflow, "main", ["src/client/app.ts"]), false);
  assert.equal(isWorkflowRelevant(workflow, "release/next", ["docs/README.md"]), false);
});

test("the Local CI mock server accepts defaults, coerces ports and rejects malformed URLs", () => {
  const server = createRequire(launcher).resolve("dtu-github-actions");
  const moduleUrl = new URL("../config.js", pathToFileURL(server));
  const probe = `import { config } from ${JSON.stringify(moduleUrl.href)}; console.log(JSON.stringify(config.DTU_PORT));`;
  const parse = (env) => spawnSync(process.execPath, ["--input-type=module", "-e", probe], { env, encoding: "utf8" });
  assert.equal(parse({}).stdout.trim(), "8910");
  assert.equal(parse({ DTU_PORT: "9176", DTU_URL: "http://localhost:9176" }).stdout.trim(), "9176");
  const invalid = parse({ DTU_URL: "invalid" });
  assert.notEqual(invalid.status, 0);
  assert.match(invalid.stderr, /DTU_URL/);
});
