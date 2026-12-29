import { describe, expect, it } from "vitest";
import { phoneHref, shopDetails, whatsappHref } from "./shop-details";

describe("phone links", () => {
	it("strips formatting for tel: links", () => {
		expect(phoneHref("07700 900000")).toBe("tel:07700900000");
		expect(phoneHref("+44 (0)7700 900000")).toBe("tel:+447700900000");
		expect(phoneHref("")).toBeNull();
	});

	it("adds the UK country code for WhatsApp", () => {
		expect(whatsappHref("07700 900000")).toBe("https://wa.me/447700900000");
		expect(whatsappHref("+44 (0)7700 900000")).toBe("https://wa.me/447700900000");
		expect(whatsappHref("")).toBeNull();
	});
});

describe("shopDetails", () => {
	it("is empty, not broken, when the entry doesn't exist", () => {
		expect(shopDetails(undefined)).toMatchObject({ phone: "", phoneHref: null, addressLines: [], hours: [], social: [] });
	});

	it("drops incomplete rows, unknown networks and links that aren't http(s)", () => {
		const details = shopDetails({
			address: "1 High Street\r\n\nTown",
			map_url: "javascript:alert(1)",
			opening_hours: [{ days: "Sun", hours: "Closed" }, { days: "Mon" }, null],
			social_links: [
				{ network: "tiktok", url: "https://www.tiktok.com/@shop" },
				{ network: "facebook", url: "javascript:alert(1)" },
				{ network: "myspace", url: "https://myspace.com/shop" },
			],
		});
		expect(details.addressLines).toEqual(["1 High Street", "Town"]);
		expect(details.mapUrl).toBeNull();
		expect(details.hours).toEqual([{ days: "Sun", hours: "Closed" }]);
		expect(details.social).toEqual([{ network: "tiktok", label: "TikTok", href: "https://www.tiktok.com/@shop" }]);
	});
});
