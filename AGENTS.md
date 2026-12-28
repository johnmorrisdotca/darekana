# darekana

## Facts

| | |
| --- | --- |
| Package | `@johnmorrisdotca/darekana` 0.1.0, MIT code, see NOTICE.md for data |
| Board | `modules` |
| Title prefix and area | `darekana` |
| Ports | 9575 for the page, 9576 for tests, 9577 to 9599 reserved |
| Build | `pnpm build` writes the package to `dist/` from `data/` |
| Checks | `pnpm check` builds the package before `pnpm test` and builds the site. `pnpm test:browser` checks the site in a browser. |
| Page | <https://johnmorrisdotca.github.io/darekana/>, published by `pages.yml`; `pnpm dev` on 127.0.0.1:9575 |
| Data | `pnpm data` uses the saved replies in `data/raw/` |

Use published packages with pnpm and the workspace release age rules.
Use one request at a time, a second apart, with the user agent `darekana-data/0.1`.
Count notable people only. Keep character meanings, family history and crest ownership distinct.
Use recorded facts and show missing data plainly. Include only people born before 1868.
Keep the English and Japanese texts together and update `docs/strings-ja.md` with the page.
