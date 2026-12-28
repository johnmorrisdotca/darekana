import { groups, index } from "./data.js";
import { createDirectory } from "./directory.js";
import type { Name, NameFacts } from "./types.js";

export type { Character, Crest, Name, NameFacts, Person, Reading } from "./types.js";

const directory = createDirectory(index, async (group) => (await groups[group]()).default);

/** All spellings in descending count order. Treat the list and its entries as read-only.
 * @example
 * console.log(names.length) // 8407
 */
export const names: Name[] = directory.names;

/** Search by kanji, kana or Latin letters. The optional limit caps the number of results.
 * @example
 * console.log(searchNames("Ono", { limit: 1 })[0].kanji) // 小野
 */
export const searchNames: (query: string, options?: { limit?: number }) => Name[] = directory.searchNames;

/** Load the records for one spelling. An unknown spelling returns undefined.
 * @example
 * console.log((await lookUp("佐藤"))?.readings[0].kana) // さとう
 */
export const lookUp: (name: string) => Promise<NameFacts | undefined> = directory.lookUp;
