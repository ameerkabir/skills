import { describe, expect, it } from "vitest";
import { livePromotions } from "./promotions";

const now = new Date("2027-01-15T12:00:00Z");
const titles = (rows: Record<string, unknown>[]) => livePromotions(rows, now).map((p) => p.title);

describe("livePromotions", () => {
	it("shows only promotions that are switched on (the CMS stores 0/1)", () => {
		expect(titles([{ title: "on", active: 1 }, { title: "off", active: 0 }, { title: "unset" }])).toEqual(["on"]);
	});

	it("respects start and end dates, given as strings or Dates", () => {
		expect(
			titles([
				{ title: "future", active: 1, starts_at: "2027-02-01T00:00:00Z" },
				{ title: "past", active: 1, ends_at: new Date("2027-01-01T00:00:00Z") },
				{ title: "current", active: 1, starts_at: "2027-01-01T00:00:00Z", ends_at: "2027-02-01T00:00:00Z" },
			]),
		).toEqual(["current"]);
	});

	it("falls back to an accent card for unknown options and ignores a broken date", () => {
		expect(livePromotions([{ title: "x", active: 1, placement: "?", style: null, ends_at: "soon" }], now)[0]).toMatchObject({
			placement: "card",
			style: "accent",
			endsAt: null,
		});
	});
});
