import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

// These are the consumers of the temporary Local CI overrides in ADR-259.
// Retire the probes when upstream supports the patched versions directly.
test("Local CI applies branch and path globs together", async () => {
  const { isWorkflowRelevant } = await import("../node_modules/run-local-ci/dist/workflow/workflow-parser.js");
  const workflow = { events: { push: { branches: ["release/**"], paths: ["src/**/*.ts"] } } };
  assert.equal(isWorkflowRelevant(workflow, "release/next", ["src/client/app.ts"]), true);
  assert.equal(isWorkflowRelevant(workflow, "main", ["src/client/app.ts"]), false);
  assert.equal(isWorkflowRelevant(workflow, "release/next", ["docs/README.md"]), false);
});

test("the Local CI mock server accepts defaults, coerces ports and rejects malformed URLs", () => {
  const moduleUrl = new URL("../node_modules/dtu-github-actions/dist/config.js", import.meta.url);
  const probe = `import { config } from ${JSON.stringify(moduleUrl.href)}; console.log(JSON.stringify(config.DTU_PORT));`;
  const parse = (env) => spawnSync(process.execPath, ["--input-type=module", "-e", probe], { env, encoding: "utf8" });
  assert.equal(parse({}).stdout.trim(), "8910");
  assert.equal(parse({ DTU_PORT: "9176", DTU_URL: "http://localhost:9176" }).stdout.trim(), "9176");
  const invalid = parse({ DTU_URL: "invalid" });
  assert.notEqual(invalid.status, 0);
  assert.match(invalid.stderr, /DTU_URL/);
});
