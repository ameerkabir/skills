import { globSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SOCIAL_NETWORKS } from "../src/utils/shop-details";
import { SERVICE_GROUPS } from "../src/utils/catalogue";

const seed = JSON.parse(readFileSync("seed/seed.json", "utf8"));
const field = (collection: string, slug: string) =>
	seed.collections.find((c: any) => c.slug === collection).fields.find((f: any) => f.slug === slug);

it("every label a template uses can be edited in the CMS", () => {
	const seeded = new Set(seed.content.ui_strings.map((row: any) => row.data.key));
	const used = globSync("src/**/*.astro").flatMap((file) => [...readFileSync(file, "utf8").matchAll(/t\["([\w.]+)"\]/g)].map((m) => m[1]));
	expect(used.length).toBeGreaterThan(0);
	expect([...new Set(used)].filter((key) => !seeded.has(key))).toEqual([]);
});

it("CMS select options match what the code renders", () => {
	const network = field("shop_details", "social_links").validation.subFields.find((f: any) => f.slug === "network");
	expect([...network.options].sort()).toEqual(Object.keys(SOCIAL_NETWORKS).sort());
	expect(field("services", "group").validation.options).toEqual([...SERVICE_GROUPS]);
	const icons = readFileSync("src/components/Icon.astro", "utf8");
	for (const icon of field("services", "icon").validation.options) {
		expect(icons).toContain(`\t${icon}: '`);
	}
});
