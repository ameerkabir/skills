import { type APIRequestContext, type Page, expect, test } from "@playwright/test";
import { SAMPLE_CONTACT } from "../acceptance.ts";

async function signIn(request: APIRequestContext): Promise<void> {
	expect((await request.post("/_emdash/api/auth/dev-bypass", { headers: { "x-emdash-request": "1" } })).ok()).toBe(true);
}

async function openMenuIfCollapsed(page: Page): Promise<void> {
	const toggle = page.locator(".nav-toggle");
	if (await toggle.isVisible()) {
		await toggle.click();
	}
	await expect(page.locator("#site-menu")).toBeVisible();
}

test("homepage shows services, offers, products and shop details from the CMS", async ({ page }) => {
	await page.goto("/");
	await expect(page.locator(".hero h1")).toBeVisible();
	await expect(page.locator(".picker li")).not.toHaveCount(0);
	await expect(page.locator(".promo")).toHaveCount(2);
	await expect(page.locator(".promo-bar")).toHaveCount(1);
	await expect(page.locator(".product")).not.toHaveCount(0);
	await expect(page.locator("main address")).toBeVisible();
});

test("every menu link, the logo and the favicon resolve", async ({ page, request }) => {
	await page.goto("/");
	await openMenuIfCollapsed(page);
	const urls = await page.locator("#site-menu a, .footer__nav a").evaluateAll((links) => links.map((a) => a.getAttribute("href") ?? ""));
	const favicon = await page.locator('head link[rel="icon"]').first().getAttribute("href");
	for (const url of new Set([...urls, favicon!])) {
		expect((await request.get(url)).status(), url).toBe(200);
	}
	expect(await page.locator(".header__logo").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test("no page scrolls sideways", async ({ page }) => {
	for (const path of ["/", "/services", "/services/phone-repairs", "/shop", "/contact"]) {
		await page.goto(path);
		expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), path).toBeLessThanOrEqual(0);
	}
});

test("a service leads to a contact form about that service", async ({ page }) => {
	await page.goto("/services");
	await page.getByRole("link", { name: "Laptop repairs" }).click();
	await page.getByRole("link", { name: "Ask about this" }).click();
	await expect(page.locator('select[name="topic"]')).toHaveValue("Laptop repairs");
});

test("shop categories filter products", async ({ page }) => {
	await page.goto("/shop");
	const all = await page.locator(".product").count();
	await page.locator(".filters").getByRole("link", { name: "Phones", exact: true }).click();
	await expect(page).toHaveURL(/\/shop\/category\/phones$/);
	await expect(page.locator(".product")).toHaveCount(1);
	expect(all).toBeGreaterThan(1);
});

test("a contact message is confirmed and saved in the CMS", async ({ page, request }, info) => {
	const name = `[test] ${info.project.name} ${Date.now()}`;
	await page.goto("/contact");
	await page.locator('input[name="name"]').fill(name);
	await page.locator('input[name="email"]').fill(SAMPLE_CONTACT.email);
	await page.locator('select[name="topic"]').selectOption(SAMPLE_CONTACT.topic);
	await page.locator('textarea[name="message"]').fill(SAMPLE_CONTACT.message);
	await page.locator('button[type="submit"]').click();
	await expect(page.locator("[data-notice]")).toHaveClass(/notice--success/);

	await signIn(request);
	const saved = await (await request.get("/_emdash/api/content/contact_messages?limit=100")).text();
	expect(saved).toContain(name);
});

test("contact messages can't be read without signing in", async ({ request }) => {
	expect((await request.get("/_emdash/api/content/contact_messages")).status()).toBe(401);
});

test("an incomplete contact form isn't sent", async ({ page }) => {
	await page.goto("/contact");
	await page.locator('button[type="submit"]').click();
	await expect(page.locator('input[name="name"]')).toHaveJSProperty("validity.valueMissing", true);
	await expect(page.locator("[data-notice]")).toBeHidden();
});

test("pages have one canonical and the 404 is noindex", async ({ page }) => {
	await page.goto("/services?x=1");
	await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/services$/);
	await page.goto("/this-page-does-not-exist");
	await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
});
