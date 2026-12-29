// The `shop_details` entry (slug `shop`) → values the templates can render.
// Everything is optional: a blank field is left out of the page.

export const SOCIAL_NETWORKS = {
	facebook: "Facebook",
	instagram: "Instagram",
	tiktok: "TikTok",
	whatsapp: "WhatsApp",
	youtube: "YouTube",
	x: "X",
	snapchat: "Snapchat",
	linkedin: "LinkedIn",
} as const;

export type SocialNetwork = keyof typeof SOCIAL_NETWORKS;

export interface SocialLink {
	network: SocialNetwork;
	label: string;
	href: string;
}

export interface OpeningHours {
	days: string;
	hours: string;
}

export interface ShopDetails {
	phone: string;
	phoneHref: string | null;
	whatsappHref: string | null;
	email: string;
	addressLines: string[];
	mapUrl: string | null;
	hours: OpeningHours[];
	social: SocialLink[];
}

function text(value: unknown): string {
	return typeof value === "string" ? value.trim() : "";
}

function rows(value: unknown): Record<string, unknown>[] {
	return Array.isArray(value) ? value.filter((row) => !!row && typeof row === "object") : [];
}

function httpUrl(value: unknown): string | null {
	const url = text(value);
	return /^https?:\/\//i.test(url) ? url : null;
}

/** "+44 (0)7700 900000" → "+447700900000"; null when there are no digits. */
export function phoneHref(phone: string): string | null {
	const cleaned = phone.replace(/\(0\)/g, "").replace(/[^\d+]/g, "");
	return /\d/.test(cleaned) ? `tel:${cleaned}` : null;
}

/** UK numbers may be typed as 07…; WhatsApp needs the country code without + or 0. */
export function whatsappHref(number: string): string | null {
	const digits = number.replace(/\(0\)/g, "").replace(/\D/g, "").replace(/^00/, "").replace(/^0/, "44");
	return digits ? `https://wa.me/${digits}` : null;
}

export function shopDetails(entry: object | undefined): ShopDetails {
	const data = entry as Record<string, unknown> | undefined;
	const phone = text(data?.phone);
	return {
		phone,
		phoneHref: phoneHref(phone),
		whatsappHref: whatsappHref(text(data?.whatsapp)),
		email: text(data?.email),
		addressLines: text(data?.address).split(/\r?\n/).map((line) => line.trim()).filter(Boolean),
		mapUrl: httpUrl(data?.map_url),
		hours: rows(data?.opening_hours)
			.map((row) => ({ days: text(row.days), hours: text(row.hours) }))
			.filter((row) => row.days && row.hours),
		social: rows(data?.social_links).flatMap((row) => {
			const network = text(row.network) as SocialNetwork;
			const href = httpUrl(row.url);
			return href && Object.hasOwn(SOCIAL_NETWORKS, network) ? [{ network, label: SOCIAL_NETWORKS[network], href }] : [];
		}),
	};
}
