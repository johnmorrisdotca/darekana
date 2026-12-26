import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { text, words } from "../demo/words.js";

it("explains the scope of readings, meanings and crests in English", () => {
  expect(text("en", "counts")).toBe("Counts are of notable people in Wikidata.");
  expect(text("en", "characters")).toBe("What the characters mean");
  expect(text("en", "origin")).toContain("do not tell us where the name comes from");
  expect(text("en", "crests")).toBe("Crests borne by houses of this name");
  expect(text("en", "crestNote")).toContain("may use a different crest or none at all");
  expect(text("en", "people")).toBe("People born before 1868");
});

it("states gaps in English and Japanese", () => {
  expect(text("en", "noCrest")).toBe("No crest is recorded for this name here.");
  expect(text("ja", "noCrest")).toBe("ここにはこの名字の家紋の記録がありません。");
  expect(text("ja", "people")).toBe("1868年より前に生まれた人");
  for (const key of ["noMeaning", "noPeople", "noArticle", "noDescription", "noLatin", "noJapanese"] as const) {
    expect(text("en", key)).toMatch(/^No /);
    expect(text("ja", key)).toMatch(/ません。$/);
  }
});

it("lists every Japanese page string with its English in the review table", () => {
  const review = readFileSync("docs/strings-ja.md", "utf8");
  for (const [en, ja] of Object.values(words)) {
    expect(review).toContain(`| ${ja} | ${en} |`);
    expect(en.match(/\{\w+\}/g)?.sort()).toEqual(ja.match(/\{\w+\}/g)?.sort());
  }
});

it("credits each source alongside the facts and links to it over HTTPS", () => {
  const page = readFileSync("demo/view.ts", "utf8");
  expect(page).toContain('panel("readings", "Nanori")');
  expect(page).toContain('panel("characters", "Unihan")');
  expect(page).toContain('panel("crests", "Kamon Crests")');
  expect(page).toContain('panel("people", "Wikidata")');
  const links = page.match(/https?:\/\/[^"]+/g) ?? [];
  expect(links).toHaveLength(4);
  for (const link of links) expect(new URL(link).protocol).toBe("https:");
});
