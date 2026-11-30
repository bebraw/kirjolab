import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const replay = fileURLToPath(new URL("./replay.mjs", import.meta.url));
const template = process.env.ADR_TEMPLATE_DIR;
assert.ok(template, "Set ADR_TEMPLATE_DIR to the pinned template checkout with its dependencies installed.");

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "kirjolab-replay-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const registry = join(root, "docs/adrs");
  mkdirSync(join(registry, "implemented"), { recursive: true });
  const recordPath = join(registry, "implemented/ADR-094-cache-prettier-checks-by-content.yaml");
  const record = {
    adrSchema: 1,
    id: "ADR-094",
    title: "Cache Prettier checks by content",
    status: "implemented",
    date: "2026-07-14",
    context: "Unchanged formatting checks cost time.",
    decision: "Use a content-based cache.",
  };
  writeFileSync(recordPath, JSON.stringify(record));
  const vocabulary = {
    "prettier-cache": { questions: { policy: { question: "How are checks cached?", options: { content: "By content." } } } },
  };
  writeFileSync(join(registry, "project-rules.yaml"), JSON.stringify(vocabulary));
  const index = join(registry, "README.md");
  writeFileSync(index, "<!-- adr-rules:start -->\n<!-- adr-rules:end -->\n\n<!-- source-rules:start -->\n<!-- source-rules:end -->\n");
  const setAnswer = (policy) => {
    const revisions = [{ adr: "ADR-094", id: "prettier-cache", answers: { policy }, sources: ["package.json"] }];
    writeFileSync(join(registry, "source-revisions.json"), JSON.stringify(revisions));
  };
  setAnswer("content");
  writeFileSync(join(root, "package.json"), "{}");
  const run = (option) => spawnSync(process.execPath, [replay, resolve(template), option], { cwd: root, encoding: "utf8" });
  return { run, registry, index, record, recordPath, setAnswer };
}

test("reads current rationale directly from the canonical record and detects a missing source decision", (t) => {
  const { run, record, recordPath } = fixture(t);
  const fresh = run("--write-index");
  assert.equal(fresh.status, 0, fresh.stderr);
  assert.equal(run("--check").status, 0);
  writeFileSync(recordPath, JSON.stringify({ ...record, context: "Contributors often re-run the same check." }));
  const lookup = run("ADR-094");
  assert.equal(lookup.status, 0, lookup.stderr);
  assert.match(lookup.stdout, /Contributors often re-run the same check\./);
  assert.match(lookup.stdout, /docs\/adrs\/implemented\/ADR-094-cache-prettier-checks-by-content\.yaml/);
  unlinkSync(recordPath);
  const missing = run("--check");
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /Invalid decision: ADR-094/);
});

test("rejects a documentary answer that coerces to a valid option name", (t) => {
  const { run, setAnswer } = fixture(t);
  setAnswer(["content"]);
  const result = run("--json");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /answer/i);
});

test("looks up a proposed rule without adding its answers to the published histories", (t) => {
  const { run, registry } = fixture(t);
  mkdirSync(join(registry, "proposed"));
  const vocabularyPath = join(registry, "project-rules.yaml");
  const vocabulary = JSON.parse(readFileSync(vocabularyPath, "utf8"));
  vocabulary["new-policy"] = { questions: { active: { question: "Is the new policy active?", options: { yes: "Yes." } } } };
  writeFileSync(vocabularyPath, JSON.stringify(vocabulary));
  const draft = {
    adrSchema: 1,
    id: "ADR-000",
    status: "proposed",
    title: "Proposed policy",
    context: "Context",
    decision: "Decision",
    rules: [{ id: "new-policy", answers: { active: "yes" } }],
  };
  writeFileSync(join(registry, "proposed/ADR-000-template.yaml"), JSON.stringify(draft));
  const result = run("ADR-000");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /ADR-000.*proposed/i);
  assert.match(result.stdout, /docs\/adrs\/proposed\/ADR-000-template\.yaml/);
  assert.match(result.stdout, /no published rule revisions/);
  const published = run("--json");
  assert.equal(published.status, 0, published.stderr);
  assert.deepEqual(
    JSON.parse(published.stdout).rules.map(({ id }) => id),
    ["prettier-cache"],
  );
});

test("protects editorial headings inside the supplemental index markers", (t) => {
  const { run, index } = fixture(t);
  const protectedText = readFileSync(index, "utf8").replace(
    "<!-- source-rules:end -->",
    "## Editorial notes\nKeep this paragraph.\n\n<!-- source-rules:end -->",
  );
  writeFileSync(index, protectedText);
  const result = run("--write-index");
  assert.equal(readFileSync(index, "utf8"), protectedText);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /heading/i);
});
