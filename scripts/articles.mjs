import { readFile, readdir } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { source } from "./sources.mjs";

function addPages(titles, data) {
  if (data.error) throw new Error(data.error.info);
  for (const page of data.query.pages) {
    if (!page.missing && !page.redirect && !Object.hasOwn(page.pageprops ?? {}, "disambiguation"))
      titles.add(page.title);
  }
}

// The dump contains titles only. Check the surviving candidates for redirects and disambiguation.
export async function articles(names) {
  const titles = new Set();
  const checked = new Set();
  // Reuse the direct title lookups made before the title dump was available.
  for (const file of await readdir("data/raw")) {
    if (!/^pages-[0-9]\.json$/.test(file)) continue;
    const data = JSON.parse(await readFile(`data/raw/${file}`));
    addPages(titles, data);
    for (const page of data.query.pages) checked.add(page.title);
  }
  const dump = await source(
    "jawiki-all-titles-in-ns0.gz",
    "https://dumps.wikimedia.org/jawiki/latest/jawiki-latest-all-titles-in-ns0.gz",
  );
  const candidates = new Set(names.flatMap((name) => [`${name}_(姓)`, `${name}氏`]));
  const existing = gunzipSync(dump)
    .toString("utf8")
    .split("\n")
    .filter((title) => candidates.has(title))
    .map((title) => title.replace("_", " "))
    .filter((title) => !checked.has(title));
  for (let start = 0; start < existing.length; start += 50) {
    const url = new URL("https://ja.wikipedia.org/w/api.php");
    url.search = new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      prop: "pageprops",
      ppprop: "disambiguation",
      titles: existing.slice(start, start + 50).join("|"),
    });
    const data = JSON.parse(await source(`articles-${start / 50}.json`, url, 15000));
    const requested = new Set(existing.slice(start, start + 50));
    if (!data.query?.pages.every((page) => requested.has(page.title)) || data.query.pages.length !== requested.size) {
      throw new Error("The cached titles do not match the requested batch.");
    }
    addPages(titles, data);
  }
  return titles;
}
