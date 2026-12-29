export const SERVICE_GROUPS = ["repair", "trade", "accessory"] as const;
export type ServiceGroup = (typeof SERVICE_GROUPS)[number];

/** Split services into the page's sections, keeping their order. Unknown groups count as repairs; empty ones are dropped. */
export function groupServices<T extends { data: Record<string, any> }>(services: T[]): { group: ServiceGroup; services: T[] }[] {
	const groupOf = (service: T): ServiceGroup => (SERVICE_GROUPS.includes(service.data.group) ? service.data.group : "repair");
	return SERVICE_GROUPS.map((group) => ({ group, services: services.filter((s) => groupOf(s) === group) })).filter(
		(section) => section.services.length > 0,
	);
}

/** 289 → "£289", 9.5 → "£9.50"; null when no price is set. */
export function formatPrice(price: unknown): string | null {
	if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
		return null;
	}
	return new Intl.NumberFormat("%%LOCALE%%", {
		style: "currency",
		currency: "%%CURRENCY%%",
		minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
	}).format(price);
}

export interface IncludedItem {
	item: string;
	price: string;
}

/** Rows of a service's "What we do" list; rows without a name are dropped. */
export function includedItems(rows: unknown): IncludedItem[] {
	if (!Array.isArray(rows)) {
		return [];
	}
	return rows
		.map((row) => ({ item: String(row?.item ?? "").trim(), price: String(row?.price ?? "").trim() }))
		.filter((row) => row.item);
}

/** Contact page link that pre-fills what the message is about. */
export function enquiryHref(topic: string): string {
	return `/contact?about=${encodeURIComponent(topic)}`;
}

/** Topics for the contact form's select, with the pre-filled one added when it isn't a service. */
export function contactTopics(services: string[], other: string, requested: string | null): { options: string[]; selected: string } {
	const wanted = (requested ?? "").trim().slice(0, 200);
	const options = [...services, other];
	if (wanted && !options.includes(wanted)) {
		options.unshift(wanted);
	}
	return { options, selected: wanted };
}
