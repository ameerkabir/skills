import { expect, test } from "@playwright/test";

async function openMenuIfCollapsed(page: import("@playwright/test").Page): Promise<void> {
	const toggle = page.locator(".nav-toggle");
	if (await toggle.isVisible()) {
		await toggle.click();
		await expect(page.locator("#site-menu")).toBeVisible();
	}
}

test("home page shows the hero and links to registration", async ({ page }) => {
	await page.goto("/");
	await expect(page.locator(".hero h1")).toBeVisible();
	await expect(page.locator('.hero a[href^="/register"]')).toBeVisible();
});

// getRelativeLocaleUrl adds a trailing slash, hence the optional `/` in URL patterns.
test("language switcher moves between English and Arabic", async ({ page }) => {
	await page.goto("/about");
	await openMenuIfCollapsed(page);
	await page.locator(".lang-switcher").click();
	await expect(page).toHaveURL(/\/ar\/about\/?$/);
	await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

	await openMenuIfCollapsed(page);
	await page.locator(".lang-switcher").click();
	await expect(page).toHaveURL(/(?<!\/ar)\/about\/?$/);
	await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
});

test("internal links keep the Arabic prefix", async ({ page }) => {
	await page.goto("/ar");
	await openMenuIfCollapsed(page);
	const hrefs = await page.locator("#site-menu a.site-nav__link, #site-menu a.site-nav__cta").evaluateAll((links) =>
		links.map((a) => a.getAttribute("href") ?? ""),
	);
	expect(hrefs.length).toBeGreaterThan(0);
	for (const href of hrefs) {
		expect(href, href).toMatch(/^\/ar(\/|$)/);
	}
});

test("every primary menu link resolves", async ({ page, request }) => {
	await page.goto("/");
	const hrefs = await page.locator("#site-menu a").evaluateAll((links) => links.map((a) => a.getAttribute("href") ?? ""));
	for (const href of hrefs.filter((h) => h.startsWith("/"))) {
		expect((await request.get(href)).status(), href).toBe(200);
	}
});

test("footer carries the builder credit in each language", async ({ page }) => {
	await page.goto("/");
	const en = await page.locator(".site-footer__credit").textContent();
	await page.goto("/ar");
	const ar = await page.locator(".site-footer__credit").textContent();
	expect(en?.trim()).toBeTruthy();
	expect(ar?.trim()).toBeTruthy();
	expect(ar).not.toBe(en);
});

test("header shows a logo that loads", async ({ page }) => {
	await page.goto("/");
	const logo = page.locator(".site-header__logo");
	await expect(logo).toBeVisible();
	expect(await logo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
});

test("favicon link resolves", async ({ page, request }) => {
	await page.goto("/");
	const href = await page.locator('head link[rel="icon"]').first().getAttribute("href");
	expect((await request.get(href!)).status(), href!).toBe(200);
});

test("a service card opens its own page", async ({ page }) => {
	await page.goto("/services");
	await page.locator(".card__link").first().click();
	await expect(page).toHaveURL(/\/services\/[^/]+\/?$/);
	await expect(page.locator("h1")).toBeVisible();
	await page.goto("/ar/services");
	await page.locator(".card__link").first().click();
	await expect(page).toHaveURL(/\/ar\/services\/[^/]+\/?$/);
});

test("contact page shows CMS details beside the form", async ({ page }) => {
	await page.goto("/contact");
	await expect(page.locator(".contact-details")).toBeVisible();
	await expect(page.locator("form[data-endpoint]")).toBeVisible();
});

test("events list splits upcoming and past and opens an event", async ({ page }) => {
	await page.goto("/events");
	await expect(page.locator("h2", { hasText: /upcoming/i })).toBeVisible();
	await expect(page.locator("h2", { hasText: /past/i })).toBeVisible();
	await page.locator(".event-card a.card__link").first().click();
	await expect(page).toHaveURL(/\/events\/[^/]+\/?$/);
	await expect(page.locator("h1")).toBeVisible();
	await page.goto("/ar/events");
	await page.locator(".event-card a.card__link").first().click();
	await expect(page).toHaveURL(/\/ar\/events\/[^/]+\/?$/);
});

test("each language canonicalises to itself and links its alternate", async ({ page }) => {
	for (const [path, canonical] of [["/services", "/services"], ["/ar/services", "/ar/services"], ["/ar", "/ar"]] as const) {
		await page.goto(path);
		await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${canonical}$`));
		await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
	}
});

test("404 and form confirmation pages are noindex", async ({ page }) => {
	await page.goto("/this-page-does-not-exist");
	await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
	await page.goto("/register/success");
	await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
