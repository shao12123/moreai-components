import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const skip = new Set([
  path.normalize("tokens/tokens.css"),
  path.normalize("assets/moreai-face.svg"),
]);
const exts = new Set([".css", ".html", ".js", ".mjs"]);
const hex = /#[0-9a-fA-F]{3,8}\b/;

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name === ".git" || entry.name === "_site" || entry.name === "node_modules" || entry.name === "dist") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}

const hits = [];
for (const file of await walk(root)) {
  const rel = path.relative(root, file);
  if (skip.has(path.normalize(rel))) continue;
  if (!exts.has(path.extname(file))) continue;
  const text = await readFile(file, "utf8");
  text.split("\n").forEach((line, index) => {
    if (hex.test(line)) hits.push(`${rel}:${index + 1}: ${line.trim()}`);
  });
}

if (hits.length) {
  console.error("色值只能写在 tokens/tokens.css：\n" + hits.join("\n"));
  process.exit(1);
}

console.log("color check ok");
