import { count, type Facts, type Name } from "./search.js";
import { type Key, type Language, text } from "./words.js";

export function node<K extends keyof HTMLElementTagNameMap>(tag: K, value = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = value;
  element.className = className;
  return element;
}

function japanese(value: string, className = "") {
  const element = node("span", value, className);
  element.lang = "ja";
  return element;
}

function link(label: string, url: string) {
  const a = node("a", label);
  a.href = url;
  return a;
}

const sources = {
  Nanori: "https://www.npmjs.com/package/@johnmorrisdotca/nanori",
  KANJIDIC2: "https://www.edrdg.org/wiki/KANJIDIC_Project.html",
  EDRDG: "https://www.edrdg.org/edrdg/licence.html",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  Unihan: "https://www.unicode.org/reports/tr38/",
  "Kamon Crests": "https://www.npmjs.com/package/@johnmorrisdotca/kamon-crests",
  Wikidata: "https://www.wikidata.org/",
};

export function choice(name: Name) {
  const [kanji, readings] = name;
  const item = node("div");
  item.role = "option";
  item.append(
    japanese(kanji, "kanji"),
    node("span", readings.map((r) => r[1]).join(" / ")),
    japanese(readings.map((r) => r[0]).join(" / ")),
    node("span", count(name).toLocaleString(), "number"),
  );
  return item;
}

export function show(name: Name, facts: Facts, lang: Language) {
  const say = (key: Key) => text(lang, key);
  const [kanji, readings] = name;
  function panel(heading: Key, source: keyof typeof sources) {
    const section = node("section");
    const top = node("div", "", "heading");
    top.append(node("h3", say(heading)), link(source, sources[source]));
    section.append(top);
    return section;
  }

  const identity = panel("readings", "Nanori");
  const title = node("h2");
  title.append(japanese(kanji, "kanji"), node("span", readings[0][1]));
  identity.prepend(title);
  const list = node("ul", "", "readings");
  const tied = readings[1]?.[2] === readings[0][2];
  for (const [kana, latin, number] of readings) {
    const row = node("li");
    row.append(japanese(kana), node("span", latin));
    if (number === readings[0][2]) row.append(node("span", say(tied ? "tied" : "usual"), "usual"));
    row.append(node("span", number.toLocaleString(), "number"));
    list.append(row);
  }
  identity.append(list, node("p", say("counts"), "note"));

  const characters = panel("characters", "KANJIDIC2");
  const definitions = node("ul", "", "characters");
  for (const part of facts.characters) {
    const row = node("li");
    const gloss = part.meaning || say(part.char === "々" ? "repeat" : "noMeaning");
    const meaning = node("span", gloss);
    if (part.source === "Unihan") meaning.append(" (", link("Unihan", sources.Unihan), ")");
    row.append(japanese(part.char, "kanji"), japanese(part.reading ?? ""), meaning);
    definitions.append(row);
  }
  characters.append(definitions);
  if (facts.characters.some((part) => !part.reading)) characters.append(node("p", say("whole"), "note"));
  characters.append(node("p", say("origin"), "note"));
  const credit = node("p", say("kanjiCredit"), "note");
  credit.append(" ", link(say("terms"), sources.EDRDG), " · ", link("CC BY-SA 4.0", sources["CC BY-SA 4.0"]));
  characters.append(credit);

  const crests = panel("crests", "Kamon Crests");
  if (facts.crests.length) {
    const drawings = node("ul", "", "crests");
    for (const crest of facts.crests) {
      const row = node("li");
      const image = node("span", "", "crest");
      image.style.maskImage = `url("crests/${crest.id}.svg")`;
      image.setAttribute("aria-hidden", "true");
      row.append(image, japanese(crest.ja), japanese(crest.reading, "kana"), node("span", crest.en));
      drawings.append(row);
    }
    crests.append(drawings, node("p", say("crestNote"), "note"));
  } else {
    crests.append(node("p", say("noCrest"), "note"));
  }

  const people = panel("people", "Wikidata");
  const { total } = facts;
  if (total) {
    const summary = total === 1 ? say("one") : say(total > facts.people.length ? "shown" : "listed");
    people.append(
      node("p", summary.replace("{shown}", String(facts.people.length)).replace("{total}", String(total)), "note"),
    );
    const rows = node("ul", "", "people");
    rows.setAttribute("aria-label", say("people"));
    for (const person of facts.people) {
      const row = node("li");
      const personName = link(person.en ?? say("noLatin"), person.url);
      if (person.ja) personName.append(japanese(person.ja));
      else personName.append(node("span", say("noJapanese")));
      const years = [person.born, ...(person.otherYears ?? [])].join(say("or"));
      const dates = node("span", `${years} – ${person.died ?? say("death")}`, "dates");
      const description = person.description[lang] || person.description.en || say("noDescription");
      const details = node("p", description);
      if (lang === "ja" && !person.description.ja && person.description.en) details.lang = "en";
      row.append(personName, dates, details);
      rows.append(row);
    }
    people.append(rows);
  } else {
    people.append(node("p", say("noPeople"), "note"));
  }

  const article = node("section", "", "article");
  article.append(
    node("h3", say("article")),
    facts.article ? link(say("wikipedia"), facts.article) : node("p", say("noArticle"), "note"),
  );
  const left = node("div", "", "column");
  const right = node("div", "", "column");
  left.append(identity, characters, crests);
  right.append(people, article);
  return [left, right];
}
