import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { text, words } from "../demo/words.js";

it("explains the scope of readings, meanings and crests in English", () => {
  expect(text("en", "counts")).toContain("notable people born in 1868 or later");
  expect(text("en", "counts")).toContain("recorded in kana on Wikidata");
  expect(text("en", "counts")).toContain("born before 1868");
  expect(text("ja", "counts")).toContain("1868年以降");
  expect(text("ja", "counts")).toContain("1868年より前");
  expect(text("en", "characters")).toBe("What the characters mean");
  expect(text("en", "origin")).toContain("do not tell us where the name comes from");
  expect(text("en", "crests")).toBe("Crests borne by houses of this name");
  expect(text("en", "crestNote")).toContain("may use a different crest or none at all");
  expect(text("en", "people")).toBe("People born before 1868");
});

it("states gaps in English and Japanese", () => {
  expect(text("en", "missing")).toBe("No name found. Try another spelling.");
  expect(text("ja", "missing")).toBe("名字が見つかりませんでした。別の表記でお試しください。");
  expect(text("en", "noCrest")).toBe("No crest is recorded for this name here.");
  expect(text("ja", "noCrest")).toBe("この名字の家が使った家紋の記録は、ここにはありません。");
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
  expect(page).toContain('panel("characters", "KANJIDIC2")');
  expect(page).toContain('part.source === "Unihan"');
  expect(page).toContain('panel("crests", "Kamon Crests")');
  expect(page).toContain('panel("people", "Wikidata")');
  const links = page.match(/https?:\/\/[^"]+/g) ?? [];
  expect(links).toContain("https://www.edrdg.org/wiki/KANJIDIC_Project.html");
  expect(links).toContain("https://www.edrdg.org/edrdg/licence.html");
  expect(links).toContain("https://creativecommons.org/licenses/by-sa/4.0/");
  expect(links).toHaveLength(7);
  for (const link of links) expect(new URL(link).protocol).toBe("https:");
});
