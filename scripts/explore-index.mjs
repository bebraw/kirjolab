import { createHash } from "node:crypto";
import { lstatSync, mkdirSync, readFileSync, unlinkSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { lookup, SelectionError } from "./explore-project.mjs";

const filename = ".fallow/navigation.sqlite";

function present() {
  const dir = lstatSync(".fallow", { throwIfNoEntry: false });
  if (!dir) return false;
  if (!dir.isDirectory()) throw new Error("Expected a local .fallow directory");
  const file = lstatSync(filename, { throwIfNoEntry: false });
  if (!file) return false;
  if (!file.isFile() || file.nlink !== 1) throw new Error(`Unsafe index path: ${filename}`);
  return true;
}

function fingerprint(sources) {
  const hash = createHash("sha256").update(`navigation-v1:${process.version}`);
  hash.update(readFileSync(new URL("../package-lock.json", import.meta.url)));
  hash.update(readFileSync(new URL("./explore-project.mjs", import.meta.url)));
  for (const [file, text] of sources) hash.update(JSON.stringify([file, text]));
  return hash.digest("hex");
}

function storage(db, sources) {
  const digest = fingerprint(sources);
  const current = () => db.prepare("SELECT digest FROM project").get()?.digest === digest;
  const lengths = new Map();
  function checkLocation(file, line) {
    if (!lengths.has(file)) lengths.set(file, sources.get(file)?.split("\n").length ?? 0);
    if (!Number.isInteger(line) || line < 0 || line >= lengths.get(file)) {
      throw new Error("Invalid navigation index location");
    }
  }
  return {
    status() {
      if (db.prepare("PRAGMA quick_check(1)").get().quick_check !== "ok") throw new Error("Navigation index is damaged");
      const { count } = db.prepare("SELECT count(*) AS count FROM lookups").get();
      const total = db.prepare("SELECT count(*) AS total FROM declarations").get().total;
      return `Navigation index: ${current() ? "current" : "stale"}; ${sources.size} files, ${total} declarations, ${count} cached reference sets`;
    },
    declarations(compute, query) {
      if (!current()) {
        const entries = compute();
        db.exec("DELETE FROM lookups; DELETE FROM declarations; DELETE FROM project");
        db.prepare("INSERT INTO project VALUES (?)").run(digest);
        const insert = db.prepare("INSERT INTO declarations VALUES (?, ?, ?)");
        for (const entry of entries) insert.run(entry.name, entry.name.toLowerCase(), JSON.stringify(entry));
        return entries;
      }
      if (!query) return [];
      let rows = db.prepare("SELECT payload FROM declarations WHERE name = ?").all(query.name);
      if (!rows.length || query.file !== undefined) {
        rows = db.prepare("SELECT payload FROM declarations WHERE instr(folded, ?) > 0").all(query.name.toLowerCase());
      }
      return rows.map(({ payload }) => {
        const entry = JSON.parse(payload);
        checkLocation(entry.file, entry.line);
        return entry;
      });
    },
    references(entry, compute) {
      const key = JSON.stringify([entry.file, entry.start]);
      const hit = db.prepare("SELECT locations FROM lookups WHERE id = ?").get(key);
      if (hit) {
        const lines = JSON.parse(hit.locations);
        for (const [file, indexes] of lines) {
          for (const line of indexes) checkLocation(file, line);
        }
        return lines;
      }
      const lines = compute();
      db.prepare("INSERT INTO lookups VALUES (?, ?)").run(key, JSON.stringify(lines));
      return lines;
    },
  };
}

function indexed(mode, sources, target, exists) {
  const readOnly = mode === "--status";
  if (!exists) mkdirSync(".fallow", { recursive: true });
  const db = new DatabaseSync(filename, { readOnly, timeout: 100 });
  try {
    db.exec("PRAGMA trusted_schema = OFF");
    db.exec(readOnly ? "BEGIN" : "BEGIN IMMEDIATE");
    if (!exists) {
      db.exec(`
        CREATE TABLE project(digest TEXT);
        CREATE TABLE declarations(name TEXT, folded TEXT, payload TEXT);
        CREATE INDEX by_name ON declarations(name);
        CREATE TABLE lookups(id TEXT PRIMARY KEY, locations TEXT);
      `);
    }
    const index = storage(db, sources);
    const result = readOnly ? index.status() : lookup(sources, target, index);
    db.exec("COMMIT");
    return result;
  } catch (error) {
    // A missing or ambiguous symbol is still a valid result of refreshing the inventory.
    if (error instanceof SelectionError) db.exec("COMMIT");
    throw error;
  } finally {
    db.close();
  }
}

export function navigate(mode, load, target) {
  let sources;
  try {
    const exists = present();
    if (mode === "--clear") {
      if (exists) unlinkSync(filename);
      return exists ? "Navigation index cleared" : "Navigation index absent";
    }
    if (!exists && mode === "--status") return "Navigation index absent";
    sources = load();
    if (exists || mode === "build") return indexed(mode, sources, target, exists);
  } catch (error) {
    if (mode !== "explore" || error instanceof SelectionError) throw error;
    console.error(`Navigation index unavailable; using live lookup: ${error.message}`);
  }
  return lookup(sources ?? load(), target);
}
