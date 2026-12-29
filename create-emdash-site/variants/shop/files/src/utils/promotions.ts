export interface Promotion {
	title: string;
	text: string;
	badge: string;
	placement: "bar" | "card";
	style: "accent" | "dark" | "light";
	buttonLabel: string;
	buttonUrl: string;
	image: unknown;
	/** Last day of the offer, or null when it has no end date. */
	endsAt: Date | null;
}

function text(value: unknown): string {
	return typeof value === "string" ? value.trim() : "";
}

function date(value: unknown): Date | null {
	if (!value) {
		return null;
	}
	const parsed = value instanceof Date ? value : new Date(String(value));
	return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** Promotions that are switched on and inside their start/end dates, in the order given. */
export function livePromotions(entries: object[], now = new Date()): Promotion[] {
	const rows = entries as Record<string, unknown>[];
	return rows
		.filter((row) => {
			const starts = date(row.starts_at);
			const ends = date(row.ends_at);
			return !!row.active && (!starts || starts <= now) && (!ends || ends > now);
		})
		.map((row) => ({
			title: text(row.title),
			text: text(row.text),
			badge: text(row.badge),
			placement: row.placement === "bar" ? "bar" : "card",
			style: row.style === "dark" || row.style === "light" ? row.style : "accent",
			buttonLabel: text(row.button_label),
			buttonUrl: text(row.button_url),
			image: row.image ?? null,
			endsAt: date(row.ends_at),
		}));
}
