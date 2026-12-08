/** Plain text → paragraphs, split on blank lines. Single line breaks are kept. */
export function splitParagraphs(text: string): string[] {
	return text
		.split(/\r?\n\s*\r?\n/)
		.map((part) => part.trim())
		.filter(Boolean);
}
