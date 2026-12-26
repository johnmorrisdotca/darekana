import { expect, test } from "@playwright/test";

test("search in Latin letters and open a name with the keyboard", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#facts h2")).toContainText("佐藤");
  const input = page.getByRole("combobox");
  await input.fill("Yamada");
  await expect(page.getByRole("option")).toContainText("山田");
  await input.press("Enter");
  await expect(page.locator("#facts h2")).toContainText("Yamada");
  await expect(page.locator(".characters")).toContainText("mountain");
  await expect(page.locator(".crests .crest")).toHaveCount(3);
  await expect(page.locator(".people a").first()).toHaveAttribute("href", /^https:\/\/www.wikidata.org\/wiki\/Q/);
});

test("choose a spelling and return to the previous name", async ({ page }) => {
  await page.goto("/?name=小野");
  await expect(page.locator("#facts h2")).toContainText("小野");
  const input = page.getByRole("combobox");
  await input.fill("Ono");
  await expect(page.getByRole("option")).toHaveCount(4);
  await expect(page.getByRole("option", { name: /小野/ })).toContainText("346");
  await expect(page.getByRole("option", { name: /大野/ })).toContainText("241");
  await page.getByRole("option", { name: /大野/ }).click();
  await expect(page.locator("#facts h2")).toContainText("Ōno");
  expect(new URL(page.url()).searchParams.get("name")).toBe("大野");
  await page.goBack();
  await expect(page.locator("#facts h2")).toContainText("小野");
});

test("open a shared address with a second reading and a Wikipedia article", async ({ page }) => {
  await page.goto("/?name=中島");
  await expect(page.locator("#facts h2")).toContainText("Nakajima");
  await expect(page.locator(".readings")).toContainText("Nakashima");
  await expect(page.locator(".readings .usual")).toHaveText("Usual reading");
  await expect(page.locator(".article a")).toHaveAttribute("href", /^https:\/\/ja.wikipedia.org\/wiki\//);
});

test("shows KANJIDIC2 meanings, credits and the marked Unihan fallback", async ({ page }) => {
  await page.goto("/?name=佐藤&lang=en");
  const characters = page.locator(".characters");
  const block = characters.locator("..");
  await expect(characters.locator("li").filter({ hasText: "藤" })).toContainText("wisteria");
  await expect(block).toContainText("Electronic Dictionary Research and Development Group");
  await expect(block.getByRole("link", { name: "KANJIDIC2" })).toHaveAttribute(
    "href",
    "https://www.edrdg.org/wiki/KANJIDIC_Project.html",
  );
  await expect(block.getByRole("link", { name: "EDRDG terms" })).toHaveAttribute(
    "href",
    "https://www.edrdg.org/edrdg/licence.html",
  );
  await expect(block.getByRole("link", { name: "CC BY-SA 4.0" })).toHaveAttribute(
    "href",
    "https://creativecommons.org/licenses/by-sa/4.0/",
  );
  await expect(page.locator("footer")).toContainText("KANJIDIC2");
  await page.goto("/?name=徳川&lang=en");
  const river = characters.locator("li").filter({ hasText: "川" });
  await expect(river).toContainText("river");
  await expect(river).not.toContainText("boil");
  await page.goto("/?name=髙橋&lang=ja");
  await expect(characters.locator("li").filter({ hasText: "髙" })).toContainText("Unihan");
  await expect(characters.locator("li").filter({ hasText: "橋" })).not.toContainText("Unihan");
  await expect(block).toContainText("電子辞書研究開発グループ");
});

test("explains the two Tokugawa counts in English and Japanese", async ({ page }) => {
  await page.goto("/?name=徳川&lang=en");
  await expect(page.locator(".readings .number")).toHaveText("35");
  const note = page.locator(".readings + .note");
  await expect(note).toContainText("born in 1868 or later");
  await expect(note).toContainText("recorded in kana on Wikidata");
  await expect(note).toContainText("born before 1868");
  await expect(page.locator(".people").locator("..")).toContainText("Showing 12 of 102 people");
  await page.goto("/?name=徳川&lang=ja");
  await expect(note).toContainText("1868年以降");
  await expect(note).toContainText("1868年より前");
  await expect(page.locator(".people").locator("..")).toContainText("102人のうち、掲載サイトの多い順に12人");
});

test("puts the family name first for two Latin words and keeps three-word names", async ({ page }) => {
  await page.goto("/?name=佐藤");
  const names = page.locator(".people a");
  await expect(names.filter({ hasText: "Satō Aimaro" })).toHaveCount(1);
  await expect(names.filter({ hasText: "Aimaro Satō" })).toHaveCount(0);
  await page.goto("/?name=伊藤");
  await expect(names.filter({ hasText: "Itō Kashitaro" })).toHaveCount(1);
  await page.goto("/?name=大野");
  await expect(names.filter({ hasText: "Ohno no Mataka" })).toHaveCount(1);
});

test("all twelve people fit in the list and the page scrolls to the last one", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/?name=徳川");
  const list = page.locator(".people");
  await expect(list.locator("li")).toHaveCount(12);
  await expect(list).toHaveCSS("overflow-y", "visible");
  expect(await list.evaluate((element) => element.scrollHeight - element.clientHeight)).toBe(0);
  const last = list.locator("li").last();
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  expect(await list.evaluate((element) => element.scrollTop)).toBe(0);
});

