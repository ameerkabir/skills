import { expect, it, vi } from "vitest";

const getEmDashCollection = vi.fn();
vi.mock("emdash", () => ({ getEmDashCollection: (...args: unknown[]) => getEmDashCollection(...args) }));

const { getUiStrings } = await import("./ui-strings");

it("maps key/text rows and drops malformed ones", async () => {
	getEmDashCollection.mockResolvedValue({
		entries: [
			{ data: { key: "contact.submit", text: "Send" } },
			{ data: { key: 42, text: "bad key" } },
			{ data: { key: "bad.text", text: null } },
		],
	});
	expect(await getUiStrings()).toEqual({ "contact.submit": "Send" });
});
