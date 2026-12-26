import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { build } from "esbuild";

rmSync("site", { recursive: true, force: true });
mkdirSync("site/crests", { recursive: true });
mkdirSync("site/data");
for (const file of ["index.html", "demo.css"]) cpSync(`demo/${file}`, `site/${file}`);
for (const file of ["index.json", "names"]) cpSync(`data/${file}`, `site/data/${file}`, { recursive: true });
const packages = "node_modules/@johnmorrisdotca/";
const ids = new Set();
for (const file of readdirSync("data/names")) {
  const group = JSON.parse(readFileSync(`data/names/${file}`, "utf8"));
  for (const name of Object.values(group)) {
    for (const crest of name.crests) ids.add(crest.id);
  }
}
for (const id of ids) {
  const source = import.meta.resolve(`@johnmorrisdotca/kamon-crests/svg/${id}.svg`);
  cpSync(new URL(source), `site/crests/${id}.svg`);
}
const licence = (path) => readFileSync(path, "utf8").trim();
const notices = [licence("NOTICE.md"), licence("LICENSE"), licence(`${packages}nanori/LICENSES/Unicode-3.0.txt`)];
writeFileSync("site/licences.txt", `${notices.join("\n\n")}\n`);
await build({
  entryPoints: ["demo/demo.ts"],
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  charset: "utf8",
  outdir: "site",
  logLevel: "warning",
});