test("reports no match for Smith and clears the message for an empty search", async ({ page }) => {
  await page.goto("/?name=佐藤&lang=en");
  await expect(page.locator("#facts h2")).toContainText("佐藤");
  const input = page.getByRole("combobox");
  await input.fill("Smith");
  await expect(page.getByRole("status")).toHaveText("No name found. Try another spelling.");
  await expect(page.getByRole("option")).toHaveCount(0);
  await input.fill("");
  await expect(page.locator("#status")).toBeHidden();
  await expect(page.getByRole("option")).toHaveCount(0);
});

test("navigate several spellings with arrow keys", async ({ page }) => {
  await page.goto("/?name=山田");
  await expect(page.locator("#facts h2")).toContainText("山田");
  const input = page.getByRole("combobox");
  await input.fill("Ono");
  await input.press("ArrowDown");
  await input.press("ArrowDown");
  await expect(page.getByRole("option", { selected: true })).toContainText("大野");
  await input.press("Enter");
  await expect(page.locator("#facts h2")).toContainText("大野");
  await expect(input).toHaveAttribute("aria-expanded", "false");
});

test("a 390 pixel phone can read the facts and choices without horizontal scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?name=佐藤");
  await expect(page.locator("#facts h2")).toContainText("佐藤");
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(await overflow()).toBe(0);
  await page.getByRole("combobox").fill("Ohno");
  await expect(page.getByRole("option", { name: /大野/ })).toBeVisible();
  expect(await overflow()).toBe(0);
  await page.getByRole("option", { name: /大野/ }).click();
  await expect(page.locator("#facts h2")).toContainText("大野");
  expect(await overflow()).toBe(0);
});

test("dark mode uses the family colours and draws the crests", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/?name=徳川");
  await expect(page.locator("#facts h2")).toContainText("徳川");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(20, 22, 20)");
  await expect(page.locator(".crest").first()).toHaveCSS("mask-image", /mitsuba-aoi.svg/);
  await expect(page.locator(".people a").first()).toContainText("Tokugawa Ieyasu");
});

test("change the language while keeping the selected name", async ({ page }) => {
  await page.goto("/?name=大野&lang=en");
  await expect(page.locator("#facts h2")).toContainText("大野");
  await page.locator("kazoku-language-picker").getByRole("button").first().click();
  await page.getByRole("button", { name: /日本語/ }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await expect(page.getByRole("combobox")).toHaveAccessibleName("日本の名字");
  await expect(page.locator("#facts h2")).toContainText("大野");
  await expect(page.locator(".people").locator("..")).toContainText("1868年より前に生まれた人");
  expect(new URL(page.url()).searchParams.get("name")).toBe("大野");
});
