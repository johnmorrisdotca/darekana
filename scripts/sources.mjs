import { readFile, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

// Only the data build contacts the sources. Keep the original response for repeat builds.
export async function source(file, url, interval = 1000) {
  const path = `data/raw/${file}`;
  try {
    return await readFile(path);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  await delay(interval);
  const response = await fetch(url, {
    headers: { "User-Agent": "darekana-data/0.1", Accept: "application/json" },
    signal: AbortSignal.timeout(90000),
    redirect: "error",
  });
  const body = Buffer.from(await response.arrayBuffer());
  await writeFile(path, body);
  if (!response.ok) throw new Error(`${file} ${response.status} ${body.toString("utf8", 0, 200)}`);
  return body;
}

export const peopleQuery = `SELECT ?person ?family ?surname ?year ?death ?links ?en ?ja ?native ?description ?descriptionJa WHERE {
  ?person wdt:P27 wd:Q17; wdt:P31 wd:Q5; wdt:P734 ?family; wdt:P569 ?born.
  FILTER(?born < "1868-01-01T00:00:00Z"^^xsd:dateTime)
  BIND(YEAR(?born) AS ?year)
  ?person wikibase:sitelinks ?links.
  OPTIONAL { ?family rdfs:label ?surname. FILTER(LANG(?surname) = "ja") }
  OPTIONAL { ?person wdt:P570 ?died. BIND(YEAR(?died) AS ?death) }
  OPTIONAL { ?person rdfs:label ?en. FILTER(LANG(?en) = "en") }
  OPTIONAL { ?person rdfs:label ?ja. FILTER(LANG(?ja) = "ja") }
  OPTIONAL { ?person wdt:P1559 ?native. FILTER(LANG(?native) = "ja") }
  OPTIONAL { ?person schema:description ?description. FILTER(LANG(?description) = "en") }
  OPTIONAL { ?person schema:description ?descriptionJa. FILTER(LANG(?descriptionJa) = "ja") }
}`;

async function wikidata(file, query) {
  const url = new URL("https://query.wikidata.org/sparql");
  url.searchParams.set("query", query);
  url.searchParams.set("format", "json");
  const data = JSON.parse(await source(file, url));
  return data.results.bindings;
}

export async function historicalPeople() {
  return wikidata("people.json", peopleQuery);
}

export async function occupations() {
  return wikidata(
    "occupations.json",
    `SELECT DISTINCT ?person ?occupation ?en ?ja ?kana WHERE {
    ?person wdt:P27 wd:Q17; wdt:P31 wd:Q5; wdt:P734 ?family; wdt:P569 ?born.
    FILTER(?born < "1868-01-01T00:00:00Z"^^xsd:dateTime)
    OPTIONAL { ?person wdt:P1814 ?kana. }
    OPTIONAL {
      ?person wdt:P106 ?occupation.
      OPTIONAL { ?occupation rdfs:label ?en. FILTER(LANG(?en) = "en") }
      OPTIONAL { ?occupation rdfs:label ?ja. FILTER(LANG(?ja) = "ja") }
    }
  }`,
  );
}

export async function familyNames() {
  return wikidata(
    "families.json",
    `SELECT DISTINCT ?family ?name ?kana ?label WHERE {
    ?person wdt:P27 wd:Q17; wdt:P31 wd:Q5; wdt:P734 ?family; wdt:P569 ?born.
    FILTER(?born < "1868-01-01T00:00:00Z"^^xsd:dateTime)
    OPTIONAL { ?family wdt:P1705 ?name. FILTER(LANG(?name) = "ja") }
    OPTIONAL { ?family wdt:P1814 ?kana. }
    OPTIONAL { ?family rdfs:label ?label. FILTER(LANG(?label) = "ja") }
  }`,
  );
}

export async function otherFacts() {
  return wikidata(
    "other-facts.json",
    `SELECT DISTINCT ?person ?kind ?value ?en ?ja WHERE {
    ?person wdt:P27 wd:Q17; wdt:P31 wd:Q5; wdt:P734 ?family; wdt:P569 ?born.
    FILTER(?born < "1868-01-01T00:00:00Z"^^xsd:dateTime)
    { ?person wdt:P39 ?value. BIND("office" AS ?kind) }
    UNION { ?person wdt:P97 ?value. BIND("title" AS ?kind) }
    UNION { ?person wdt:P1477 ?value. FILTER(LANG(?value) = "ja") BIND("native" AS ?kind) }
    UNION { ?person skos:altLabel ?value. FILTER(LANG(?value) = "en") BIND("alias" AS ?kind) }
    OPTIONAL { ?value rdfs:label ?en. FILTER(LANG(?en) = "en") }
    OPTIONAL { ?value rdfs:label ?ja. FILTER(LANG(?ja) = "ja") }
  }`,
  );
}

export async function places() {
  return wikidata(
    "places.json",
    `SELECT DISTINCT ?person ?place ?kind ?en ?ja WHERE {
    ?person wdt:P27 wd:Q17; wdt:P31 wd:Q5; wdt:P734 ?family; wdt:P569 ?born.
    FILTER(?born < "1868-01-01T00:00:00Z"^^xsd:dateTime)
    { ?person wdt:P19 ?place. BIND("birth" AS ?kind) }
    UNION { ?person wdt:P20 ?place. BIND("death" AS ?kind) }
    OPTIONAL { ?place rdfs:label ?en. FILTER(LANG(?en) = "en") }
    OPTIONAL { ?place rdfs:label ?ja. FILTER(LANG(?ja) = "ja") }
  }`,
  );
}

export async function alternateNames() {
  return wikidata(
    "alternate-names.json",
    `SELECT DISTINCT ?person ?value ?lang WHERE {
    ?person wdt:P27 wd:Q17; wdt:P31 wd:Q5; wdt:P734 ?family; wdt:P569 ?born.
    FILTER(?born < "1868-01-01T00:00:00Z"^^xsd:dateTime)
    FILTER NOT EXISTS { ?person rdfs:label ?en. FILTER(LANG(?en) = "en") }
    { ?person rdfs:label ?value. }
    UNION { ?person wdt:P1559|wdt:P1705|wdt:P1448|wdt:P1477 ?value. }
    UNION { ?page schema:about ?person; schema:isPartOf <https://ja.wikipedia.org/>; schema:name ?value. }
    BIND(LANG(?value) AS ?lang)
  }`,
  );
}

export async function laterDates() {
  return wikidata(
    "later-dates.json",
    `SELECT DISTINCT ?person WHERE {
    ?person wdt:P27 wd:Q17; wdt:P31 wd:Q5; wdt:P734 ?family; wdt:P569 ?born, ?later.
    FILTER(?born < "1868-01-01T00:00:00Z"^^xsd:dateTime && ?later >= "1868-01-01T00:00:00Z"^^xsd:dateTime)
  }`,
  );
}
