import { expect, it } from "vitest";
import { PAGES, pagesToCheck, placeholdersIn } from "./acceptance.ts";

it("checks every page locally, and only fixed pages on a live site", () => {
	expect(pagesToCheck(true)).toEqual([...PAGES]);
	expect(pagesToCheck(false)).toEqual(["/", "/services", "/shop", "/contact"]);
});

it("spots sample details left on a live page", () => {
	expect(placeholdersIn("<p>Call 07700 900000</p>")).toEqual(["07700 900000"]);
	expect(placeholdersIn("<p>Call us</p>")).toEqual([]);
});
