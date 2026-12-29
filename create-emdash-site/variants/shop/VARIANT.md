# Shop variant

An English site for a repair or retail shop: homepage with offers, services, product catalogue (enquiry only, no checkout), about, and a contact form that saves to the CMS and sends an email. Baseline: EmDash **1.8** / Astro 7 / `@astrojs/cloudflare` 15 on the `cloudflare:starter` scaffold, which uses `cloudflare.config.ts` and `cf deploy`, not `wrangler.jsonc`.

## Brief tokens

`.emdash/site-brief.json` → `tokens`; all are in `brief.example.json`. `apply-overlay.mjs` rejects empty values.

| Token | Notes |
| --- | --- |
| `PROJECT_NAME` | kebab-case Worker/D1 name; R2 is `<PROJECT_NAME>-media` |
| `SITE_NAME`, `TAGLINE`, `CREDIT` | |
| `DOMAIN` | no scheme. If undecided use a placeholder, then set `DOMAIN = ""` in `site.config.ts` |
| `EMAIL_FROM`, `CONTACT_TO` | sender (domain onboarded for Email Sending) and first recipient. The recipient is edited in the CMS afterwards |
| `INK`, `ACCENT`, `ON_ACCENT` | dark colour, accent, and text on the accent. Check `ON_ACCENT` on `ACCENT` is at least 4.5:1 |
| `LOGO_INITIALS` | placeholder logo |
| `LOCALE`, `TIMEZONE`, `CURRENCY` | e.g. `en-GB`, `Europe/London`, `GBP` |
| `SCHEMA_TYPE` | schema.org business type, e.g. `MobilePhoneStore`, `Store` |
| `EMDASH_VERSION` | the installed version |

## Pages

| Page | Route | Source |
| --- | --- | --- |
| Home | `/` | `homepage/home`, live `promotions`, services and products marked "Show on homepage", `shop_details/shop` |
| Services | `/services`, `/services/[slug]` | `services`, grouped by `group` (repair, trade, accessory) |
| Shop | `/shop`, `/shop/[slug]`, `/shop/category/[slug]` | `products` + `product_category` taxonomy |
| Contact | `/contact` | `pages/contact` intro, `shop_details`, form. `?about=` pre-fills the topic |
| About, Privacy, others | `/[slug]` | `pages` |

To adapt to another trade, change the services, products, categories and copy in `seed/seed.json`. To drop the shop, remove `src/pages/shop/`, `ProductList`/`ProductCard`, the `products` collection and taxonomy, their seed content and menu links, and their `PAGES` entries.

## Scaffold files to delete after the overlay

`src/pages/posts/`, `src/pages/category/`, `src/pages/tag/`.

## Config edits (scaffold files, edit in place)

- **`astro.config.mjs`**: import `EMAIL_FROM`, `SITE_NAME` from `./site.config.ts`; add `fonts`: a display face on `--font-display` and a body face on `--font-body`, self-hosted with `fontProviders.local()` from `@fontsource-variable/*` packages (`options.variants[].src` points at the latin `wght-normal.woff2`), so builds need no font service; add to `emdash()`: `plugins: [cloudflareEmail({ from: { email: EMAIL_FROM, name: SITE_NAME } }), siteFormsPlugin({ rateLimit: process.env.NODE_ENV === "production" })]`.
- **`cloudflare.config.ts`**: use `PROJECT_NAME` for the Worker, D1, R2 (`-media`) and the `EMDASH_ROOMS` worker; add `EMAIL: bindings.sendEmail()`; when `DOMAIN` is set, add `domains: [DOMAIN]` and `EMDASH_SITE_URL: bindings.text(...)`; set `workersDev: true`.
- **`package.json`**: `name`, `emdash.label`; dependencies `"site-forms": "workspace:*"`, `zod`; dev dependencies `vitest`, `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-astro`, `astro-eslint-parser`, `@playwright/test`; scripts `lint`, `lint:fix`, `test`, `sync-schema`, `dev:up`, `smoke`, `test:e2e` as in the community variant.
- **`tsconfig.json`** `include`: add `site.config.ts`, `tests`, `scripts/**/*.ts`, `playwright.config.ts`, `plugins`.
- **`pnpm-workspace.yaml`**: `packages: ["plugins/*"]`. **`.gitignore`**: `test-results/`, `playwright-report/`.

## Logo

Replace the placeholders in `public/`: `logo.svg` (light background), `logo-dark.svg` (dark), `mark.svg` (favicon), and add `logo.png`, the default share image. Text in the SVGs must be outlines. An upload in the admin overrides the bundled files.

## Sample content

The seed holds sample phone, address, hours, social links, products and offers. `pnpm smoke <live-url>` warns while any are still showing. Put "replace the sample details", "get the privacy page approved" and "check the offers are real" on the launch board.
Never invent prices, warranties or turnaround times for the owner; leave the field blank.

## Acceptance

`tests/acceptance.ts` drives `pnpm smoke` (HTTP) and is shared with `pnpm test:e2e` (Playwright, desktop + mobile), which also confirms a submitted message reaches the CMS and is not readable without signing in. `tests/seed.test.ts` keeps labels and select options in step with the templates.
