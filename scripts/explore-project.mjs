import { relative } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

export class SelectionError extends Error {}

function pathOf(file) {
  return relative(process.cwd(), file.fileName);
}

// Keep module resolution and reference search inside Fallow's file inventory.
function languageService(sources) {
  const ts = require("typescript");
  const files = [...sources.keys()];
  const settings = {
    allowJs: true,
    noLib: true,
    types: [],
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.Preserve,
  };
  return ts.createLanguageService({
    getCompilationSettings: () => settings,
    getScriptFileNames: () => files,
    getScriptVersion: () => "0",
    getCurrentDirectory: process.cwd,
    getDefaultLibFileName: ts.getDefaultLibFileName,
    fileExists: (path) => sources.has(relative(process.cwd(), path)),
    readFile: (path) => sources.get(relative(process.cwd(), path)),
    getScriptSnapshot(path) {
      const text = sources.get(relative(process.cwd(), path));
      return text === undefined ? undefined : ts.ScriptSnapshot.fromString(text);
    },
  });
}

function declarations(program) {
  const ts = require("typescript");
  const checker = program.getTypeChecker();
  const entries = [];
  const barrels = new Map();
  for (const file of program.getSourceFiles()) {
    const module = checker.getSymbolAtLocation(file);
    const exports = module ? checker.getExportsOfModule(module) : [];
    for (const symbol of exports) {
      const declaration = symbol.declarations?.[0];
      if (!declaration) continue;
      if (!barrels.has(symbol)) barrels.set(symbol, []);
      const via = barrels.get(symbol);
      if (declaration.getSourceFile() !== file) {
        via.push(pathOf(file));
        continue;
      }
      const node =
        declaration.name ?? declaration.getChildren().find((child) => child.kind === ts.SyntaxKind.DefaultKeyword) ?? declaration;
      entries.push({ file, name: symbol.name, node, exported: true, via });
    }
    function visit(node) {
      if (
        ts.isFunctionDeclaration(node) ||
        ts.isVariableDeclaration(node) ||
        ts.isClassDeclaration(node) ||
        ts.isInterfaceDeclaration(node) ||
        ts.isTypeAliasDeclaration(node) ||
        ts.isEnumDeclaration(node) ||
        ts.isMethodDeclaration(node)
      ) {
        if (node.name && ts.isIdentifier(node.name) && !exports.includes(checker.getSymbolAtLocation(node.name))) {
          entries.push({ file, name: node.name.text, node: node.name, exported: false });
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(file);
  }
  return entries.map(({ file, name, node, exported, via }) => {
    const start = node.getStart();
    const { line, character } = file.getLineAndCharacterOfPosition(start);
    return { file: pathOf(file), name, exported, via: via?.sort(), start, line, character };
  });
}

function location({ line, character }) {
  return `@${line + 1},${character + 1}`;
}

function choices(entries) {
  const counts = Map.groupBy(entries, (entry) => `${entry.file}:${entry.name}`);
  const targets = entries.slice(0, 10).map((entry) => {
    const key = `${entry.file}:${entry.name}`;
    return counts.get(key).length > 1 ? key + location(entry) : key;
  });
  if (entries.length > 10) targets.push(`… ${entries.length - 10} more`);
  return targets.join("\n  ");
}

function partial(entries, name) {
  const text = name.toLowerCase();
  function rank(entry) {
    const value = entry.name.toLowerCase();
    if (value === text) return 0;
    return value.startsWith(text) ? 1 : 2;
  }
  return entries
    .filter((entry) => entry.name.toLowerCase().includes(text))
    .sort(
      (a, b) =>
        rank(a) - rank(b) || Number(b.exported) - Number(a.exported) || a.name.localeCompare(b.name) || a.file.localeCompare(b.file),
    );
}

function parseTarget(target) {
  const [path, query] = target.includes(":") ? target.split(":") : [undefined, target];
  const position = query.match(/@\d+,\d+$/)?.[0];
  const name = position ? query.slice(0, -position.length) : query;
  const file = path && relative(process.cwd(), path);
  return { target, file, name, position };
}

function select(entries, { target, file, name, position }) {
  const scope = file !== undefined ? entries.filter((entry) => entry.file === file || entry.via?.includes(file)) : entries;
  const exact = scope.filter((entry) => entry.name === name && (!position || location(entry) === position));
  const exported = exact.filter((entry) => entry.exported);
  const matches = exported.length ? exported : exact;
  if (!matches.length) {
    const related = position ? [] : partial(scope, name);
    if (related.length) return { suggestions: choices(related) };
    throw new SelectionError(`Symbol not found: ${target}`);
  }
  if (matches.length > 1) {
    matches.sort((a, b) => a.file.localeCompare(b.file));
    throw new SelectionError(`Multiple matches. Retry with a qualified symbol:\n  ${choices(matches)}`);
  }
  return matches[0];
}

function referenceLines(service, entry) {
  const program = service.getProgram();
  const groups = service.findReferences(entry.file, entry.start) ?? [];
  const lines = new Map();
  for (const group of groups) {
    for (const ref of group.references) {
      const file = program.getSourceFile(ref.fileName);
      const { line } = file.getLineAndCharacterOfPosition(ref.textSpan.start);
      const path = pathOf(file);
      if (!lines.has(path)) lines.set(path, new Set());
      lines.get(path).add(line);
    }
  }
  return [...lines].map(([file, indexes]) => [file, [...indexes]]);
}

export function lookup(sources, target, index) {
  let service;
  const compiler = () => (service ??= languageService(sources));
  try {
    const collect = () => declarations(compiler().getProgram());
    const query = target && parseTarget(target);
    const entries = index ? index.declarations(collect, query) : collect();
    if (!target) return index.status();
    const entry = select(entries, query);
    if (entry.suggestions) return entry;
    const compute = () => referenceLines(compiler(), entry);
    const lines = index ? index.references(entry, compute) : compute();
    return { ...entry, references: new Map(lines.map(([file, indexes]) => [file, new Set(indexes)])) };
  } finally {
    service?.dispose();
  }
}
