// Single source of truth for what "the site works" means. scripts/smoke.ts
// (HTTP checks) and tests/e2e (browser checks) both read this. When a page is
// added or dropped, edit PAGES here.

/** Paths that must render 200. */
export const PAGES = [
	"/",
	"/services",
	"/services/phone-repairs",
	"/shop",
	"/shop/sample-phone",
	"/shop/category/phones",
	"/about",
	"/contact",
	"/privacy",
] as const;

/** Pages an editor may delete or rename, so a live site needn't have them. */
const SAMPLE_PAGES: readonly string[] = ["/services/phone-repairs", "/shop/sample-phone", "/shop/category/phones", "/about", "/privacy"];

export function pagesToCheck(includeSamples: boolean): string[] {
	return PAGES.filter((path) => includeSamples || !SAMPLE_PAGES.includes(path));
}

export const NOT_FOUND_PATH = "/this-page-does-not-exist";

export const CONTACT_ENDPOINT = "/_emdash/api/plugins/site-forms/contact";

/** Marked so test rows are easy to spot and delete in the admin. */
export const SAMPLE_CONTACT = {
	name: "[test] Visitor",
	email: "visitor@example.com",
	topic: "Phone repairs",
	device: "iPhone 13",
	message: "Automated acceptance check.",
};

/** Sample values from seed.json that customers must never see. */
const PLACEHOLDERS = ["07700 900000", "hello@example.com", "1 Example Street", "Sample offer", "Draft: check this page"];

export function placeholdersIn(html: string): string[] {
	return PLACEHOLDERS.filter((text) => html.includes(text));
}
