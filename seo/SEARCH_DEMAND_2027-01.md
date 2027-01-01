# Search demand update, January 2027

Source: the owner's Search Console property, web search, last three months, read on 1 January 2027. This repository is public, so account figures are left out.

## What the data showed
- Queries cluster around extracting PDF pages, volumetric weight, cubic metres, container volume, QR codes and barcodes.
- Localised container pages ranked best relative to their content, but only repeated one sentence and had no dimensions table.
- Fourteen English tool titles were labels ("Sign PDF") rather than the task people search for.
- The QR and barcode pages had two internal links each.
- The five pages under `/ali-hamza/marketing/` were in no sitemap.
- Many crawled pages are not indexed. Search Console reports no manual action or security issue.

## What changed
| Change | Where |
|---|---|
| Titles and descriptions for 14 English tool pages | `scripts/search-demand-content.cjs` |
| Container dimensions and capacity table, title and description, 10 languages | same; figures read from `public/assets/cargo-core.js` |
| 1 CBM equivalents and formula by unit, 10 languages | same |
| Links to the QR and barcode tools from seven related pages | same |
| Separate sitemap for the marketing pages | `scripts/install-marketing.cjs`, `robots.txt` |

Check: `node scripts/test-search-demand.cjs` after the production build.

## Open
- Localised copy needs a native read, as with the rest of the site.
- Compare Search Console coverage and impressions four and eight weeks after release.

## Second change: fewer, stronger pages
- 301 short translated PDF tool, blog and guide pages are `noindex,follow` and out of the sitemaps and hreflang (`scripts/unlisted-pages.cjs`, `scripts/focus-index.cjs`). They stay online and in the language menu. The owner asked for this on 1 January 2027.
- Translated home, image and shipping pages stay indexable, and so do the full-length Chinese guides.
- To bring a language back, expand its pages, then narrow the pattern and `EXPECTED`.
- Split PDF can save each page as its own PDF in a ZIP.
- Worked tables on the volumetric weight, cubic feet, cubic metre and Euro pallet calculators.

## Third change: help sections on five English tool pages
- Added to the A4/A3 DPI calculator, Organize PDF, PDF to Text, Sign PDF and Remove Pages.
- Examples use the input format each tool accepts. The test runs the page-list examples through the tools' own parsing functions and compares the pixel table with the calculator.
- If one of these tools changes its input rules, output name or limits, update its section in `scripts/search-demand-content.cjs`.
