import { describe, expect, it } from "vitest";
import { DEFAULTS, resolveSiteIdentity } from "./site-identity";

describe("resolveSiteIdentity", () => {
	it("prefers admin settings and falls back to the defaults", () => {
		expect(resolveSiteIdentity({ title: "T", tagline: "L" })).toMatchObject({ siteTitle: "T", siteTagline: "L" });
		expect(resolveSiteIdentity(undefined).siteTitle).toBe(DEFAULTS.title);
	});

	it("returns the logo and favicon only when they resolve to a url", () => {
		expect(resolveSiteIdentity({ logo: { mediaId: "1" } }).siteLogo).toBeNull();
		expect(resolveSiteIdentity({ logo: { mediaId: "1", url: "/l.png" } }).siteLogo?.url).toBe("/l.png");
		expect(resolveSiteIdentity({ favicon: { mediaId: "2", url: "/i.png" } }).siteFavicon).toBe("/i.png");
	});
});
