import { getEmDashCollection } from "emdash";

/**
 * Button labels, headings and form messages live in the `ui_strings`
 * collection. Look keys up with a literal fallback, e.g.
 * `t["contact.submit"] ?? "Send message"`, so a deleted row never renders blank.
 */
export async function getUiStrings(): Promise<Record<string, string>> {
	const { entries } = await getEmDashCollection("ui_strings", { limit: 500 });
	return Object.fromEntries(
		entries
			.filter((e) => typeof e.data.key === "string" && typeof e.data.text === "string")
			.map((e) => [e.data.key as string, e.data.text as string]),
	);
}
