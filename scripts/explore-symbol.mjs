import { execFileSync } from "node:child_process";
import { readFileSync, realpathSync } from "node:fs";
import { sep } from "node:path";
import { fileURLToPath } from "node:url";
import { navigate } from "./explore-index.mjs";

const fallow = fileURLToPath(new URL("../node_modules/.bin/fallow", import.meta.url));

function sourceText(file) {
  const path = realpathSync(file);
  if (!path.startsWith(process.cwd() + sep)) throw new Error(`Outside project: ${file}`);
  return readFileSync(path, "utf8");
}

function query(command, ...args) {
  const options = ["--no-cache", "--quiet", "--format", "json"];
  return JSON.parse(execFileSync(fallow, [command, ...options, ...args], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 }));
}

function showReferences({ file, name, line, references, via }) {
  console.log(`Declaration: ${file}:${name}`);
  if (via?.length) console.log(`Wildcard re-exports (${via.length}): ${via.slice(0, 10).join(", ")}${via.length > 10 ? ", …" : ""}`);
  console.log(`  ${file}:${line + 1}: ${sourceText(file).split(/\r?\n/)[line].trim().slice(0, 180)}`);
  references.get(file)?.delete(line);
  const groups = [...references].filter(([, indexes]) => indexes.size);
  console.log(`TypeScript references (${groups.length} ${groups.length === 1 ? "file" : "files"}, includes aliases)`);
  for (const [path, indexes] of groups.slice(0, 8)) {
    const lines = sourceText(path).split(/\r?\n/);
    for (const index of [...indexes].slice(0, 3)) console.log(`  ${path}:${index + 1}: ${lines[index].trim().slice(0, 180)}`);
    if (indexes.size > 3) console.log(`  ${path}: more matches omitted`);
  }
  if (groups.length > 8) console.log(`  ${groups.length - 8} more files omitted`);
}

function showMatches(file, name) {
  const lines = sourceText(file).split(/\r?\n/);
  const token = new RegExp(`(?<![\\w$])${RegExp.escape(name)}(?![\\w$])`, "u");
  let count = 0;
  for (const [index, line] of lines.entries()) {
    if (!token.test(line)) continue;
    if (++count > 3) {
      console.log(`  ${file}: more matches omitted`);
      break;
    }
    console.log(`  ${file}:${index + 1}: ${line.trim().slice(0, 180)}`);
  }
  if (!count) console.log(`  ${file}: no literal match for ${name}`);
}

function showEdges(label, edges, showEdge) {
  console.log(`${label} (${edges.length})`);
  for (const edge of edges.slice(0, 8)) {
    const alias = edge.imported_as === edge.local_name ? "" : ` as ${edge.local_name}`;
    if (alias || edge.type_only) console.log(`  ${edge.imported_as}${alias}${edge.type_only ? " (type only)" : ""}`);
    showEdge(edge);
  }
  if (edges.length > 8) console.log(`  ${edges.length - 8} more edges omitted`);
}

function loadSources() {
  const files = query("list", "--files")
    .files.filter((file) => /\.[cm]?[jt]sx?$/.test(file))
    .sort();
  return new Map(files.map((file) => [file, sourceText(file)]));
}

function explore(target) {
  const result = navigate("explore", loadSources, target);
  if (result.suggestions) return console.log(`Partial matches. Retry with a qualified symbol:\n  ${result.suggestions}`);
  showReferences(result);
  if (!result.exported) return;
  const trace = query("trace", "--depth", "1", "--", `${result.file}:${result.name}`);
  if (!trace.symbol_found) return console.log("Fallow: no syntactic trace for this export.");
  console.log("Fallow: one-hop syntactic trace. Source matches can include unrelated uses.");
  showEdges("Importers", trace.callers, (edge) => console.log(`  ${edge.file}`));
  showEdges("Dependencies", trace.callees, (edge) => showMatches(edge.file, edge.imported_as));
  const unresolved = trace.unresolved_callees.map(({ callee }) => callee);
  console.log(`Unresolved (${unresolved.length}): ${unresolved.slice(0, 10).join(", ")}${unresolved.length > 10 ? ", …" : ""}`);
}

try {
  const target = process.argv[2];
  if (target === "--index") {
    const mode = process.argv[3] ?? "build";
    if (process.argv.length > 4 || !["build", "--status", "--clear"].includes(mode)) {
      throw new Error("Usage: npm run diagnostics:index -- [--status|--clear]");
    }
    console.log(navigate(mode, loadSources));
  } else if (process.argv.length !== 3 || !/^(?:[^:]+:)?[^:]+$/.test(target)) {
    throw new Error("Usage: npm run diagnostics:explore -- [file:]symbol");
  } else {
    explore(target);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
