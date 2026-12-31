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
- Decide whether thin localised tool pages stay indexable. Nothing was marked noindex here.
