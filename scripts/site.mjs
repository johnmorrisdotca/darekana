import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import process from "node:process";
import {
  FAMILY_SCRIPT,
  familyFooter,
  familyHead,
  familyHeader,
  familyUnreviewed,
  withFamilyTabs,
} from "@johnmorrisdotca/kazoku-ui/family-template";
import { build } from "esbuild";

rmSync("site", { recursive: true, force: true });
mkdirSync("site/crests", { recursive: true });
mkdirSync("site/data");
cpSync("demo/demo.css", "site/demo.css");
const id = "darekana";
const cards = process.env.FAMILY_CARDS;
const parts = {
  head: familyHead({
    id,
    title: "Darekana · Japanese family names",
    description:
      "Look up a Japanese family name by its spelling. See its readings, character meanings, crests and historical bearers.",
  }),
  header: familyHeader({ id }),
  unreviewed: familyUnreviewed({ id }),
  footer: familyFooter({
    id,
    credits: "Readings from Nanori. Character meanings from KANJIDIC2 and, where marked, Unihan.",
    creditsJa: "読み方はNanori、漢字の意味はKANJIDIC2によるものです。Unihanを使った箇所には出典を表示しています。",
    creditsHref: "licences.txt",
    cards,
  }),
  script: `<script>${FAMILY_SCRIPT}</script>`,
};
writeFileSync(
  "site/index.html",
  withFamilyTabs(
    readFileSync("demo/index.html", "utf8").replace(/<!--family:([a-z]+)-->/g, (whole, key) => parts[key] ?? whole),
    { id, docs: null, cards },
  ),
);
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
