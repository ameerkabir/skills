// Pure helpers for the search-engine tags Base.astro emits. Kept free of
// `astro:*` and `cloudflare:*` imports so they can be unit-tested.
import type { ShopDetails } from "./shop-details";

/** The public origin: the configured site URL when set, else the request's. */
export function siteOrigin(configured: string | undefined, requestOrigin: string): string {
	return (configured?.trim() || requestOrigin).replace(/\/+$/, "");
}

/** Canonical URL for the current page: no query string, no trailing slash. */
export function canonicalUrl(origin: string, pathname: string): string {
	return `${origin}${pathname.replace(/\/+$/, "")}`;
}

/** JSON for a <script> block. `<` is escaped so CMS text can't close the tag. */
export function jsonLd(data: Record<string, unknown>): string {
	return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function localBusiness(input: {
	origin: string;
	name: string;
	description: string;
	logoUrl: string;
	details: ShopDetails;
}): Record<string, unknown> {
	const { origin, name, description, logoUrl, details } = input;
	return {
		"@context": "https://schema.org",
		"@type": "%%SCHEMA_TYPE%%",
		"@id": `${origin}/#business`,
		name,
		url: origin,
		description,
		logo: logoUrl,
		image: logoUrl,
		...(details.phone ? { telephone: details.phone } : {}),
		...(details.email ? { email: details.email } : {}),
		...(details.addressLines.length ? { address: details.addressLines.join(", ") } : {}),
		...(details.mapUrl ? { hasMap: details.mapUrl } : {}),
		...(details.social.length ? { sameAs: details.social.map((link) => link.href) } : {}),
	};
}
