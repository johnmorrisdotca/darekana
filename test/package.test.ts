import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { lookUp, names, searchNames } from "@johnmorrisdotca/darekana";
import { assert, describe, expect, it } from "vitest";
import { createDirectory } from "../src/directory.js";
import type { Index } from "../src/search.js";

const index: Index = JSON.parse(readFileSync("data/index.json", "utf8"));

describe("The name list", () => {
  it("includes every spelling and reading with its count, most common first", () => {
    const byName = new Map(names.map((name) => [name.kanji, name]));
    expect(names.length).toBe(index.names.length);
    expect(byName.size).toBe(index.names.length);
    for (const [kanji, readings] of index.names) {
      const name = byName.get(kanji);
      assert.isDefined(name);
      expect(name.readings.map(({ kana, latin, count }) => [kana, latin, count])).toEqual(readings);
      expect(name.count).toBe(readings.reduce((sum, reading) => sum + reading[2], 0));
    }
    expect(names.every((name, i) => i === 0 || names[i - 1].count >= name.count)).toBe(true);
  });

  it("marks every usual reading and only the ties for first", () => {
    expect(searchNames("柚木")[0].readings).toEqual([
      { kana: "ゆずき", latin: "Yuzuki", count: 10, usual: true, tied: true },
      { kana: "ゆのき", latin: "Yunoki", count: 10, usual: true, tied: true },
      { kana: "ゆき", latin: "Yuki", count: 3, usual: false, tied: false },
    ]);
  });
});

describe("searchNames", () => {
  it("finds spellings by kanji, kana and Latin letters, then applies the limit", () => {
    expect(searchNames("  大野  ").map((name) => name.kanji)).toEqual(["大野"]);
    expect(searchNames("ｵｵﾉ").map((name) => name.kanji)).toEqual(["大野", "多"]);
    expect(searchNames("Ono").map((name) => name.kanji)).toEqual(["小野", "大野", "尾野", "多"]);
    expect(searchNames("Ohno", { limit: 1 })[0].kanji).toBe("大野");
    expect(searchNames("Ono", { limit: 0 })).toEqual([]);
    expect(searchNames(" ")).toEqual([]);
    expect(searchNames("Smith")).toEqual([]);
  });

  it("explains invalid queries, options and limits", () => {
    expect(() => searchNames(1 as never)).toThrow("The query must be a string.");
    for (const options of [null, [], "two"]) {
      expect(() => searchNames("Ono", options as never)).toThrow("The search options must be an object.");
    }
    for (const limit of [-1, 1.5, NaN, Infinity, "1", null]) {
      expect(() => searchNames("Ono", { limit: limit as number })).toThrow(
        "The limit must be a non-negative safe integer.",
      );
    }
  });
});

describe("lookUp", () => {
  it("returns the saved facts with the named readings for one spelling", async () => {
    const facts = await lookUp("  佐藤  ");
    expect(facts).toMatchObject({
      kanji: "佐藤",
      count: 1670,
      readings: [{ kana: "さとう", latin: "Satō", count: 1670, usual: true, tied: false }],
      characters: [
        { char: "佐", reading: "さ", meaning: "assistant, help", source: "KANJIDIC2" },
        { char: "藤", reading: "とう", meaning: "wisteria", source: "KANJIDIC2" },
      ],
      total: 34,
      article: "https://ja.wikipedia.org/wiki/%E4%BD%90%E8%97%A4%E6%B0%8F",
    });
    expect(facts?.crests[0]).toEqual({
      id: "sagari-fuji",
      en: "Hanging wisteria",
      ja: "下がり藤",
      reading: "さがりふじ",
      romaji: "sagari-fuji",
    });
    expect(facts?.people).toHaveLength(12);
    expect(facts?.people[0]).toMatchObject({ born: 1769, url: "https://www.wikidata.org/wiki/Q5368242" });
    expect((await lookUp("柚木"))?.article).toBeUndefined();
    expect(await lookUp("Sato")).toBeUndefined();
    expect(await lookUp("")).toBeUndefined();
    await expect(lookUp(null as never)).rejects.toThrow("The name must be a string.");
  });

  it("loads only the requested groups at the boundaries of the index", async () => {
    const loaded: number[] = [];
    const directory = createDirectory(index, async (group) => {
      loaded.push(group);
      return JSON.parse(readFileSync(`data/names/${group}.json`, "utf8"));
    });
    directory.searchNames("Ono");
    await directory.lookUp("Smith");
    expect(loaded).toEqual([]);
    for (const i of [31, 32, index.names.length - 1]) {
      const spelling = index.names[i][0];
      expect(await lookUp(spelling)).toEqual(await directory.lookUp(spelling));
    }
    expect(loaded).toEqual([0, 1, 262]);
  });
});

const readme = readFileSync("README.md", "utf8");
const examples = [...readme.matchAll(/```js\n([\s\S]*?)\n```\n\n```text\n([\s\S]*?)\n```/g)];
it("checks the output of every JavaScript example in the README", () => {
  expect(examples.length).toBe(readme.match(/^```js$/gm)?.length);
  expect(examples.length).toBeGreaterThan(0);
  for (const [, code, output] of examples) {
    const result = execFileSync(process.execPath, ["--input-type=module", "-e", code], { encoding: "utf8" });
    expect(result.trimEnd()).toBe(output);
  }
});

it("packs only the public files, with a module for every group", () => {
  const cache = mkdtempSync(join(tmpdir(), "darekana-pack-"));
  let result: string;
  try {
    result = execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
      encoding: "utf8",
      env: { ...process.env, npm_config_cache: cache, npm_config_offline: "true" },
    });
  } finally {
    rmSync(cache, { recursive: true, force: true });
  }
  const [pack] = JSON.parse(result);
  const files = pack.files.map(({ path }: { path: string }) => path);
  const groups = Array.from(
    { length: Math.ceil(index.names.length / index.groupSize) },
    (_, i) => `dist/names/${i}.js`,
  );
  expect(files.sort()).toEqual(
    [
      "CHANGELOG.md",
      "LICENSE",
      "NOTICE.md",
      "README.md",
      "package.json",
      "dist/Unicode-3.0.txt",
      "dist/data.js",
      ...["index", "directory", "search", "types"].flatMap((file) => [`dist/${file}.js`, `dist/${file}.d.ts`]),
      ...groups,
    ].sort(),
  );
  expect(pack.size).toBeLessThan(750_000);
  expect(pack.unpackedSize).toBeLessThan(4_000_000);
});
