// Build-time facts that can't live in the CMS because Cloudflare and the email
// provider need them before the site starts. Everything a visitor reads is
// edited in the admin instead. Imported by astro.config.mjs and cloudflare.config.ts.

/** Worker, D1 and R2 names derive from this. Don't rename it after the first deploy. */
export const PROJECT_NAME = "%%PROJECT_NAME%%";

export const SITE_NAME = "%%SITE_NAME%%";

/** Live domain without a scheme. Empty = serve on *.workers.dev only. */
export const DOMAIN: string = "%%DOMAIN%%";

/** Sender of the site's emails. Its domain must be onboarded for Cloudflare Email Sending. */
export const EMAIL_FROM = "%%EMAIL_FROM%%";
