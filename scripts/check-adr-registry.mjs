import { readFile, readdir } from "node:fs/promises";
import { posix } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { parsers } from "prettier/plugins/yaml";

const projectRoot = new URL("..", import.meta.url);
const adrDirectories = ["proposed", "accepted", "implemented"];

export async function adrRegistryErrors(root = projectRoot) {
  const rootUrl = root instanceof URL ? root : pathToFileURL(`${root}/`);
  const adrRoot = new URL("docs/adrs/", rootUrl);
  const index = await readFile(new URL("README.md", adrRoot), "utf8");
  const records = [];

  for (const directory of adrDirectories) {
    const directoryUrl = new URL(`${directory}/`, adrRoot);
    const entries = await readdir(directoryUrl, { withFileTypes: true });
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name, "en"))) {
      if (!/\.(md|ya?ml)$/iu.test(entry.name) && !entry.name.startsWith("ADR-")) continue;
      const content = entry.isFile() && filenamePattern.test(entry.name) ? await readFile(new URL(entry.name, directoryUrl), "utf8") : "";
      records.push({ directory, name: entry.name, content });
    }
  }

  return validateAdrRegistry(records, index);
}

const relations = ["amends", "amendedBy", "supersedes", "supersededBy", "partiallySupersedes", "partiallySupersededBy"];
const filenamePattern = /^(ADR-\d{3,})-[a-z0-9]+(?:-[a-z0-9]+)*\.yaml$/u;
const scalarTypes = new Set(["plain", "quoteSingle", "quoteDouble", "blockLiteral", "blockFolded"]);

// Prettier exposes the YAML syntax tree. Inspect root fields, so an example
// in a Markdown prose block can never supply the record's identity or status.
function scalar(node) {
  return node && !node.tag && scalarTypes.has(node.type) ? node.value : undefined;
}

function recordFields(content) {
  const { children } = parsers.yaml.parse(content, {});
  const body = children[0]?.children.find((child) => child.type === "documentBody");
  const mapping = body?.children[0];
  if (children.length !== 1 || !["mapping", "flowMapping"].includes(mapping?.type)) {
    throw new Error("expected one YAML document containing an ADR mapping");
  }
  const fields = new Map();
  for (const item of mapping.children) {
    const [key, value] = item.children;
    const name = scalar(key.children[0]);
    if (!name || fields.has(name)) throw new Error(`invalid or duplicate ADR field: ${name ?? "(non-scalar key)"}`);
    fields.set(name, value.children[0]);
  }
  return fields;
}

function validDecisionDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(date ?? "")) return false;
  const time = Date.parse(date);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === date;
}

function lifecycleErrors(fields, directory) {
  const errors = [];
  const statuses = directory === "implemented" ? ["implemented", "superseded"] : [directory];
  if (!statuses.includes(scalar(fields.get("status")))) {
    errors.push(`status must be ${statuses.join(" or ")}`);
  }
  if (fields.has("recordedStatus") && (directory !== "implemented" || scalar(fields.get("recordedStatus")) !== "accepted")) {
    errors.push("recordedStatus may only preserve the accepted label in the implemented log");
  }
  if ((directory !== "proposed" || fields.has("date")) && !validDecisionDate(scalar(fields.get("date")))) {
    errors.push("expected a valid YYYY-MM-DD decision date");
  }
  return errors;
}

function metadataErrors(fields, directory, id) {
  const errors = [];
  const schema = fields.get("adrSchema");
  if (schema?.type !== "plain" || scalar(schema) !== "1") errors.push("adrSchema must be 1");
  if (scalar(fields.get("id")) !== id) errors.push(`id must be ${id}`);
  for (const field of ["title", "context", "decision"]) {
    if (!scalar(fields.get(field))?.trim()) errors.push(`missing ADR ${field}`);
  }
  return errors.concat(lifecycleErrors(fields, directory));
}

function relationErrors(fields, id, ids) {
  const errors = [];
  for (const field of relations) {
    if (!fields.has(field)) continue;
    const list = fields.get(field);
    if (!["sequence", "flowSequence"].includes(list?.type) || !list.children.length) {
      errors.push(`${field} must be a nonempty list of ADR identifiers`);
      continue;
    }
    const seen = new Set();
    for (const item of list.children) {
      const related = scalar(item.children[0]);
      if (!ids.has(related) || related === id || seen.has(related))
        errors.push(`invalid related ADR ${related ?? "(non-scalar)"} in ${field}`);
      seen.add(related);
    }
  }
  return errors;
}

function brokenLinks(text, directory, paths, source) {
  const errors = [];
  for (const [, target] of text.matchAll(/\]\(<?([^<>\s)#]*\bADR-\d{3,}-[^<>\s)#]+\.(?:md|ya?ml))(?:#[^)>\s]*)?>?\)/gu)) {
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/iu.test(target)) continue;
    const resolved = posix.relative("/docs/adrs", posix.resolve("/docs/adrs", directory, target));
    if (!paths.has(resolved)) errors.push(`${source}: broken ADR link to ${target}`);
  }
  return errors;
}

function indexEntries(index, paths, errors) {
  const indexed = new Map();
  const tableEntry = /^\|\s*\[(ADR-\d{3,})\]\(([^)]+)\)/gmu;
  for (const [, label, target] of index.matchAll(tableEntry)) {
    const path = posix.normalize(target);
    if (!paths.has(path)) errors.push(`ADR index: missing record at ${target}`);
    if (label !== filenamePattern.exec(posix.basename(path))?.[1]) errors.push(`ADR index: ${label} does not match ${target}`);
    indexed.set(path, (indexed.get(path) ?? 0) + 1);
  }
  errors.push(...brokenLinks(index.replace(tableEntry, ""), "", paths, "ADR index"));
  return indexed;
}

export function validateAdrRegistry(records, index) {
  const errors = [];
  const ids = new Map();
  const paths = new Set(records.map(({ directory, name }) => `${directory}/${name}`));
  const indexed = indexEntries(index, paths, errors);
  for (const { directory, name } of records) {
    const path = `${directory}/${name}`;
    const id = filenamePattern.exec(name)?.[1];
    if (!id) errors.push(`${path}: filename must match ADR-NNN-kebab-title.yaml`);
    else if (ids.has(id)) errors.push(`${id}: duplicate identifiers in ${ids.get(id)} and ${path}`);
    else ids.set(id, path);
  }
  for (const record of records) {
    const { directory, name, content } = record;
    const path = `${directory}/${name}`;
    const id = filenamePattern.exec(name)?.[1];
    if (!id) continue;
    try {
      const fields = recordFields(content);
      for (const message of [...metadataErrors(fields, directory, id), ...relationErrors(fields, id, ids)]) {
        errors.push(`${path}: ${message}`);
      }
    } catch (error) {
      errors.push(`${path}: ${error.message.split("\n")[0]}`);
    }
    if (indexed.get(path) !== 1) errors.push(`${path}: ADR index must reference the record exactly once (found ${indexed.get(path) ?? 0})`);
    errors.push(...brokenLinks(content, directory, paths, path));
  }
  return errors;
}

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(entry).href) {
  const errors = await adrRegistryErrors();
  if (errors.length > 0) {
    console.error(["ADR registry validation failed:", ...errors.map((error) => `- ${error}`)].join("\n"));
    process.exitCode = 1;
  } else {
    console.log("ADR registry is consistent.");
  }
}
