import { fold } from "@johnmorrisdotca/dokokana";
import { toRomaji } from "@johnmorrisdotca/nanori/full";
import {
  alternateNames,
  familyNames,
  historicalPeople,
  laterDates,
  occupations,
  otherFacts,
  places,
} from "./sources.mjs";

// Short translations of roles explicitly named in Japanese descriptions.
const roles = [
  ["大名", "Feudal lord"],
  ["藩主", "Domain lord"],
  ["武将", "Military commander"],
  ["公卿", "Court noble"],
  ["公家", "Court noble"],
  ["貴族", "Noble"],
  ["藩士", "Domain retainer"],
  ["幕臣", "Shogunate retainer"],
  ["旗本", "Shogunate retainer"],
  ["武士", "Samurai"],
  ["家臣", "Retainer"],
  ["歌人", "Poet"],
  ["俳人", "Haiku poet"],
  ["剣術家", "Swordsman"],
  ["神道家", "Shinto scholar"],
  ["僧", "Buddhist monk"],
  ["儒学者", "Confucian scholar"],
  ["学者", "Scholar"],
  ["政治家", "Politician"],
  ["医師", "Physician"],
  ["医者", "Physician"],
  ["書家", "Calligrapher"],
  ["画家", "Painter"],
  ["商人", "Merchant"],
  ["実業家", "Businessperson"],
  ["軍人", "Military officer"],
  ["官僚", "Civil servant"],
  ["教育者", "Educator"],
  ["家老", "Senior retainer"],
  ["新選組隊士", "Member of the Shinsengumi"],
  ["当主", "Head of a house"],
  ["外交官", "Diplomat"],
  ["剣客", "Swordsman"],
  ["華族", "Noble"],
  ["皇族", "Member of the imperial family"],
  ["漢詩人", "Poet"],
  ["神職", "Shinto priest"],
  ["農業家", "Farmer"],
  ["篆刻家", "Seal engraver"],
  ["司法官", "Judicial official"],
  ["儒者", "Confucian scholar"],
  ["豪族", "Local noble"],
  ["女官", "Court lady"],
  ["宗教家", "Religious leader"],
  ["農民", "Farmer"],
  ["篤農家", "Farmer"],
  ["金工師", "Metalworker"],
  ["建築技師", "Architectural engineer"],
  ["廷臣", "Courtier"],
  ["御家人", "Shogunate retainer"],
  ["絵師", "Painter"],
  ["陪臣", "Retainer"],
];

function brief(value) {
  return value
    ?.replace(/^\d{3,4}[-–](?:\d{3,4}|\?),\s*/u, "")
    .replace(/\s*[（(][^()（）]*\d{3,4}[^()（）]*[)）]$/u, "")
    .trim();
}

function latin(kana) {
  if (!kana || !/^[\p{Script=Hiragana}\p{Script=Katakana}ー\s]+$/u.test(kana)) return;
  return toRomaji(kana)
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function familyFirst(name, readings) {
  const words = name?.split(/\s+/);
  if (words?.length !== 2 || !words.every((word) => /^\p{Script=Latin}[\p{Script=Latin}\p{M}]*$/u.test(word))) {
    return name;
  }
  const [first, last] = words;
  const spellings = readings.map(([, latin]) => latin);
  function surname(word) {
    const lower = word.normalize("NFC").toLowerCase();
    const exact = spellings.find((spelling) => spelling.toLowerCase() === lower);
    if (exact) return exact;
    const key = fold(lower);
    return spellings.find((spelling) => fold(spelling) === key);
  }
  const front = surname(first);
  const back = surname(last);
  if (front && !back) return `${front} ${last}`;
  if (back && !front) return `${back} ${first}`;
  return name;
}

function describe(row, jobs, offices, places) {
  const ja = brief(row.descriptionJa?.value);
  const en = brief(row.description?.value)?.split(/\.\s+/u)[0];
  const job = jobs.find((job) => job.en && job.ja) ?? jobs.find((job) => job.en || job.ja);
  const office = offices.find((item) => item.en && item.ja) ?? offices.find((item) => item.en || item.ja);
  const japanese = ja?.split("。")[0] || job?.ja?.value || office?.ja?.value;
  const role = roles.find(([term]) => japanese?.includes(term));
  const place = places.find((item) => item.kind.value === "birth" && item.en) ?? places.find((item) => item.en);
  const location = place && (place.kind.value === "birth" ? "Born in " : "Died in ") + place.en.value;
  return {
    en: en || job?.en?.value || role?.[1] || office?.en?.value || location,
    ja: japanese,
  };
}

function person(rows, jobs, extra, places, alternatives) {
  const row = rows[0];
  const id = row.person.value.split("/").at(-1);
  const years = [...new Set(rows.map((r) => Number(r.year?.value)))].sort((a, b) => a - b);
  if (!years.every((year) => Number.isInteger(year) && year > 0 && year < 1868)) return;
  const deaths = [...new Set(rows.map((r) => Number(r.death?.value)).filter((year) => year >= years.at(-1)))];
  const kana = jobs.find((job) => job.kana)?.kana.value;
  const alternative =
    alternatives.find((f) => f.lang.value === "mul") ??
    alternatives.find((f) => ["fr", "de"].includes(f.lang.value) && /^[\p{Script=Latin} -]+$/u.test(f.value.value));
  const en =
    row.en?.value ||
    latin(kana) ||
    alternative?.value.value ||
    extra.find((f) => f.kind.value === "alias")?.value.value;
  const native = extra.find((f) => f.kind.value === "native")?.value.value;
  const ja = (row.native?.value || row.ja?.value || native)?.replace(/\s*\([^)]*\)$/, "");
  const description = describe(
    row,
    jobs,
    extra.filter((f) => f.kind.value === "office" || f.kind.value === "title"),
    places,
  );
  return {
    en,
    ja,
    born: years[0],
    otherYears: years.length > 1 ? years.slice(1) : undefined,
    died: deaths.length === 1 ? deaths[0] : undefined,
    description,
    links: Number(row.links.value),
    url: `https://www.wikidata.org/wiki/${id}`,
  };
}

function byPerson(rows) {
  const groups = new Map();
  for (const row of rows) {
    const id = row.person.value;
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(row);
  }
  return groups;
}

export async function peopleByName(names) {
  const families = new Map();
  for (const row of await familyNames()) {
    const label = row.label?.value;
    const native = row.name?.value;
    if (names.has(label)) families.set(row.family.value, label);
    else if (names.has(native)) families.set(row.family.value, native);
  }
  const jobs = byPerson(await occupations());
  const extras = byPerson(await otherFacts());
  const locations = byPerson(await places());
  const alternatives = byPerson(await alternateNames());
  const excluded = new Set((await laterDates()).map((row) => row.person.value));
  const records = byPerson(await historicalPeople());
  const byName = new Map();
  for (const [id, rows] of records) {
    if (excluded.has(id)) continue;
    const entry = person(
      rows,
      jobs.get(id) ?? [],
      extras.get(id) ?? [],
      locations.get(id) ?? [],
      alternatives.get(id) ?? [],
    );
    if (!entry) continue;
    const surnames = new Set(rows.map((row) => families.get(row.family.value)));
    for (const name of surnames) {
      if (!name) continue;
      if (!byName.has(name)) byName.set(name, []);
      const en = familyFirst(entry.en, names.get(name).readings);
      byName.get(name).push({ ...entry, en });
    }
  }
  for (const people of byName.values()) {
    people.sort((a, b) => b.links - a.links || a.url.localeCompare(b.url, "en"));
  }
  return byName;
}
