# PWA Kit storefront — Sanity integration (reference)

A PWA Kit storefront extending [`@salesforce/retail-react-app`](https://developer.salesforce.com/docs/commerce/pwa-kit-managed-runtime/guide/retail-react-app.html) via the [Template Extensibility](https://developer.salesforce.com/docs/commerce/pwa-kit-managed-runtime/guide/template-extensibility.html) overrides pattern, with a Sanity integration wired in on top.

> This app is **an example, not a template.** Study the patterns in `overrides/app/sanity/` and the server wiring as a reference for your own storefront; don't treat it as a drop-in production starting point.

## Getting started

### Requirements

- Node.js 18+ and npm 9+
- A Sanity project with the SFCC cartridge already syncing data (see [`../../sfcc-cartridge/README.md`](../../sfcc-cartridge/README.md))

### Run locally

```bash
npm install
npm start
```

The storefront will be available at http://localhost:3000.

### Deploy to Managed Runtime

```bash
npm run push -- -m "Message to help you recognize this bundle"
```

This pushes to the Managed Runtime project that matches the `name` field in `package.json`; use `-s` to target a different project. Access to [Runtime Admin](https://runtime.commercecloud.com/) is required — see [Push and Deploy Bundles](https://developer.salesforce.com/docs/commerce/pwa-kit-managed-runtime/guide/pushing-and-deploying-bundles.html).

## Sanity integration

All Sanity-specific code lives under [`overrides/app/sanity/`](./overrides/app/sanity/):

- `lib/client.js`, `lib/server.js` — browser and server clients, with the API token confined to the server side
- `lib/queries.js` — GROQ queries defined with `defineQuery()`
- `lib/named-queries.js` — server + client allow-list of registered queries (the proxy executes ONLY these; see file header for the "how to add a query" recipe)
- `lib/named-query-params.js` — per-name parameter validators used by the proxy to sanitize incoming params (no third-party validator dep)
- `lib/queryStore.js` — SSR query store and `useSanityQuery(queryName, params)` hook (first arg is a registered name, not raw GROQ)
- `lib/image.js`, `lib/utils.js` — image URL builder and link/marketing helpers
- `components/SanityLink.jsx`, `components/visual-editing.jsx`, `components/draft-mode-indicator.jsx`

The server wiring in [`overrides/app/ssr.js`](./overrides/app/ssr.js) adds three things on top of the standard PWA Kit server:

- `GET /api/preview/enable` and `GET /api/preview/disable` — draft-mode entry points driven by the Sanity Presentation tool, using [`@sanity/preview-url-secret`](https://github.com/sanity-io/preview-url-secret) to validate the secret and set an HTTP-only signed cookie.
- Preview middleware that reads the `__sanity_preview` cookie and populates `res.locals` so downstream code can swap in a preview-enabled Sanity client per request.
- `POST /api/sanity/query/:name` — a server-side GROQ proxy keyed by a named-query allow-list. The browser sends only a registered name plus typed params (never raw GROQ); the server looks up the query in `lib/named-queries.js`, validates params via `lib/named-query-params.js`, and executes against the published or preview client. Unknown names return 404, invalid params return 400. The API token never leaves the server.

[`overrides/app/components/_app-config/index.jsx`](./overrides/app/components/_app-config/index.jsx) swaps the Sanity server client per request and mounts `DraftModeIndicator` and `SanityVisualEditing`.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `SANITY_STUDIO_PROJECT_ID` | Sanity project ID |
| `SANITY_STUDIO_DATASET` | Sanity dataset name |
| `SANITY_STUDIO_API_VERSION` | Sanity API version date string, e.g. `2025-05-30` |
| `SANITY_INTEGRATION_ENABLED` | Feature flag — set to `false` to disable all Sanity rendering |
| `SANITY_API_READ_TOKEN` | Server-only viewer token for preview/draft mode — never expose to the browser |
| `SANITY_PREVIEW_COOKIE_JS_READABLE` | Optional. When set to `true`, the `__sanity_preview` cookie is issued with `httpOnly: false` so the floating `DraftModeIndicator` banner can render outside the Studio iframe. Intended for **staging/dev only** — set via MRT Environment Settings. **Never enable in production:** doing so re-introduces BLOCKER-6 (a session-elevating cookie readable from JS). When unset, the cookie is `httpOnly` and the in-page banner self-suppresses — editors use the Sanity Presentation tool's own UI. |

> **Preview mode needs cookies.** Preview relies on the `__sanity_preview` cookie being set and read server-side. Locally, set `localAllowCookies: true` in the `options` object in `ssr.js`. On Managed Runtime, enable the equivalent cookie-handling setting in the dashboard for your environment, otherwise MRT will strip the cookie and preview will not work.

## Localization

See the [Localization README](./translations/README.md) for setup instructions for translations.

## Further reading

- [Sanity Connect for Salesforce Commerce Cloud](https://www.sanity.io/docs/apis-and-sdks/sanity-connect-for-salesforce-commerce-cloud) — see **Part 3: Integrate your storefront** for the full walkthrough of the patterns used here.
- [Sanity Connect for SFCC — configuration reference](https://www.sanity.io/docs/apis-and-sdks/sanity-connect-sfcc-configuration-reference).
- [PWA Kit and Managed Runtime documentation](https://developer.salesforce.com/docs/commerce/pwa-kit-managed-runtime/overview).
