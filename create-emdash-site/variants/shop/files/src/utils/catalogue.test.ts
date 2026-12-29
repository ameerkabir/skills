import { describe, expect, it } from "vitest";
import { contactTopics, enquiryHref, formatPrice, groupServices, includedItems } from "./catalogue";

describe("groupServices", () => {
	it("orders sections, keeps service order and drops empty sections", () => {
		const s = (id: string, group?: string) => ({ id, data: { group } });
		const result = groupServices([s("a", "accessory"), s("b", "repair"), s("c")]);
		expect(result.map((r) => [r.group, r.services.map((x) => x.id)])).toEqual([
			["repair", ["b", "c"]],
			["accessory", ["a"]],
		]);
	});
});

describe("formatPrice", () => {
	it("shows pennies only when needed, and nothing without a price", () => {
		expect(formatPrice(289)).toMatch(/289$/);
		expect(formatPrice(9.5)).toMatch(/9\.50$/);
		expect(formatPrice(0)).toMatch(/0$/);
		expect(formatPrice(null)).toBeNull();
		expect(formatPrice(-1)).toBeNull();
	});
});

describe("includedItems", () => {
	it("tolerates missing prices and malformed rows", () => {
		expect(includedItems([{ item: "Screen", price: "£50" }, { item: "Battery" }, { price: "£1" }, null])).toEqual([
			{ item: "Screen", price: "£50" },
			{ item: "Battery", price: "" },
		]);
		expect(includedItems(undefined)).toEqual([]);
	});
});

describe("contact topics", () => {
	it("encodes the topic in the link", () => {
		expect(enquiryHref("Buy & sell")).toBe("/contact?about=Buy%20%26%20sell");
	});

	it("selects a known topic and adds an unknown one", () => {
		expect(contactTopics(["Repairs"], "Other", "Repairs")).toEqual({ options: ["Repairs", "Other"], selected: "Repairs" });
		expect(contactTopics(["Repairs"], "Other", "iPhone 13")).toEqual({ options: ["iPhone 13", "Repairs", "Other"], selected: "iPhone 13" });
		expect(contactTopics(["Repairs"], "Other", null).selected).toBe("");
	});
});
