import { mkdir, writeFile } from "node:fs/promises";
import { MANIFEST } from "@johnmorrisdotca/kamon-crests/manifest";
import { getStats } from "@johnmorrisdotca/nanori/full";
import { findNames } from "@johnmorrisdotca/nanori/tags";
import { articles } from "./articles.mjs";
import { characterMeanings } from "./meanings.mjs";
import { peopleByName } from "./people.mjs";

const groupSize = 32;
const directory = "data/names";
await mkdir("data/raw", { recursive: true });
const character = await characterMeanings();
const names = new Map();
const readings = findNames("surnames", { limit: getStats().surnames });
for (const { kanji, hiragana, romaji, count, parts } of readings) {
  if (!names.has(kanji)) {
    names.set(kanji, {
      readings: [],
      characters: parts.map(character),
      crests: [],
    });
  }
  names.get(kanji).readings.push([hiragana, romaji, count]);
}

for (const crest of MANIFEST) {
  for (const house of crest.families) {
    const name = names.get(house.ja);
    if (name) name.crests.push({ id: crest.id, ...crest.name });
  }
}

function article(name, titles) {
  const title = [`${name} (姓)`, `${name}氏`].find((title) => titles.has(title));
  if (title) return `https://ja.wikipedia.org/wiki/${encodeURIComponent(title.replace(" ", "_"))}`;
}

const people = await peopleByName(names);
const titles = await articles([...names.keys()]);
const index = [];
const groups = [];
for (const [name, facts] of names) {
  const entries = people.get(name) ?? [];
  const group = Math.floor(index.length / groupSize);
  groups[group] ??= {};
  groups[group][name] = {
    characters: facts.characters,
    crests: facts.crests,
    total: entries.length,
    people: entries.slice(0, 12),
    article: article(name, titles),
  };
  index.push([name, facts.readings]);
}

await mkdir(directory, { recursive: true });
for (const [group, data] of groups.entries()) {
  await writeFile(`${directory}/${group}.json`, JSON.stringify(data));
}
await writeFile("data/index.json", JSON.stringify({ groupSize, names: index }));
console.log(names.size, "names,", readings.length, "readings,", people.size, "names with historical bearers");
console.log(groups.length, "files,", titles.size, "article titles checked");
