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
