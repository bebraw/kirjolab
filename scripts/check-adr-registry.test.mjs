import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { adrRegistryErrors, validateAdrRegistry } from "./check-adr-registry.mjs";

function record(id, slug, directory = "implemented", status = directory) {
  const date = id === "000" ? "" : "date: 2026-07-30\n";
  return {
    name: `ADR-${id}-${slug}.yaml`,
    directory,
    content: `adrSchema: 1\nid: ADR-${id}\ntitle: "${slug}"\nstatus: ${status}\n${date}context: Evidence.\ndecision: Keep the evidence.\n`,
  };
}

function table(records) {
  return records.map(({ directory, name }) => `| [${name.slice(0, 7)}](./${directory}/${name}) | Summary |\n`).join("");
}

test("reads standalone YAML decisions in every lifecycle and resolves local links and relations", () => {
  const records = [
    record("000", "template", "proposed"),
    record("001", "use-sqlite", "implemented", "superseded"),
    record("002", "split-storage"),
    record("003", "replace-storage", "accepted"),
    record("004", "revisit-storage", "proposed"),
  ];
  records[1].content += "supersededBy: [ADR-002]\n";
  records[2].content += "supersedes:\n  - ADR-001\n";
  records[3].content += "amends: [ADR-002]\ntrigger: |-\n  See [the existing store](../implemented/ADR-002-split-storage.yaml#L8).\n";
  records[4].content += "amends:\n  - 'ADR-003'\n";
  assert.deepEqual(validateAdrRegistry(records, table(records)), []);
});

test("reports colliding identifiers and missing or duplicate index entries", () => {
  const first = record("001", "use-sqlite");
  const second = record("001", "use-kv");
  assert.deepEqual(validateAdrRegistry([first, second], table([first, first])), [
    "ADR-001: duplicate identifiers in implemented/ADR-001-use-sqlite.yaml and implemented/ADR-001-use-kv.yaml",
    "implemented/ADR-001-use-sqlite.yaml: ADR index must reference the record exactly once (found 2)",
    "implemented/ADR-001-use-kv.yaml: ADR index must reference the record exactly once (found 0)",
  ]);
});

test("permits an undated draft until acceptance and checks any date an author supplies", () => {
  const draft = record("012", "consider-storage", "proposed");
  draft.content = draft.content.replace("date: 2026-07-30\n", "");
  const accepted = record("013", "choose-storage", "accepted");
  accepted.content = accepted.content.replace("date: 2026-07-30\n", "");
  const records = [draft, accepted];
  assert.deepEqual(validateAdrRegistry(records, table(records)), [
    "accepted/ADR-013-choose-storage.yaml: expected a valid YYYY-MM-DD decision date",
  ]);
  draft.content += "date: 2026-13-32\n";
  assert.deepEqual(validateAdrRegistry([draft], table([draft])), [
    "proposed/ADR-012-consider-storage.yaml: expected a valid YYYY-MM-DD decision date",
  ]);
});

test("rejects missing index targets and mismatched index labels", () => {
  const existing = record("001", "store-data");
  const index = table([existing, record("002", "use-kv")]).replace("[ADR-001]", "[ADR-003]");
  assert.deepEqual(validateAdrRegistry([existing], index), [
    "ADR index: ADR-003 does not match ./implemented/ADR-001-store-data.yaml",
    "ADR index: missing record at ./implemented/ADR-002-use-kv.yaml",
  ]);
});

test("checks links to decisions in the prose surrounding the index table", () => {
  const existing = record("001", "store-data");
  const index = `${table([existing])}\nThe example uses [ADR-005](implemented/ADR-005-removed.yaml).\n`;
  assert.deepEqual(validateAdrRegistry([existing], index), ["ADR index: broken ADR link to implemented/ADR-005-removed.yaml"]);
});

