import "@johnmorrisdotca/kazoku-ui/language-picker/define";
import "@johnmorrisdotca/kazoku-ui/menu/define";
import "@johnmorrisdotca/kazoku-ui/theme-switch/define";
import { count, type Facts, type Index, type Name, nameSearch } from "./search.js";
import { choice, node, show } from "./view.js";
import { type Key, type Language, text, words } from "./words.js";

declare const familyLanguage: (page: { id: string; words: object; onChange: () => void }) => void;

function element<T extends HTMLElement>(id: string) {
  const found = document.getElementById(id);
  if (!found) throw new Error(id);
  return found as T;
}

const form = element<HTMLFormElement>("search");
const input = element<HTMLInputElement>("query");
const clear = element<HTMLButtonElement>("clear");
const suggestions = element("suggestions");
const choices = element("choices");
const status = element("status");
const result = element("facts");
const language = (): Language => (document.documentElement.lang.startsWith("ja") ? "ja" : "en");
const say = (key: Key) => text(language(), key);
let current: { name: Name; facts: Facts } | undefined;
let message: Key | undefined = "loading";
let matches: Name[] = [];
let active = -1;
let request = 0;
let search: ReturnType<typeof nameSearch>;

function announce(key?: Key) {
  message = key;
  status.textContent = key ? say(key) : "";
  status.hidden = !key;
}

function render() {
  for (const element of document.querySelectorAll<HTMLElement>("[data-label]")) {
    element.setAttribute("aria-label", say(element.dataset.label as Key));
  }
  input.placeholder = say("placeholder");
  announce(message);
  document.title = current ? `${current.name[0]} · ${say("title")}` : say("title");
  if (current) result.replaceChildren(...show(current.name, current.facts, language()));
  browse();
}

// Every name, the most notable people first, by the first sound of its usual reading.
const ROWS = ["あいうえおゔ", "かきくけこがぎぐげご", "さしすせそざじずぜぞ", "たちつてとだぢづでど", "なにぬねの", "はひふへほばびぶべぼぱぴぷぺぽ", "まみむめも", "やゆよ", "らりるれろ", "わゐゑを"];
const STEP = 60;
let everyName: Name[] = [];
let row = "";
let shown = STEP;
function browse() {
  const buttons = ["", ...ROWS].map((sounds) => {
    const button = node("button", sounds ? sounds[0] : say("all"));
    button.type = "button";
    button.setAttribute("aria-pressed", String(sounds === row));
    button.addEventListener("click", () => {
      row = sounds;
      shown = STEP;
      browse();
      element("rows").querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
    });
    return button;
  });
  element("rows").replaceChildren(...buttons);
  const names = everyName.filter(([, readings]) => !row || row.includes(readings[0][0][0]));
  const items = names.slice(0, shown).map((name) => {
    const link = node("a", "", "family-name");
    link.href = `?name=${encodeURIComponent(name[0])}`;
    const kanji = node("span", name[0], "spelling");
    kanji.lang = "ja";
    link.append(kanji, node("span", name[1][0][1]));
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      element("tab-lookup").click();
      void select(name, false);
      scrollTo({ top: 0 });
    });
    const item = node("li");
    item.append(link);
    return item;
  });
  element("names").replaceChildren(...items);
  element("more-names").hidden = shown >= names.length;
  element("names-count").textContent = say("namesShown")
    .replace("{shown}", Math.min(shown, names.length).toLocaleString())
    .replace("{total}", names.length.toLocaleString());
}
element("more-names").addEventListener("click", () => {
  shown += STEP;
  browse();
});

async function load<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

function close() {
  suggestions.hidden = true;
  input.setAttribute("aria-expanded", "false");
  input.removeAttribute("aria-activedescendant");
  active = -1;
  matches = [];
  choices.replaceChildren();
}

function update() {
  close();
  clear.hidden = !input.value;
  if (!search) return;
  if (!input.value.trim()) {
    announce();
    return;
  }
  matches = search.search(input.value);
  if (!matches.length) {
    announce("missing");
    return;
  }
  announce();
  const rows = matches.map((name, index) => {
    const item = choice(name);
    item.id = `option-${index}`;
    item.setAttribute("aria-selected", "false");
    return item;
  });
  choices.replaceChildren(...rows);
  suggestions.hidden = false;
  input.setAttribute("aria-expanded", "true");
}

function highlight(index: number) {
  choices.children[active]?.setAttribute("aria-selected", "false");
  active = index;
  const row = choices.children[index];
  row.setAttribute("aria-selected", "true");
  input.setAttribute("aria-activedescendant", row.id);
  row.scrollIntoView({ block: "nearest" });
}

async function select(name: Name, push: boolean) {
  const id = ++request;
  close();
  input.value = "";
  clear.hidden = true;
  current = undefined;
  result.replaceChildren();
  announce("loading");
  const url = new URL(location.href);
  url.searchParams.set("name", name[0]);
  if (push && url.href !== location.href) history.pushState(null, "", url);
  else history.replaceState(null, "", url);
  const entry = search.byName.get(name[0]);
  if (!entry) return;
  try {
    const data = await load<Record<string, Facts>>(`data/names/${entry.group}.json`);
    if (id !== request) return;
    current = { name, facts: data[name[0]] };
    announce();
    render();
  } catch {
    if (id === request) announce("error");
  }
}

function restore() {
  const name = new URL(location.href).searchParams.get("name") ?? "佐藤";
  if (current?.name[0] === name) return;
  const entry = search.byName.get(name);
  if (entry) {
    void select(entry.name, false);
  } else {
    ++request;
    current = undefined;
    result.replaceChildren();
    input.value = name;
    update();
  }
}

input.addEventListener("input", (event) => {
  if (!(event as InputEvent).isComposing) update();
});
input.addEventListener("compositionend", update);
input.addEventListener("focus", () => {
  if (input.value && suggestions.hidden) update();
});
input.addEventListener("keydown", (event) => {
  if (event.isComposing || event.keyCode === 229) return;
  if (event.key === "Escape") close();
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  if (suggestions.hidden) update();
  if (!matches.length) return;
  event.preventDefault();
  const step = event.key === "ArrowDown" ? 1 : -1;
  highlight(active < 0 && step < 0 ? matches.length - 1 : (active + step + matches.length) % matches.length);
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (suggestions.hidden) update();
  if (active >= 0 || matches.length === 1) void select(matches[Math.max(active, 0)], true);
  else {
    input.focus();
    if (matches.length) highlight(0);
  }
});
choices.addEventListener("mousedown", (event) => event.preventDefault());
choices.addEventListener("click", (event) => {
  const item = (event.target as Element).closest('[role="option"]');
  if (item) void select(matches[Array.from(choices.children).indexOf(item)], true);
});
clear.addEventListener("click", () => {
  input.value = "";
  update();
  input.focus();
});
form.addEventListener("focusout", (event) => {
  if (!form.contains(event.relatedTarget as Node | null)) close();
});
document.addEventListener("pointerdown", (event) => {
  if (!form.contains(event.target as Node)) close();
});
const table = (lang: Language) => Object.fromEntries(Object.keys(words).map((key) => [key, text(lang, key as Key)]));
familyLanguage({ id: "darekana", words: { en: table("en"), ja: table("ja") }, onChange: render });
render();
try {
  const index = await load<Index>("data/index.json");
  search = nameSearch(index);
  everyName = [...index.names].sort((a, b) => count(b) - count(a));
  browse();
  window.addEventListener("popstate", restore);
  restore();
} catch {
  announce("error");
}
