import { definePlugin, PluginRouteError } from "emdash";
import type { PluginDescriptor } from "emdash";
import { contactEmail, contactSchema, notifyAddress } from "./contact";
import { allowSubmission } from "./rate-limit";
import { retryOnSlugConflict } from "./slug-retry";

// Public endpoint for the contact page:
//   POST /_emdash/api/plugins/site-forms/contact -> a `contact_messages` entry + an email
// The entry is created first, so a message is never lost when email fails.
// The recipient is "Send messages to" in the CMS entry shop_details/shop.

const ID = "site-forms";
const VERSION = "1.0.0";
const CAPABILITIES = ["content:read", "content:write", "email:send"] as const;

export interface SiteFormsOptions {
	/** Per-IP submission limit. Pass `process.env.NODE_ENV === "production"` so local test runs aren't throttled. */
	rateLimit?: boolean;
}

export function siteFormsPlugin(options: SiteFormsOptions = {}): PluginDescriptor {
	return { id: ID, version: VERSION, format: "native", entrypoint: "site-forms", capabilities: [...CAPABILITIES], options };
}

export function createPlugin(options: SiteFormsOptions = {}) {
	return definePlugin({
		id: ID,
		version: VERSION,
		capabilities: [...CAPABILITIES],
		routes: {
			contact: {
				public: true,
				methods: ["POST"],
				handler: async (ctx) => {
					const parsed = contactSchema.safeParse(ctx.input);
					if (!parsed.success) {
						throw PluginRouteError.badRequest("VALIDATION_FAILED", parsed.error.issues.map((i) => i.path.join(".")));
					}
					const { website, ...input } = parsed.data;
					if (website) {
						return { ok: true };
					}
					if (options.rateLimit !== false && !(await allowSubmission(ctx.kv, "contact", ctx.requestMeta.ip))) {
						throw new PluginRouteError("RATE_LIMITED", "Too many submissions", 429);
					}

					const { name, ...fields } = input;
					const content = ctx.content!;
					await retryOnSlugConflict(() => content.create!("contact_messages", { title: name, ...fields }));

					try {
						const { items } = await content.list("shop_details", { where: { status: "published" }, limit: 1 });
						const to = notifyAddress(items[0]?.data);
						if (to && ctx.email) {
							await ctx.email.send({ to, ...contactEmail(input, ctx.site.name) });
						} else {
							ctx.log.warn("[site-forms] message saved but not emailed: no recipient or no email provider");
						}
					} catch (err) {
						ctx.log.warn("[site-forms] message saved but the email failed", { error: String(err) });
					}
					return { ok: true };
				},
			},
		},
	});
}

export default createPlugin;
