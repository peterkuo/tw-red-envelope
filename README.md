# Taiwan Red & White Envelope Guide (`tw-red-envelope`)

> **Region-specific (TW)**: Designed specifically for **Taiwan (`data-region="TW"`)** wedding red envelopes (紅包) and funeral white envelopes (白包 / 奠儀) in New Taiwan Dollars (`TWD` / `NT$`). Product UI is provided in Traditional Chinese (`zh-TW`) and English (`en`), with automatic English fallback for other locales.

- **Recommended Amounts**: Suggests auspicious Taiwan wedding even-number amounts (`1,200` to `36,000`, avoiding `4` and odd thousands like `3,000` / `5,000`) and traditional Taiwan funeral odd-number amounts (`1,100` to `10,100`) by relationship, venue/occasion tier, and attendee count.
- **Vertical Calligraphy Template**: Live right-to-left vertical envelope preview with selectable greeting/condolence idioms, optional local-only recipient/sender customization, sealing reminder, and one-tap copy/share.
- **100% Local & Offline-Ready**: Zero uploads, zero external runtime dependencies, standalone `offline.html` download (`Ctrl+S` / `⌘S`), and independent browser/installed PWA caching.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/tw-red-envelope/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. To keep a fixed version, download its offline HTML (`Ctrl+S`, `⌘S`, or **? → Download offline HTML**).

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

Written under the pen name **TaiOne**. [MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
