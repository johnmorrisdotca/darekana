import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { type Index, nameSearch } from "../demo/search.js";

const index: Index = JSON.parse(readFileSync("data/index.json", "utf8"));
const { search } = nameSearch(index);
const cases = [
  ["大野", "大野"],
  ["おおの", "大野"],
  ["オオノ", "大野"],
  ["ｵｵﾉ", "大野"],
  ["Ono", "小野"],
  ["Ohno", "大野"],
  ["Oono", "大野"],
  ["Ōno", "大野"],
  ["おの", "小野"],
  ["オノ", "小野"],
  ["おおの", "多"],
  ["TANAKA", "田中"],
  ["たなか", "田中"],
  ["タナカ", "田中"],
  ["田中", "田中"],
  ["Tanaka", "田仲"],
  ["Tanka", "田中"],
  ["Tnaka", "田中"],
  ["Sato", "佐藤"],
  ["SATO", "佐藤"],
  ["Satoo", "佐藤"],
  ["Satō", "佐藤"],
  ["Satoh", "佐藤"],
  ["Satou", "佐藤"],
  ["さとう", "佐藤"],
  ["サトウ", "佐藤"],
  ["Sazuki", "鈴木"],
  ["Suzki", "鈴木"],
  ["Suzuiki", "鈴木"],
  ["Yamda", "山田"],
  ["Yamada", "山田"],
  ["Yamamtoto", "山本"],
  ["Hasegwa", "長谷川"],
  ["Watanbe", "渡辺"],
  ["Nakamra", "中村"],
  ["Takahsi", "高橋"],
  ["Takahasi", "高橋"],
  ["Yamamoto ", "山本"],
  ["Tokugwa", "徳川"],
  ["Tokugaw", "徳川"],
  ["Saitou", "齋藤"],
  ["Saitoh", "斉藤"],
  ["Saito", "斎藤"],
  ["Sasaki", "佐々木"],
  ["Shimizu", "清水"],
  ["Simizu", "清水"],
  ["Nakashima", "中島"],
  ["Nakajima", "中島"],
  ["いのうえ", "井上"],
  ["イノウエ", "井上"],
  ["Kato", "加藤"],
  ["Ito", "伊藤"],
  ["ito", "伊藤"],
  ["itoh", "伊藤"],
  ["Yoshida", "吉田"],
  ["Kobayashi", "小林"],
  ["Hashimoto", "橋本"],
  ["Ueno", "上野"],
];
describe("Family name search", () => {
  it.each(cases)("%s finds %s", (query, expected) => {
    expect(search(query).map(([name]) => name)).toContain(expected);
  });
  it("shows all the written forms of Ono in order of their counts", () => {
    expect(search("Ono").map(([name]) => name)).toEqual(["小野", "大野", "尾野", "多"]);
  });
  it("puts the long vowel first for Ohno, Oono and Ōno", () => {
    for (const input of ["Ohno", "Oono", "Ōno"]) {
      expect(search(input).map(([name]) => name)).toEqual(["大野", "多", "小野", "尾野"]);
    }
  });
  it("distinguishes the long and short vowels in kana", () => {
    expect(search("オノ").map(([name]) => name)).toEqual(["小野", "尾野"]);
    expect(search("おおの").map(([name]) => name)).toEqual(["大野", "多"]);
  });
  it("shows all the spellings of Watanabe and Saito", () => {
    expect(search("Watanabe").map(([name]) => name)).toEqual(["渡辺", "渡部", "渡邉", "渡邊"]);
    expect(search("Saito").map(([name]) => name)).toEqual(["斎藤", "斉藤", "齋藤", "齊藤", "西東", "才藤", "西塔", "西藤"]);
  });
  it("returns just the exact written name", () => {
    expect(search("  大野  ")).toHaveLength(1);
    expect(search("山田").map(([name]) => name)).toEqual(["山田"]);
  });
  it("leaves a blank input empty", () => {
    expect(search("")).toEqual([]);
    expect(search(" ")).toEqual([]);
  });
  it("finds no name for Smith", () => {
    expect(search("Smith")).toEqual([]);
  });
});
