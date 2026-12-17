# 0016. English and Arabic, with a right-to-left layout

- Status: Accepted
- Date: 2026-12-17

## Context

Sarwa is based in the UAE and offers its app in English and Arabic. We wanted a language switcher in the top bar, with Arabic laid out right to left as Arabic readers expect. We chose two languages rather than one per market: they are the ones Sarwa offers, and every extra language without a native review adds visible mistakes. Indian and Japanese finance apps mostly default to English anyway.

## Decision

- **The language is in the URL.** Every route lives under `app/[lang]` (`/en/stocks/AAPL`, `/ar/stocks/AAPL`), following the Next.js internationalization guide. The root layout reads it with `next/root-params` and sets `<html lang dir>`. Both languages are prerendered, so Arabic pages are as fast as English ones (429 static pages), and a link always opens in the language it was shared in.
- **Bare URLs find your language.** `proxy.ts` redirects `/stocks/AAPL` to your saved choice (a `sarwa-lang` cookie set by the switcher), then your browser's language, then English. The same proxy upper-cases tickers (`/stocks/aapl` → `/stocks/AAPL`) before rendering. When the page itself did this redirect, the cached redirect for `aapl` landed on the same file as `AAPL` on case-insensitive file systems (Windows, macOS) and the real page redirected to itself.
- **Independent of the market.** The language and the market picker are separate choices, so you can follow the UAE market in English, as most Sarwa users do.
- **Typed dictionaries, no library.** `app/lib/i18n/dictionaries/en.ts` is the source; `ar.ts` must match its type, and a test checks that every key exists in both. Server Components use `getI18n()`, Client Components `useI18n()`. Counts go through `Intl.PluralRules`, because Arabic has six plural forms. Signals are returned as structured messages and written per language when shown.
- **Numbers stay Latin.** Prices, percentages, tickers and company names keep Latin script and Western digits in both languages, as on Gulf trading platforms. Signed values sit in left-to-right elements and tickers in `<bdi>`, so `-0.5%` and `2222.SR` don't get reordered inside Arabic text. Charts and the ticker tape run left to right in both languages.
- **Mirrored layout with logical classes.** Spacing and position use logical utilities (`ms-`, `pe-`, `start-`, `text-end`), so the sidebar, table alignment and menus mirror automatically. Arrows that mean "next" flip. IBM Plex Sans Arabic (via `next/font`, no new package) covers Arabic letters, since Geist has none. It is listed after Geist, so Latin text keeps Geist.
- **Switching reloads the page.** The switcher links straight to the same page in the other language, with its query, as a full load. That cleanly swaps `lang`, `dir` and fonts on `<html>`, which client navigation would have to patch around the theme class.

## Alternatives considered

- **A cookie instead of the URL**: every page would read the cookie at request time and lose static prerendering, and a shared link could open in the wrong language.
- **next-intl**: a good library, but our needs (two dictionaries, placeholders, plurals) fit in about 100 lines without a new dependency.
- **Following the market** (UAE market ⇒ Arabic): simpler, but it ties two unrelated choices together.
- **Arabic-Indic digits** (٣٤٫٥): correct Arabic, but Gulf finance apps use Western digits, and mixing systems makes prices harder to compare.

## Consequences

Every page is built twice, which roughly doubles build output. All UI text must go through the dictionaries and all spacing must be logical; CLAUDE.md and the `new-component` skill now say so. The Arabic text was written without a professional review and should get one before real use. Adding a language means a dictionary file and an entry in `LOCALES`.
