export const words = {
  title: ["Darekana · Japanese family names", "誰かな・日本の名字"],
  pitch: [
    "Look up a Japanese family name: how it is read, what its characters mean, its crests and its people.",
    "日本の名字の読み方、漢字の意味、家紋、その名字の歴史上の人物を調べます。",
  ],
  name: ["The name means “I wonder who it is”.", "名前の「誰かな」は、「あの人は誰だろう」という意味です。"],
  nameLink: ["The name", "名前の由来"],
  foot: ["Every fact has its source beside it.", "どの情報にも、出典を添えています。"],
  rows: ["First sound of the name", "名字の最初の音"],
  all: ["All", "すべて"],
  moreNames: ["Show more", "もっと見る"],
  namesShown: ["{shown} of {total} names, the most notable people first", "{total}件のうち{shown}件を、著名人の多い順に表示しています"],
  label: ["Japanese family name", "日本の名字"],
  placeholder: ["Enter kanji, kana or Latin letters", "漢字、かな、ローマ字で入力してください"],
  search: ["Search", "検索"],
  clear: ["Clear search", "検索欄を空にする"],
  choose: ["Choose a name", "名字を選んでください"],
  loading: ["Loading…", "読み込んでいます…"],
  error: [
    "The data could not be loaded. Please reload the page.",
    "データを読み込めませんでした。ページを再読み込みしてください。",
  ],
  missing: ["No name found. Try another spelling.", "名字が見つかりませんでした。別の表記でお試しください。"],
  readings: ["Readings", "読み方"],
  usual: ["Usual reading", "最も多い読み方"],
  tied: ["Joint most common", "同数で最も多い読み方"],
  count: ["Notable people", "著名人の数"],
  counts: [
    "Nanori counts notable people born in 1868 or later whose names are recorded in kana on Wikidata. The historical list covers people born before 1868.",
    "Nanoriは、1868年以降に生まれた著名人のうち、ウィキデータに名前がかなで記録されている人を数えます。人物一覧には1868年より前に生まれた人を載せています。",
  ],
  characters: ["What the characters mean", "漢字の意味"],
  kanjiCredit: [
    "KANJIDIC2 belongs to the Electronic Dictionary Research and Development Group (EDRDG).",
    "KANJIDIC2は電子辞書研究開発グループ（EDRDG）のものです。",
  ],
  terms: ["EDRDG terms", "EDRDGの利用条件"],
  origin: [
    "These meanings do not tell us where the name comes from.",
    "漢字の意味だけでは、名字の由来はわかりません。",
  ],
  whole: ["Read as a whole", "名字全体で読みます"],
  repeat: ["Repeats the previous character", "前の漢字を繰り返します"],
  noMeaning: ["No meaning is recorded here.", "ここには意味の記録がありません。"],
  crests: ["Crests borne by houses of this name", "この名字の家が使った家紋"],
  crestNote: [
    "A family with this name today may use a different crest or none at all.",
    "現在、同じ名字の家でも、別の家紋を使っている場合や、家紋を使っていない場合があります。",
  ],
  noCrest: ["No crest is recorded for this name here.", "この名字の家が使った家紋の記録は、ここにはありません。"],
  people: ["People born before 1868", "1868年より前に生まれた人"],
  noPeople: [
    "No one born before 1868 is recorded here for this name.",
    "ここには、この名字を持ち、1868年より前に生まれた人の記録がありません。",
  ],
  shown: [
    "Showing {shown} of {total} people, most widely covered first.",
    "{total}人のうち、掲載サイトの多い順に{shown}人を表示しています。",
  ],
  listed: ["{total} people, most widely covered first.", "{total}人を掲載サイトの多い順に表示しています。"],
  one: ["1 person", "1人"],
  death: ["Death year unknown", "没年不明"],
  or: [" or ", "または"],
  noDescription: ["No description is recorded here.", "ここには人物の説明がありません。"],
  noLatin: ["No Latin spelling is recorded here.", "ここにはローマ字表記の記録がありません。"],
  noJapanese: ["No Japanese spelling is recorded here.", "ここには日本語表記の記録がありません。"],
  article: ["About this name", "この名字について"],
  wikipedia: ["Japanese Wikipedia", "日本語版ウィキペディア"],
  noArticle: ["No article on this name was found.", "この名字の記事は見当たりません。"],
} as const;

export type Language = "en" | "ja";
export type Key = keyof typeof words;
export function text(lang: Language, key: Key): string {
  return words[key][lang === "en" ? 0 : 1];
}
