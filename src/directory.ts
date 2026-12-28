import { count, type Facts, type Index, type NameRow, nameSearch } from "./search.js";
import type { Name, NameFacts } from "./types.js";

export type Group = Record<string, Facts>;

function toName(name: NameRow): Name {
  const [kanji, readings] = name;
  const highest = readings[0][2];
  const tie = readings[1]?.[2] === highest;
  return {
    kanji,
    count: count(name),
    readings: readings.map(([kana, latin, count]) => ({
      kana,
      latin,
      count,
      usual: count === highest,
      tied: tie && count === highest,
    })),
  };
}

export function createDirectory(index: Index, loadGroup: (group: number) => Promise<Group>) {
  const { byName, order, search } = nameSearch(index);
  const names = order.map(toName);

  function searchNames(query: string, options: { limit?: number } = {}): Name[] {
    if (typeof query !== "string") throw new TypeError("The query must be a string.");
    if (!options || typeof options !== "object" || Array.isArray(options)) {
      throw new TypeError("The search options must be an object.");
    }
    const { limit } = options;
    if (limit !== undefined && (!Number.isSafeInteger(limit) || limit < 0)) {
      throw new RangeError("The limit must be a non-negative safe integer.");
    }
    if (limit === 0 || !query.trim()) return [];
    return search(query).slice(0, limit).map(toName);
  }

  async function lookUp(name: string): Promise<NameFacts | undefined> {
    if (typeof name !== "string") throw new TypeError("The name must be a string.");
    const kanji = name.trim().normalize("NFKC");
    const entry = byName.get(kanji);
    if (!entry) return undefined;
    const group = await loadGroup(entry.group);
    return { ...toName(entry.name), ...group[kanji] };
  }

  return { names, searchNames, lookUp, byName };
}
