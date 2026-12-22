import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, renameSync, rmSync, statSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { fileURLToPath } from "node:url";

const command = fileURLToPath(new URL("./explore-symbol.mjs", import.meta.url));

function fixture(t, extra = {}) {
  const cwd = mkdtempSync(join(tmpdir(), "explore-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  writeFileSync(join(cwd, "main.ts"), 'import { greet as welcome } from "./greet";\n' + "welcome();\n".repeat(12));
  writeFileSync(join(cwd, "greet.ts"), 'import { name } from "./name";\nexport function greet() { return format(name); }\n');
  writeFileSync(join(cwd, "name.ts"), 'export const name = "Ada";\n');
  for (const [file, source] of Object.entries(extra)) writeFileSync(join(cwd, file), source);
  const run = (...args) => spawnSync(process.execPath, [command, ...args], { cwd, encoding: "utf8" });
  run.cwd = cwd;
  run.database = join(cwd, ".fallow/navigation.sqlite");
  return run;
}

test("the optional index preserves output, reuses reference locations and clears only its database", (t) => {
  const run = fixture(t);
  const expected = run("greet").stdout;
  assert.match(run("--index", "--status").stdout, /absent/);
  assert.equal(existsSync(join(run.cwd, ".fallow")), false);
  const build = run("--index");
  assert.equal(build.status, 0, build.stderr);
  assert.match(build.stdout, /3 files.*0 cached/);
  assert.equal(run("greet").stdout, expected);
  assert.equal(run("greet.ts:greet").stdout, expected);
  assert.match(run("--index", "--status").stdout, /current.*1 cached/);
  assert.equal(readFileSync(run.database).includes("function greet()"), false);
  const map = join(run.cwd, ".fallow/codebase-map.html");
  writeFileSync(map, "keep");
  assert.equal(run("--index", "--clear").status, 0);
  assert.equal(readFileSync(map, "utf8"), "keep");
  assert.equal(run("greet").stdout, expected);
  assert.equal(existsSync(run.database), false);
});

test("status detects same-size edits without refreshing; lookup discards stale references", (t) => {
  const run = fixture(t);
  run("--index");
  assert.match(run("greet").stdout, /main.ts:2: welcome/);
  const path = join(run.cwd, "main.ts");
  const before = statSync(path);
  writeFileSync(path, readFileSync(path, "utf8").replaceAll("welcome();", "//removed!"));
  utimesSync(path, before.atime, before.mtime);
  assert.equal(statSync(path).size, before.size);
  assert.match(run("--index", "--status").stdout, /stale.*1 cached/);
  assert.match(run("--index", "--status").stdout, /stale/);
  const fresh = run("greet");
  assert.equal(fresh.status, 0, fresh.stderr);
  assert.doesNotMatch(fresh.stdout, /main.ts:2:/);
  assert.match(run("--index", "--status").stdout, /current/);
});

test("indexed partial search tracks added, renamed and deleted files even after a miss", (t) => {
  const run = fixture(t);
  run("--index");
  const added = join(run.cwd, "extra.ts");
  const moved = join(run.cwd, "moved.ts");
  writeFileSync(added, "export const extraValue = 42;");
  assert.match(run("extraV").stdout, /extra.ts:extraValue/);
  renameSync(added, moved);
  assert.match(run("extraValue").stdout, /moved.ts:extraValue/);
  rmSync(moved);
  assert.match(run("extraValue").stderr, /Symbol not found/);
  assert.match(run("--index", "--status").stdout, /current.*0 cached/);
});

test("a locked or damaged database leaves live exploration available", (t) => {
  const run = fixture(t);
  const expected = run("greet").stdout;
  run("--index");
  const db = new DatabaseSync(run.database);
  try {
    db.exec("BEGIN EXCLUSIVE");
    const result = run("greet");
    assert.match(result.stderr, /live lookup/);
    assert.equal(result.stdout, expected);
  } finally {
    db.close();
  }
  writeFileSync(run.database, "invalid SQLite database");
  assert.equal(run("--index", "--status").status, 1);
  assert.equal(run("greet").stdout, expected);
  assert.equal(readFileSync(run.database, "utf8"), "invalid SQLite database");
  assert.equal(run("--index", "--clear").status, 0);
});

test("index commands refuse a linked directory and leave its contents alone", (t) => {
  const run = fixture(t);
  symlinkSync(run.cwd, join(run.cwd, ".fallow"));
  writeFileSync(join(run.cwd, "navigation.sqlite"), "preserve");
  assert.equal(run("--index").status, 1);
  assert.equal(run("--index", "--clear").status, 1);
  assert.equal(readFileSync(run.database, "utf8"), "preserve");
});

test("cached locations cannot make exploration print files outside Fallow's inventory", (t) => {
  const run = fixture(t);
  writeFileSync(join(run.cwd, ".env"), "private fixture");
  run("--index");
  const expected = run("greet").stdout;
  const db = new DatabaseSync(run.database);
  try {
    db.prepare("UPDATE lookups SET locations = ?").run(JSON.stringify([[".env", [0]]]));
  } finally {
    db.close();
  }
  const result = run("greet");
  assert.equal(result.stdout, expected);
  assert.match(result.stderr, /live lookup/);
});

test("a bare export produces the same trace as a qualified target despite unrelated names", (t) => {
  const run = fixture(t, { "other.ts": "const greet = 1; export const other = greet;" });
  const result = run("greet");
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, run("greet.ts:greet").stdout);
});

test("duplicate exports require an explicit choice, including named re-exports", (t) => {
  const run = fixture(t, { "api.ts": 'export { greet } from "./greet";' });
  const result = run("greet");
  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /api.ts:greet\n.*greet.ts:greet/);
  assert.equal(run("greet.ts:greet").status, 0);
});

