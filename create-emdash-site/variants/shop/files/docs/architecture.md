# %%SITE_NAME%%: architecture

EmDash %%EMDASH_VERSION%% on Astro, deployed to Cloudflare Workers (D1 `DB`, R2 `MEDIA`, Email Sending `EMAIL`). Config: `site.config.ts` and `cloudflare.config.ts`.

## Where to edit what (`/_emdash/admin`)

| In the admin | What it controls |
| --- | --- |
| Settings | Shop name, tagline, logo, favicon |
| Shop → Shop details | Phone, WhatsApp, email, address, map link, opening hours, social links, who receives contact messages, footer logo |
| Shop → Promotions | Homepage offers (`card`) and the strip on every page (`bar`), each with an on/off switch, dates, colour, badge, image and link |
| Shop → Services | `/services`, each service page, and the homepage list ("Show on homepage") |
| Shop → Products | `/shop`. Categories are the `product_category` taxonomy |
| Shop → Contact messages | Messages from the form. They stay drafts, so they are never public |
| Site → Homepage | Homepage heading, buttons, steps, background photo and section headings |
| Site → Pages | About, Privacy, the contact page intro, and any new page (served at `/<slug>`) |
| Site → Labels | Buttons, form labels and messages |
| Menus | `primary` and `footer` navigation |

Homepage and Shop details are single entries. Keep their slugs `home` and `shop`: the templates look them up by slug.

## Contact form

`POST /_emdash/api/plugins/site-forms/contact` → validate → honeypot → 5 per hour per IP → save → email. The email goes to Shop details → "Send messages to", with reply-to set to the customer. If email isn't set up or fails, the message is still in the admin and a warning is logged.

There is no online checkout. Product pages link to the contact form.

## Secrets

| Name | Where | Purpose |
| --- | --- | --- |
| `EMDASH_ENCRYPTION_KEY` | Worker secret, local `.env` | Encrypts plugin secrets; back it up |
| `EMDASH_TOKEN` | GitHub secret | CI schema sync (schema read/write scopes) |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | GitHub secrets | CI deploy |
| `SITE_URL`, `DEPLOY_ENABLED` | GitHub variables | Live URL; `true` turns on the deploy job |
