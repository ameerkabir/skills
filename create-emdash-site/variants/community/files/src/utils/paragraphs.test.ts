import { describe, expect, it } from "vitest";
import { splitParagraphs } from "./paragraphs";

describe("splitParagraphs", () => {
	it("splits on blank lines and keeps single line breaks", () => {
		expect(splitParagraphs("One\nstill one\n\n\nTwo\r\n\r\nThree\n")).toEqual(["One\nstill one", "Two", "Three"]);
	});

	it("returns nothing for blank text", () => {
		expect(splitParagraphs("  \n\n ")).toEqual([]);
	});
});
