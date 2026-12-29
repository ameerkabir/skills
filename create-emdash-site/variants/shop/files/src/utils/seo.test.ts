import { describe, expect, it } from "vitest";
import { canonicalUrl, jsonLd, localBusiness, siteOrigin } from "./seo";
import { shopDetails } from "./shop-details";

it("siteOrigin prefers the configured URL and trims slashes", () => {
	expect(siteOrigin("https://example.org/", "http://localhost:4321")).toBe("https://example.org");
	expect(siteOrigin("  ", "http://localhost:4321")).toBe("http://localhost:4321");
});

it("canonicalUrl drops the trailing slash", () => {
	expect(canonicalUrl("https://e.org", "/services/")).toBe("https://e.org/services");
	expect(canonicalUrl("https://e.org", "/")).toBe("https://e.org");
});

it("jsonLd can't be used to close the script tag", () => {
	expect(jsonLd({ name: "</script><script>" })).not.toContain("</script>");
});

describe("localBusiness", () => {
	const base = { origin: "https://e.org", name: "Shop", description: "d", logoUrl: "https://e.org/logo.png" };

	it("includes only the details that are filled in", () => {
		expect(Object.keys(localBusiness({ ...base, details: shopDetails({}) }))).not.toEqual(expect.arrayContaining(["telephone"]));
		const full = localBusiness({ ...base, details: shopDetails({ phone: "07700 900000", address: "1 High St\nTown" }) });
		expect(full).toMatchObject({ telephone: "07700 900000", address: "1 High St, Town" });
	});
});
