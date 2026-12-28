# Darekana / 誰かな

Search Japanese family names by kanji, kana or Latin letters. Look up readings, character meanings, crests and people born before 1868. You can also use the [site](https://johnmorrisdotca.github.io/darekana/) in English or Japanese.

漢字、かな、ローマ字で日本の名字を検索できます。読み方、漢字の意味、家紋、1868年より前に生まれた人を調べられます。[サイト](https://johnmorrisdotca.github.io/darekana/)は英語と日本語で使えます。

Darekana (誰かな) means “I wonder who it is”.

「誰かな」は、「あの人は誰だろう」という意味です。

## Install / インストール

Use Node.js 22 or later, or a browser with a bundler such as Vite or webpack. The package uses ES modules and includes TypeScript types. It ships with the data and needs no network connection to search or look up a name.

Node.js 22以降で使えます。ブラウザで使うときは、Viteやwebpackなどでまとめてください。ESモジュールで、TypeScriptの型も付いています。データはパッケージに入っているので、ネットにつながっていなくても名字を調べられます。

```sh
npm install @johnmorrisdotca/darekana
```

## First example / 最初の例

Search for Ono and print the reading and count for the first match.

Onoで検索し、最初に見つかった名字の読み方と人数を表示します。

```js
import { searchNames } from "@johnmorrisdotca/darekana"

const [name] = searchNames("Ono", { limit: 1 })
console.log(name.kanji, name.readings[0].kana, name.count)
```

```text
小野 おの 346
```

## Search names / 名字を検索する

`searchNames(query, options?)` returns an array of `Name` objects. An exact spelling gives one result. Otherwise, the search favours whole matches and puts the most common names first. Kana distinguish long and short vowels. Try `Ohno`, `Oono`, `Ono` or `大野`. A blank query or a search with no matches returns an empty array.

`searchNames(query, options?)`は`Name`の配列を返します。表記が完全に一致すると、結果は一つです。それ以外は、読み方が全体で一致するものを優先し、人数の多い順に並べます。かなでは長い音と短い音を区別します。`Ohno`、`Oono`、`Ono`、`大野`などをお試しください。入力が空のときや見つからないときは空の配列を返します。

Pass a string and, optionally, an object with a non-negative safe integer `limit`. The default returns every match. Zero returns an empty array.

検索する文字列を渡します。件数を絞るには、`limit`に0以上の整数を指定します。省略するとすべての結果を返し、0なら空の配列を返します。

```js
import { searchNames } from "@johnmorrisdotca/darekana"

console.log(searchNames("おおの").map(name => name.kanji).join(" "))
```

```text
大野 多
```

## List all names / 名字の一覧を見る

`names` lists all spellings by total count. Each `Name` has `kanji`, `count` and `readings`. Each `Reading` has `kana`, `latin`, `count`, `usual` and `tied`. The readings with the highest count have `usual: true`. If several share first place, each also has `tied: true`. Treat the list and its entries as read-only.

`names`はすべての表記を合計人数の多い順に並べた一覧です。`Name`には表記（`kanji`）、人数（`count`）、読み方の一覧（`readings`）があります。`Reading`には`kana`、`latin`、`count`、`usual`、`tied`があります。最も人数が多い読み方は`usual: true`です。一番多い読み方が同数で並んだときは、どれも`tied: true`になります。一覧やその中の項目は書き換えずに使ってください。

```js
import { names } from "@johnmorrisdotca/darekana"

console.log(names.length, names[0].kanji, names[0].readings[0].latin)
```

```text
8407 佐藤 Satō
```

## Look up one spelling / 一つの表記を調べる

`lookUp(name)` takes a spelling as a string and returns a promise for `NameFacts`, or `undefined` if the spelling is missing. It loads just the group of 32 names containing that spelling. The final group may be smaller.

`lookUp(name)`に名字の表記を文字列で渡すと、`NameFacts`を返すPromiseが得られます。表記が見つからないときは`undefined`です。その表記を含む32件のグループだけを読み込みます。最後のグループは32件より少ないことがあります。

```js
import { lookUp } from "@johnmorrisdotca/darekana"

const facts = await lookUp("徳川")
console.log(facts.characters[1].meaning)
console.log(facts.crests[0].ja)
console.log(facts.people[0].en, facts.people[0].url)
```

```text
stream, river
三つ葉葵
Tokugawa Ieyasu https://www.wikidata.org/wiki/Q171977
```

`NameFacts` includes the fields of `Name` and the following records.

`NameFacts`には`Name`の項目に加えて、次の情報があります。

- `characters` lists each `Character` with `char`, `reading`, English `meaning` and optional `source`. A `null` reading means the name is read as a whole. An empty meaning means no English meaning is available.

  `characters`には一字ずつ、文字（`char`）、読み方（`reading`）、英語の意味（`meaning`）、出典があれば`source`が入ります。読み方が`null`のときは名字全体で読みます。意味が空のときは英語の意味がありません。

- `crests` lists each `Crest` with its `id`, Japanese name (`ja`), `reading`, `romaji` and English name (`en`). Only the site shows drawings.

  `crests`には家紋ごとに`id`、日本語の名前（`ja`）、読み方（`reading`）、ローマ字（`romaji`）、英語の名前（`en`）が入ります。家紋の図はサイトでだけ見られます。

- `people` lists up to 12 people. Each `Person` has `born`, `description`, `links` and a Wikidata `url`. Names (`en`, `ja`), other birth years (`otherYears`) and year of death (`died`) appear when recorded. `total` counts all matching historical people.

  `people`には最大12人の生年（`born`）、説明（`description`）、リンク数（`links`）、ウィキデータのURL（`url`）が入ります。名前（`en`、`ja`）、ほかの生年の候補（`otherYears`）、没年（`died`）は記録があるときに入ります。`total`は条件に合う歴史上の人物の総数です。

- `article` links to a Japanese Wikipedia article when available.

  日本語版ウィキペディアに記事があるときは、`article`にリンクが入ります。

## Sources / データの出どころ

- Nanori supplies the names and readings. It counts notable people born in 1868 or later whose names are recorded in kana on Wikidata. The usual reading has the highest count. Ties are marked.

- 名字と読み方はNanoriから取得します。Nanoriは、1868年以降に生まれた著名人のうち、ウィキデータに名前がかなで記録されている人を数えます。最も多い読み方を示し、同数の場合はすべてに印を付けます。

- Darekana shows up to four English meanings per kanji from KANJIDIC2 through Jisho. For characters outside Jisho’s table it checks the full dictionary. If KANJIDIC2 has no entry, Darekana marks any meaning from Unihan.

- Jishoに収録されたKANJIDIC2のデータを使い、漢字の意味を一字につき最大四つ、英語で表示します。Jishoにない漢字はKANJIDIC2の全データで確認します。KANJIDIC2に項目がない場合は、Unihanに意味があれば出典を付けて表示します。

- Kamon Crests records which houses bore each crest.

- Kamon Crestsには、家紋ごとに、その家紋を使った家が記録されています。

- Wikidata supplies people with Japanese citizenship, a recorded family name and a birth year before 1868. The package and site show up to 12 per name, ordered by the number of Wikimedia sites that link to each record.

- ウィキデータで日本国籍、名字、生年が確認でき、1868年より前に生まれた人を載せます。パッケージとサイトでは、名字ごとに最大12人を、各人物の項目にリンクしているウィキメディアのサイトが多い順に表示します。

- Family names come first. For a name of two Latin words, Darekana uses the spelling on the page when it recognizes the family name. It keeps other names as recorded.

- 名字を先に表示します。ローマ字で書いた名前が二語で、どちらが名字かわかる場合は、名字をページの表記にそろえます。それ以外の名前は記録のまま表示します。

- Japanese Wikipedia links lead to articles with the name followed by 氏 (*shi*, clan) or (姓) (*sei*, surname). Darekana checks these titles for redirects and disambiguation pages.

- 日本語版ウィキペディアで、名字に「氏」または「(姓)」が付く記事を調べます。転送ページや曖昧さ回避ページを除いてリンクを載せます。

## Limits / このデータではわからないこと

Darekana cannot tell you how many people have a name, where your family came from or which crest it used.
The meanings of the characters alone cannot explain a name’s origin. A shared surname cannot establish kinship.

誰かなでは、その名字の人が何人いるか、ご家族がどこの出身か、どの家紋を使っていたかはわかりません。
漢字の意味だけでは名字の由来はわかりません。名字が同じでも、親族とは限りません。

Wikidata can have several dates for one person. The page shows alternative birth years and leaves out anyone with a recorded birth year of 1868 or later. It marks missing facts. Where a description is missing, it uses a recorded occupation, title or place when available.

ウィキデータに複数の生年がある場合は、候補を表示します。1868年以降の生年が一つでもある人は除きます。
記録がない項目はその旨を表示します。人物の説明がない場合は、職業、肩書き、出生地や死亡地の記録があれば、それを表示します。

## Run the site locally / 手元でサイトを動かす

Use Node.js 22 or later and pnpm. Run `pnpm install` and `pnpm dev`, then open [http://127.0.0.1:9575/](http://127.0.0.1:9575/). The address includes the spelling, so you can share a name such as `?name=大野`.

Node.js 22以降とpnpmを使います。`pnpm install`と`pnpm dev`を実行し、[http://127.0.0.1:9575/](http://127.0.0.1:9575/)を開きます。アドレスには選んだ表記が含まれるので、`?name=大野`のように名字を指定したリンクを共有できます。

`pnpm build` writes the package to `dist/`. `pnpm check` checks the code and types, builds the package, runs the tests and builds the site. `pnpm test:browser` runs the browser tests on port 9576.

`pnpm build`で`dist/`にパッケージを作ります。`pnpm check`でコードと型を確認し、パッケージを作り、テストを実行して、サイトを作ります。`pnpm test:browser`でポート9576を使ってブラウザのテストを実行します。

`pnpm data` builds the index and groups from the published packages and cached replies in `data/raw/`. `pnpm site` builds the static site in `site/`. The browser loads the index, then one group at a time and the crests it shows.

`pnpm data`で公開パッケージと`data/raw/`に保存した応答から検索用の一覧と32件ずつのデータを作ります。`pnpm site`で`site/`に静的なサイトを作ります。ブラウザはまず一覧を読み込み、その後は名字のデータを1グループずつ読み込みます。家紋は表示するものだけを読み込みます。

Each month, check for a newer Jisho release and update it with pnpm. Refresh `data/raw/kanjidic2.xml.gz` from [EDRDG](https://www.edrdg.org/kanjidic/kanjidic2.xml.gz), then run `pnpm data` and `pnpm check`.

毎月、Jishoの新しい版が出ているか確認し、出ていればpnpmで更新します。[EDRDG](https://www.edrdg.org/kanjidic/kanjidic2.xml.gz)から`data/raw/kanjidic2.xml.gz`を更新し、`pnpm data`と`pnpm check`を実行します。

## The family / 関連パッケージ

See the [family directory](https://johnmorrisdotca.github.io/).

[関連パッケージの一覧](https://johnmorrisdotca.github.io/)をご覧ください。

## Licences / ライセンス

The code uses the [MIT licence](LICENSE). Wikidata records use [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). See [NOTICE.md](NOTICE.md) for the sources and terms for each part of the data.

コードには[MITライセンス](LICENSE)が適用されます。ウィキデータの記録は[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)です。データごとの出典と利用条件は[NOTICE.md](NOTICE.md)をご覧ください。

[KANJIDIC2](https://www.edrdg.org/wiki/KANJIDIC_Project.html) belongs to the Electronic Dictionary Research and Development Group (EDRDG).
The KANJIDIC2 meanings in `data/` are under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) and the [EDRDG terms](https://www.edrdg.org/edrdg/licence.html).
The marked Unihan meanings use the [Unicode License v3](https://www.unicode.org/license.txt).

[KANJIDIC2](https://www.edrdg.org/wiki/KANJIDIC_Project.html)は電子辞書研究開発グループ（EDRDG）のものです。
`data/`に含まれるKANJIDIC2の漢字の意味には、[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)と[EDRDGの利用条件](https://www.edrdg.org/edrdg/licence.html)が適用されます。
出典を表示したUnihanの意味には[Unicode License v3](https://www.unicode.org/license.txt)が適用されます。
