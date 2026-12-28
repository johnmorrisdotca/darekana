import { createSearch } from "@johnmorrisdotca/dokokana";
import type { Name as PublicName, NameFacts } from "./types.js";

type ReadingRow = [kana: string, latin: string, count: number];
export type NameRow = [kanji: string, readings: ReadingRow[]];
export interface Index {
  groupSize: number;
  names: NameRow[];
}
export type Facts = Omit<NameFacts, keyof PublicName>;

export function count([, readings]: NameRow) {
  return readings.reduce((sum, reading) => sum + reading[2], 0);
}

function hiragana(query: string) {
  return query.normalize("NFKC").replace(/[ァ-ヶ]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 96));
}

export function nameSearch(index: Index) {
  const order = [...index.names].sort((a, b) => count(b) - count(a));
  const createFinder = () =>
    createSearch(order, {
      entry: ([text, readings]) => ({
        text,
        reading: [readings.map(([kana]) => kana)],
        latin: readings.map(([, latin]) => latin),
      }),
    });
  let find: ReturnType<typeof createFinder> | undefined;
  const byName = new Map(index.names.map((name, i) => [name[0], { name, group: Math.floor(i / index.groupSize) }]));
  function search(input: string) {
    const query = input.trim().normalize("NFKC");
    const exact = byName.get(query);
    if (exact) return [exact.name];
    find ??= createFinder();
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
      const fits = ([, readings]: NameRow) => readings.some(([, latin]) => latin.toLowerCase() === marked);
      return [...whole.filter(fits), ...whole.filter((name) => !fits(name))];
    }
    return whole;
  }
  return { byName, search, order };
}
