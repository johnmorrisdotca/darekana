import { gunzipSync } from "node:zlib";
import { readKanji } from "@johnmorrisdotca/jisho";
import { KANJI } from "@johnmorrisdotca/jisho/kanji";
import { source } from "./sources.mjs";

export async function characterMeanings() {
  const dictionary = new Map(readKanji(KANJI).map(({ kanji, meanings }) => [kanji, meanings]));

  // Jisho covers kanji with a school grade. Check the other KANJIDIC2 entries before using Unihan.
  const file = await source("kanjidic2.xml.gz", "https://www.edrdg.org/kanjidic/kanjidic2.xml.gz");
  const xml = gunzipSync(file).toString("utf8");
  const entries = xml.matchAll(/<character>\s*<literal>(.*?)<\/literal>([\s\S]*?)<\/character>/g);
  for (const [, char, entry] of entries) {
    if (dictionary.has(char)) continue;
    // English meanings have no language attribute. Keep empty entries to distinguish missing translations.
    const meanings = Array.from(entry.matchAll(/<meaning>(.*?)<\/meaning>/g), ([, text]) => text.replaceAll("&amp;", "&"));
    dictionary.set(char, meanings);
  }
  if (!xml.trimEnd().endsWith("</kanjidic2>") || dictionary.size === KANJI.rows.length) {
    throw new Error("Incomplete KANJIDIC2 file.");
  }

  return ({ char, reading, meaning }) => {
    // Notes about the number of a radical are not meanings.
    const meanings = dictionary.get(char)?.filter((text) => !/radical \(no/.test(text));
    if (meanings) return { char, reading, meaning: meanings.slice(0, 4).join(", "), source: "KANJIDIC2" };
    if (meaning) return { char, reading, meaning: meaning.split(", ").slice(0, 4).join(", "), source: "Unihan" };
    return { char, reading, meaning: "" };
  };
}
