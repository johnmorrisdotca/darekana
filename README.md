# Darekana 誰かな

Darekana means “I wonder who it is”. Look up a Japanese family name in English or Japanese.
Type kanji, kana or Latin letters. Try `Ohno`, `Oono`, `Ono` or `大野`.

Choose a spelling to see its readings, character meanings, crests and historical bearers.
The address includes the spelling, so you can share a name such as `?name=大野`.

## Where the facts come from

- Nanori supplies the names and readings. It counts notable people born in 1868 or later whose names are recorded in kana on Wikidata. The usual reading has the highest count. Ties are marked.
- Darekana shows up to four English meanings per kanji from KANJIDIC2 through Jisho. For characters outside Jisho’s table it checks the full dictionary. If KANJIDIC2 has no entry, Darekana marks any meaning from Unihan.
- Kamon Crests records which houses bore each crest.
- Wikidata supplies people with Japanese citizenship, a recorded family name and a birth year before 1868. The page shows up to 12 per name, ordered by the number of Wikimedia sites that link to each record.
- Family names come first. For a name of two Latin words, Darekana uses the spelling on the page when it recognizes the family name. It keeps other names as recorded.
- Japanese Wikipedia links lead to articles with the name followed by 氏 (*shi*, clan) or (姓) (*sei*, surname). Darekana checks these titles for redirects and disambiguation pages.

Darekana cannot tell you how many people have a name, where your family came from or which crest it used.
The meanings of the characters alone cannot explain a name’s origin. A shared surname cannot establish kinship.

Wikidata can have several dates for one person. The page shows alternative birth years and leaves out anyone with a recorded birth year of 1868 or later. It marks missing facts. Where a description is missing, it uses a recorded occupation, title or place when available.

## Run locally

Use Node.js 22 or later and pnpm. Run `pnpm install` and `pnpm dev`.
Open [http://127.0.0.1:9575/](http://127.0.0.1:9575/).

- `pnpm data` builds the index and groups of 32 names from the published packages and cached replies in `data/raw/`.
- `pnpm site` builds the static site in `site/`. The browser loads the index, then one group at a time and the crests it shows.
- `pnpm check` runs lint, TypeScript, Vitest and the site build.
- `pnpm test:browser` runs Playwright on port 9576 with Chromium.

## Licences

[KANJIDIC2](https://www.edrdg.org/wiki/KANJIDIC_Project.html) belongs to the Electronic Dictionary Research and Development Group (EDRDG).
The KANJIDIC2 meanings in `data/` are under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) and the [EDRDG terms](https://www.edrdg.org/edrdg/licence.html).
The marked Unihan meanings use the [Unicode License v3](https://www.unicode.org/license.txt).

Each month, check for a newer Jisho release and update it with pnpm. Refresh `data/raw/kanjidic2.xml.gz` from [EDRDG](https://www.edrdg.org/kanjidic/kanjidic2.xml.gz), then run `pnpm data` and `pnpm check`.

See [sources and licences](NOTICE.md) and [Japanese page text](docs/strings-ja.md).

## 日本語

「誰かな」では、日本の名字を英語と日本語で調べられます。
漢字、かな、ローマ字で入力できます。`Ohno`、`Oono`、`Ono`、`大野`などをお試しください。

表記を選ぶと、読み方、漢字の意味、家紋、歴史上の人物がわかります。
アドレスに名字が入るので、`?name=大野`のように共有できます。

### データの出どころ

- 名字と読み方はNanoriから取得します。Nanoriは、ウィキデータに名前のかな表記がある1868年以降生まれの著名人を数えます。最も多い読み方を示し、同数の場合はすべてに印を付けます。
- 漢字の意味は、Jishoに収録されたKANJIDIC2から一字につき最大四つまで英語で表示します。Jishoにない漢字はKANJIDIC2の全データで確認します。KANJIDIC2に項目がない場合は、Unihanに意味があれば出典を付けて表示します。
- 家紋は、Kamon Crestsに記録された家と家紋の組み合わせを使います。
- ウィキデータで日本国籍、名字、生年が確認でき、1868年より前に生まれた人を載せます。掲載サイトの多い順に、名字ごとに最大12人を表示します。
- 名字を先に表示します。ローマ字で二語の名前は、名字がわかる場合にページの表記にそろえます。それ以外の名前は記録のまま表示します。
- 日本語版ウィキペディアで、名字に「氏」または「(姓)」が付く記事を調べます。転送ページや曖昧さ回避ページを除いてリンクを載せます。

このサイトでは、名字を持つ人の総数、家族の出身地、その家の家紋はわかりません。
漢字の意味だけでは名字の由来はわかりません。名字が同じでも、親族とは限りません。

ウィキデータに複数の生年がある場合は、候補を表示します。1868年以降の生年が一つでもある人は除きます。
記録がない項目はその旨を表示します。人物の説明がなければ、記録のある職業、役職、場所などを使います。

### 手元で動かす

Node.js 22以降とpnpmを使います。`pnpm install`と`pnpm dev`を実行し、
[http://127.0.0.1:9575/](http://127.0.0.1:9575/)を開きます。

- `pnpm data`で公開パッケージと`data/raw/`に保存した応答から検索用の一覧と32件ずつのデータを作ります。
- `pnpm site`で`site/`に静的なサイトを作ります。ブラウザは一覧を読み込み、選んだ名字を含むデータと表示する家紋を読み込みます。
- `pnpm check`でコードの検査、型の検査、Vitest、サイトのビルドを実行します。
- `pnpm test:browser`でポート9576を使い、ChromiumでPlaywrightのテストを実行します。

### ライセンス

[KANJIDIC2](https://www.edrdg.org/wiki/KANJIDIC_Project.html)は電子辞書研究開発グループ（EDRDG）のものです。
`data/`に含まれるKANJIDIC2の漢字の意味には、[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)と[EDRDGの利用条件](https://www.edrdg.org/edrdg/licence.html)が適用されます。
出典を表示したUnihanの意味には[Unicode License v3](https://www.unicode.org/license.txt)が適用されます。

毎月、Jishoの新しい版があればpnpmで更新します。[EDRDG](https://www.edrdg.org/kanjidic/kanjidic2.xml.gz)から`data/raw/kanjidic2.xml.gz`を更新し、`pnpm data`と`pnpm check`を実行します。

[出典とライセンス](NOTICE.md)と[画面の日本語と英語](docs/strings-ja.md)もご覧ください。
