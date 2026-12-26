import { readdirSync, readFileSync } from "node:fs";
import { isCrestId } from "@johnmorrisdotca/kamon-crests";
import { MANIFEST } from "@johnmorrisdotca/kamon-crests/manifest";
import { getStats } from "@johnmorrisdotca/nanori/full";
import { findNames } from "@johnmorrisdotca/nanori/tags";
import { expect, it } from "vitest";
import type { Facts, Index } from "../demo/search.js";

const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));
const index: Index = read("data/index.json");
const groups: Record<string, Facts>[] = Array.from(
  { length: Math.ceil(index.names.length / index.groupSize) },
  (_, i) => read(`data/names/${i}.json`),
);
const facts = index.names.map(([name], i) => groups[Math.floor(i / index.groupSize)][name]);

it("keeps each Nanori spelling and reading once, most common first", () => {
  const names = findNames("surnames", { limit: getStats().surnames });
  expect(index.names.length).toBe(new Set(names.map((n) => n.kanji)).size);
  expect(index.names.flatMap(([, readings]) => readings).length).toBe(names.length);
  const byName = new Map(index.names);
  for (const { kanji, hiragana, romaji, count } of names) {
    expect(byName.get(kanji)).toContainEqual([hiragana, romaji, count]);
  }
  for (const [name, readings] of index.names) {
    expect(readings.length, name).toBeGreaterThan(0);
    expect(readings.every((r, i) => r[0] && r[1] && r[2] > 0 && (!i || r[2] <= readings[i - 1][2]))).toBe(true);
  }
});

it("loads the right character records for every name", () => {
  expect(groups.flatMap((group) => Object.keys(group))).toEqual(index.names.map(([name]) => name));
  for (const [i, [name]] of index.names.entries()) {
    expect(facts[i].characters.map((part) => part.char).join("")).toBe(name);
  }
});

it("uses only recorded associations with valid Kamon Crests ids", () => {
  const crestList = new Map(MANIFEST.map((crest) => [crest.id, crest]));
  const crests = facts.flatMap((f) => f.crests);
  expect(crests.length).toBeGreaterThan(0);
  for (const [i, { crests }] of facts.entries()) {
    for (const { id } of crests) {
      expect(isCrestId(id)).toBe(true);
      expect(crestList.get(id)?.families.some((house) => house.ja === index.names[i][0])).toBe(true);
    }
  }
});

it("shows up to 12 distinct people per name, most widely covered first, all born before 1868", () => {
  expect(facts.some((f) => f.total > 12)).toBe(true);
  const later = new Set(
    read("data/raw/later-dates.json").results.bindings.map((r: { person: { value: string } }) =>
      r.person.value.split("/").at(-1),
    ),
  );
  for (const { people, total } of facts) {
    expect(people.length).toBe(Math.min(12, total));
    expect(new Set(people.map((p) => p.url)).size).toBe(people.length);
    for (const [i, p] of people.entries()) {
      expect([p.born, ...(p.otherYears ?? [])].every((y) => Number.isInteger(y) && y > 0 && y < 1868)).toBe(true);
      expect(p.links).toBeLessThanOrEqual(i ? people[i - 1].links : Infinity);
      expect(p.url).toMatch(/^https:\/\/www\.wikidata\.org\/wiki\/Q\d+$/);
      expect(later.has(p.url.split("/").at(-1))).toBe(false);
      expect(p.en || p.ja).toBeTruthy();
    }
  }
});

it("links only to verified Japanese Wikipedia surname articles over HTTPS", () => {
  const titles = new Set<string>();
  for (const file of readdirSync("data/raw")) {
    if (/^(pages-[0-9]|articles-\d+)\.json$/.test(file)) {
      const pages = read(`data/raw/${file}`).query.pages;
      for (const page of pages) {
        if (!page.missing && !page.redirect && !Object.hasOwn(page.pageprops ?? {}, "disambiguation"))
          titles.add(page.title);
      }
    }
  }
  expect(facts.some((f) => f.article)).toBe(true);
  for (const [i, { article }] of facts.entries()) {
    if (!article) continue;
    const url = new URL(article);
    expect(url.origin).toBe("https://ja.wikipedia.org");
    const title = decodeURIComponent(url.pathname.slice(6)).replace("_", " ");
    expect(titles.has(title)).toBe(true);
    expect([`${index.names[i][0]}氏`, `${index.names[i][0]} (姓)`]).toContain(title);
  }
});