test("checks root metadata independently of example YAML in the authored prose", () => {
  const entry = record("001", "use-sqlite");
  entry.content = entry.content
    .replace("id: ADR-001", "id: ADR-099")
    .replace("status: implemented", "status: proposed")
    .replace("2026-07-30", "2026-02-30")
    .replace("Keep the evidence.", "|-\n  id: ADR-001\n  status: implemented\n  date: 2026-07-30");
  assert.deepEqual(validateAdrRegistry([entry], table([entry])), [
    "implemented/ADR-001-use-sqlite.yaml: id must be ADR-001",
    "implemented/ADR-001-use-sqlite.yaml: status must be implemented or superseded",
    "implemented/ADR-001-use-sqlite.yaml: expected a valid YYYY-MM-DD decision date",
  ]);
});

test("rejects missing, self-referential, or malformed top-level relationships", () => {
  const entry = record("001", "store-data");
  entry.content += "amends: [ADR-001, ADR-003]\namendedBy: ADR-004\n";
  assert.deepEqual(validateAdrRegistry([entry], table([entry])), [
    "implemented/ADR-001-store-data.yaml: invalid related ADR ADR-001 in amends",
    "implemented/ADR-001-store-data.yaml: invalid related ADR ADR-003 in amends",
    "implemented/ADR-001-store-data.yaml: amendedBy must be a nonempty list of ADR identifiers",
  ]);
});

test("resolves prose links against the containing lifecycle directory", () => {
  const earlier = record("001", "keep-storage", "accepted");
  const current = record("002", "split-storage");
  current.content +=
    "trigger: |-\n  [Valid](../accepted/ADR-001-keep-storage.yaml#L8)\n  [Via root](../../../docs/adrs/accepted/ADR-001-keep-storage.yaml)\n  [Wrong folder](./ADR-001-keep-storage.yaml)\n  [Old extension](../accepted/ADR-001-keep-storage.md)\n";
  assert.deepEqual(validateAdrRegistry([earlier, current], table([earlier, current])), [
    "implemented/ADR-002-split-storage.yaml: broken ADR link to ./ADR-001-keep-storage.yaml",
    "implemented/ADR-002-split-storage.yaml: broken ADR link to ../accepted/ADR-001-keep-storage.md",
  ]);
});

test("retains accepted as a recorded label only for decisions in the implemented log", () => {
  const accepted = record("001", "store-data", "accepted");
  const implemented = record("002", "store-metadata");
  accepted.content += "recordedStatus: accepted\n";
  implemented.content += "recordedStatus: accepted\n";
  assert.deepEqual(validateAdrRegistry([accepted, implemented], table([accepted, implemented])), [
    "accepted/ADR-001-store-data.yaml: recordedStatus may only preserve the accepted label in the implemented log",
  ]);
});

test("rejects malformed YAML, duplicate metadata, and multiple documents", () => {
  for (const [suffix, problem] of [
    ["amends: [", "Flow sequence"],
    ["id: ADR-001", "duplicate ADR field"],
    ["---\nid: ADR-002", "expected one YAML document"],
  ]) {
    const entry = record("001", "store-data");
    entry.content += suffix;
    const errors = validateAdrRegistry([entry], table([entry]));
    assert.equal(errors.length, 1);
    assert.ok(errors[0].includes(problem), errors[0]);
  }
});

test("discovers the registry on disk and rejects stray Markdown or noncanonical YAML filenames", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "adr-registry-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const registry = join(root, "docs", "adrs");
  for (const directory of ["accepted", "implemented", "proposed"]) await mkdir(join(registry, directory), { recursive: true });
  const entry = record("001", "use-sqlite");
  await writeFile(join(registry, "README.md"), table([entry]));
  await writeFile(join(registry, "implemented", entry.name), entry.content);
  await writeFile(join(registry, "implemented", "ADR-001-use-sqlite.md"), "# Old copy");
  await writeFile(join(registry, "implemented", "ADR-002-use-kv.json"), "{}");
  await writeFile(join(registry, "proposed", "invalid.yml"), "id: ADR-002");
  assert.deepEqual(await adrRegistryErrors(root), [
    "proposed/invalid.yml: filename must match ADR-NNN-kebab-title.yaml",
    "implemented/ADR-001-use-sqlite.md: filename must match ADR-NNN-kebab-title.yaml",
    "implemented/ADR-002-use-kv.json: filename must match ADR-NNN-kebab-title.yaml",
  ]);
});
