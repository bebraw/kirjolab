// Run from the Kirjolab root with a checkout of the template revision in README.md.
import { execFileSync } from "node:child_process";
import { globSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { isAbsolute, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const directory = "docs/adrs";

function checkSources(paths, id) {
  if (paths === undefined) return;
  if (!Array.isArray(paths) || !paths.length || new Set(paths).size !== paths.length) throw new Error("Invalid sources for " + id);
  for (const path of paths) {
    const resolved = relative(realpathSync("."), realpathSync(path));
    if (isAbsolute(path) || resolved.startsWith("../") || !statSync(path).isFile()) throw new Error("Invalid source: " + path);
  }
}

// Some architectural rules have a workflow, a configuration file, a written
// policy, or a browser suite as evidence. The portable CLI only accepts *.test.*
// files for project rules. Read those other histories from the sidecar.
function sourcedRevisions(records, definitions) {
  return JSON.parse(readFileSync(join(directory, "source-revisions.json"), "utf8")).map(
    ({ adr, id, replaces, answers, sources, ...unknown }) => {
      if (Object.keys(unknown).length) throw new Error(`Unknown fields in ${adr}: ${Object.keys(unknown).join(", ")}`);
      const entry = records.get(adr);
      if (!entry || !["implemented", "superseded"].includes(entry.record.status)) throw new Error("Invalid decision: " + adr);
      if (typeof id !== "string" || !Object.hasOwn(definitions, id)) throw new Error("Unknown rule in " + adr);
      const { questions } = definitions[id];
      if (!answers || typeof answers !== "object" || Array.isArray(answers) || !Object.keys(answers).length)
        throw new Error("Missing answers for " + id);
      for (const [key, answer] of Object.entries(answers)) {
        if (typeof answer !== "string" || !Object.hasOwn(questions, key) || !Object.hasOwn(questions[key].options, answer))
          throw new Error(`Unknown answer in ${adr}: ${id}.${key}=${answer}`);
      }
      checkSources(sources, id);
      const { context, partiallySupersedes, partiallySupersededBy } = entry.record;
      return {
        adr,
        id,
        replaces,
        answers,
        source: entry.source,
        rationale: context.trim().split(/\n\s*\n/, 1)[0],
        evidence: sources,
        partiallySupersedes,
        partiallySupersededBy,
      };
    },
  );
}

function refreshIndex(option, testedRules, sourceRules, updateRuleIndex) {
  const indexPath = join(directory, "README.md");
  const before = readFileSync(indexPath, "utf8");
  const end = "<!-- adr-rules:end -->";
  const boundary = before.indexOf(end) + end.length;
  const first = before.slice(0, boundary);
  const last = before.slice(boundary);
  if (/<!--[ \t]*source-rules\b/.test(first) || /<!--[ \t]*adr-rules\b/.test(last))
    throw new Error("Overlapping or misplaced index markers.");

  // Give both independent blocks the portable CLI's marker and heading protection.
  const updatedSources = updateRuleIndex(last.replace(/(<!--[ \t]*)source-rules\b/g, "$1adr-rules"), sourceRules);
  const after = updateRuleIndex(first, testedRules) + updatedSources.replaceAll("<!-- adr-rules:", "<!-- source-rules:");
  if (after === before) return;
  if (option === "--check") throw new Error("Stale ADR rule index. Run the replay with --write-index.");

  const temp = mkdtempSync(join(directory, ".index-"));
  try {
    const next = join(temp, "README.md");
    writeFileSync(next, after, { mode: statSync(indexPath).mode });
    renameSync(next, indexPath);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

function validateSourcedRules(records, definitions, tested, sourced) {
  const published = new Set(tested.map(({ id }) => id));
  for (const { id, history } of sourced) {
    if (published.has(id)) throw new Error("Rule appears in both histories: " + id);
    const current = history.at(-1);
    if (records.get(current.adr).record.status !== "implemented") throw new Error("Superseded current decision for " + id);
    if (Object.keys(current.answers).length !== Object.keys(definitions[id].questions).length)
      throw new Error("Incomplete current answers for " + id);
    definitions[id].evidenceLabel = "Repository source";
  }
}

function countPublishedDecisions(records, definitions, rules) {
  const covered = new Set(rules.flatMap(({ history }) => history.map(({ adr }) => adr)));
  const referencedRules = new Set(rules.map(({ id }) => id));
  for (const { record } of records.values()) {
    if (["implemented", "superseded"].includes(record.status) && !covered.has(record.id)) throw new Error("Missing rule for " + record.id);
    for (const rule of record.rules ?? []) referencedRules.add(rule.id);
  }
  if (Object.keys(definitions).some((id) => !referencedRules.has(id))) throw new Error("The vocabulary contains an unused rule.");
  return covered.size;
}

async function replay(templateDir, option) {
  const template = pathToFileURL(resolve(templateDir, "scripts") + "/");
  const load = (file) => import(new URL(file + ".mjs", template));
  const { parseAdrRecord } = await load("adr-record");
  const { resolveRuleHistories } = await load("adr-rule-history");
  const { describeRule, renderRuleIndex, updateRuleIndex } = await load("adr-rule-output");

  const portable = JSON.parse(
    execFileSync(process.execPath, [resolve(templateDir, "scripts/adr-rules.mjs"), "--records", directory, "--json"], {
      encoding: "utf8",
      maxBuffer: 32 * 1024 * 1024,
    }),
  );
  const records = new Map();
  for (const source of globSync(directory + "/{proposed,accepted,implemented}/*.yaml")) {
    const record = parseAdrRecord(readFileSync(source, "utf8"), source);
    records.set(record.id, { source, record });
  }
  const definitions = Object.fromEntries(
    Object.entries(portable.projectRules).map(([id, rule]) => [id, { ...rule, evidenceLabel: "Verification" }]),
  );
  const sourced = resolveRuleHistories(sourcedRevisions(records, definitions));
  validateSourcedRules(records, definitions, portable.rules, sourced);
  const rules = [...portable.rules, ...sourced].sort((a, b) => a.id.localeCompare(b.id, "en"));
  const publishedCount = countPublishedDecisions(records, definitions, rules);

  if (option === "--check" || option === "--write-index") {
    refreshIndex(
      option,
      renderRuleIndex(portable.rules, definitions, directory),
      renderRuleIndex(sourced, definitions, directory),
      updateRuleIndex,
    );
    return console.log(`${records.size} ADR records. ${publishedCount} published decisions, ${rules.length} rule histories.`);
  }
  if (option === "--json") return console.log(JSON.stringify({ ...portable, rules }, null, 2));
  const matches = option ? rules.filter(({ id, history }) => id === option || history.some(({ adr }) => adr === option)) : rules;
  const selected = records.get(option);
  if (selected) {
    const { source, record } = selected;
    console.log(`${record.id} · ${record.title} (${record.status})\n${source}\n`);
    if (!matches.length) return console.log("This record has no published rule revisions.");
  }
  if (!matches.length) throw new Error("Unknown decision or rule: " + option);
  console.log(matches.map((rule) => describeRule(rule, definitions)).join("\n\n"));
}

try {
  const [template, option, ...rest] = process.argv.slice(2);
  if (!template || rest.length)
    throw new Error("Usage: node docs/adrs/replay.mjs <template-dir> [rule-id | ADR-NNN | --json | --check | --write-index]");
  await replay(template, option);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