test("bare lookup rejects a local name that is only an import alias", (t) => {
  const result = fixture(t)("welcome");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Symbol not found: welcome/);
});

test("connects an export to aliased uses, dependencies and unresolved calls", (t) => {
  const result = fixture(t)("greet.ts:greet");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /greet.ts:2: export function greet/);
  assert.match(result.stdout, /main.ts:2: welcome\(\)/);
  assert.match(result.stdout, /name.ts:1: export const name/);
  assert.match(result.stdout, /Unresolved.*format/);
  assert.doesNotMatch(result.stdout, /name as name/);
});

test("distinguishes an unknown export from an unused one", (t) => {
  const result = fixture(t)("greet.ts:missing");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Symbol not found/);
});

test("keeps long lists of source matches bounded and marks omissions", (t) => {
  const result = fixture(t)("greet.ts:greet");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /main.ts: more matches omitted/);
  assert.doesNotMatch(result.stdout, /main.ts:4:/);
});

test("local references exclude strings, comments and shadowing bindings", (t) => {
  const run = fixture(t, {
    "helpers.mjs": [
      "function normalize(value) { return value.trim(); }",
      'const label = "normalize";',
      "// normalize is a local helper",
      "export function render(value) { return normalize(value); }",
      "function unrelated(normalize) { return normalize(); }",
    ].join("\n"),
  });
  const result = run("normalize");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /helpers.mjs:1: function normalize/);
  assert.match(result.stdout, /helpers.mjs:4: export function render/);
  assert.doesNotMatch(result.stdout, /helpers.mjs:[235]:|Fallow:/);
});

test("compiler references follow renamed imports without counting unrelated text", (t) => {
  const run = fixture(t, {
    "caller.ts": 'import { greet as hello } from "./greet";\n// hello()\n"hello";\nhello();\n',
  });
  const result = run("greet");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /TypeScript references/);
  assert.match(result.stdout, /caller.ts:4: hello\(\)/);
  assert.doesNotMatch(result.stdout, /caller.ts:[23]:/);
});

test("wildcard chains lead to one declaration and include the downstream caller", (t) => {
  const run = fixture(t, {
    "barrel.ts": 'export * from "./greet";',
    "api.ts": 'export * from "./barrel";',
    "consumer.ts": 'import { greet } from "./api";\ngreet();',
  });
  const result = run("api.ts:greet");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Declaration: greet.ts:greet/);
  assert.match(result.stdout, /Wildcard re-exports.*api.ts.*barrel.ts/);
  assert.match(result.stdout, /consumer.ts:2: greet\(\)/);
  assert.equal(run("greet").stdout, result.stdout);
});

test("partial search ranks prefixes before substrings and limits candidate output", (t) => {
  const run = fixture(t, {
    "health.ts": "export function healthCheck() {}\n" + Array.from({ length: 12 }, (_, i) => `function checkHealth${i}() {}`).join("\n"),
  });
  const result = run("HEALTH");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /health.ts:healthCheck\n.*health.ts:checkHealth/);
  assert.equal(result.stdout.match(/health.ts:/g).length, 10);
  assert.match(result.stdout, /3 more/);
});

test("same-file locals can be disambiguated by declaration location", (t) => {
  const run = fixture(t, {
    "nested.ts": "function a() { const n = 1; return n; }\nfunction b() { const n = 2;\nreturn n; }",
  });
  const result = run("nested.ts:n");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /nested.ts:n@1,22/);
  const chosen = run("nested.ts:n@2,22");
  assert.equal(chosen.status, 0, chosen.stderr);
  assert.match(chosen.stdout, /nested.ts:3: return n/);
  assert.doesNotMatch(chosen.stdout, /nested.ts:1:/);
});

test("anonymous default exports resolve to their named imports", (t) => {
  const result = fixture(t, {
    "service.ts": "export default { active: true };",
    "app.ts": 'import service from "./service";\nconsole.log(service.active);',
  })("service.ts:default");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /app.ts:2: console.log\(service.active\)/);
});
