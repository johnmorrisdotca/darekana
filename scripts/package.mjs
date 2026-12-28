import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const index = readFileSync("data/index.json", "utf8");
const { names, groupSize } = JSON.parse(index);
const groups = [];
rmSync("dist/names", { recursive: true, force: true });
mkdirSync("dist/names", { recursive: true });
for (let group = 0; group < Math.ceil(names.length / groupSize); group++) {
  const data = readFileSync(`data/names/${group}.json`, "utf8");
  writeFileSync(`dist/names/${group}.js`, `export default ${data.trim()};\n`);
  groups.push(`  () => import("./names/${group}.js")`);
}
writeFileSync(
  "dist/data.js",
  `export const index = ${index.trim()};\nexport const groups = [\n${groups.join(",\n")}\n];\n`,
);
cpSync("node_modules/@johnmorrisdotca/nanori/LICENSES/Unicode-3.0.txt", "dist/Unicode-3.0.txt");
