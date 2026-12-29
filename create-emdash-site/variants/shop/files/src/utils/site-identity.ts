/** Resolved media reference from getSiteSettings() */
export interface MediaReference {
	mediaId: string;
	alt?: string;
	url?: string;
}

export interface SiteIdentitySettings {
	title?: string;
	tagline?: string;
	logo?: MediaReference;
	favicon?: MediaReference;
}

// Used only until Settings in the admin has a value.
export const DEFAULTS = { title: "%%SITE_NAME%%", tagline: "%%TAGLINE%%" } as const;

export function resolveSiteIdentity(settings?: SiteIdentitySettings) {
	return {
		siteTitle: settings?.title || DEFAULTS.title,
		siteTagline: settings?.tagline || DEFAULTS.tagline,
		siteLogo: settings?.logo?.url ? settings.logo : null,
		siteFavicon: settings?.favicon?.url ?? null,
	};
}
