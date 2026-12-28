/** A reading and its count of notable people. All readings tied for first have both flags set.
 * @example
 * const reading: Reading = { kana: "さとう", latin: "Satō", count: 1670, usual: true, tied: false }
 */
export interface Reading {
  kana: string;
  latin: string;
  count: number;
  usual: boolean;
  tied: boolean;
}

/** One spelling with its readings in descending count order. The count sums all its readings.
 * @example
 * const name: Name = names[0]
 * console.log(name.kanji) // 佐藤
 */
export interface Name {
  kanji: string;
  readings: Reading[];
  count: number;
}

/** A character in the name. A null reading means the reading belongs to the name as a whole.
 * The source identifies the dictionary for the English meaning, which can be empty.
 * @example
 * const character: Character = (await lookUp("佐藤"))!.characters[1]
 * console.log(character.meaning) // wisteria
 */
export interface Character {
  char: string;
  reading: string | null;
  meaning: string;
  source?: "KANJIDIC2" | "Unihan";
}

/** A crest recorded for a house of this name, with its Japanese and English names and readings.
 * @example
 * const crest: Crest = (await lookUp("徳川"))!.crests[0]
 * console.log(crest.id) // mitsuba-aoi
 */
export interface Crest {
  id: string;
  ja: string;
  reading: string;
  romaji: string;
  en: string;
}

/** A person born before 1868. The URL points to Wikidata and links counts Wikimedia sites.
 * @example
 * const person: Person = (await lookUp("徳川"))!.people[0]
 * console.log(person.url) // https://www.wikidata.org/wiki/Q171977
 */
export interface Person {
  en?: string;
  ja?: string;
  born: number;
  otherYears?: number[];
  died?: number;
  description: { en?: string; ja?: string };
  links: number;
  url: string;
}

/** One spelling and its records. Total counts all matching historical people.
 * People lists up to twelve, most site links first. Article links to Japanese Wikipedia when available.
 * @example
 * const facts: NameFacts | undefined = await lookUp("佐藤")
 * console.log(facts?.total) // 34
 */
export interface NameFacts extends Name {
  characters: Character[];
  crests: Crest[];
  people: Person[];
  total: number;
  article?: string;
}
