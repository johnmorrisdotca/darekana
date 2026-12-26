import { createSearch } from "@johnmorrisdotca/dokokana";

export type Reading = [kana: string, latin: string, count: number];
export type Name = [kanji: string, readings: Reading[]];
export interface Index {
  groupSize: number;
  names: Name[];
}
export interface Facts {
  characters: { char: string; reading: string | null; meaning: string; source?: "KANJIDIC2" | "Unihan" }[];
  crests: { id: string; ja: string; reading: string; romaji: string; en: string }[];
  total: number;
  people: {
    en?: string;
    ja?: string;
    born: number;
    otherYears?: number[];
    died?: number;
    description: { en?: string; ja?: string };
    links: number;
    url: string;
  }[];
  article?: string;
}

export function count([, readings]: Name) {
  return readings.reduce((sum, reading) => sum + reading[2], 0);
}

function hiragana(query: string) {
  return query.normalize("NFKC").replace(/[ァ-ヶ]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 96));
}

export function nameSearch(index: Index) {
  const order = [...index.names].sort((a, b) => count(b) - count(a));
  const find = createSearch(order, {
    entry: ([text, readings]) => ({
      text,
      reading: [readings.map(([kana]) => kana)],
      latin: readings.map(([, latin]) => latin),
    }),
  });
  const byName = new Map(index.names.map((name, i) => [name[0], { name, group: Math.floor(i / index.groupSize) }]));
  function search(input: string) {
    const query = input.trim().normalize("NFKC");
    const exact = byName.get(query);
    if (exact) return [exact.name];
    const results = find(query);
    const whole = results.filter((result) => result.match === "whole").map((result) => result.item);
    if (!whole.length) return results.map((result) => result.item);
    // The matcher folds long and short vowels together. Kana can distinguish them.
    const kana = hiragana(query);
    const literal = whole.filter(([, readings]) => readings.some(([reading]) => reading === kana));
    if (literal.length) return literal;
    // Keep all spellings, but put a marked long vowel first when the input supplies one.
    const marked = query.toLowerCase().replace(/oh(?=[bcdfgjklmnpqrstvwxyz])|oo/g, "ō");
    if (marked.includes("ō")) {
      const fits = ([, readings]: Name) => readings.some(([, latin]) => latin.toLowerCase() === marked);
      return [...whole.filter(fits), ...whole.filter((name) => !fits(name))];
    }
    return whole;
  }
  return { byName, search };
}
