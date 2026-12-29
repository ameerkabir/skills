import { z } from "zod";

export const contactSchema = z.object({
	name: z.string().trim().min(1).max(200),
	email: z.email().max(254),
	phone: z.string().trim().max(50).optional(),
	/** What the message is about: a service, a product, or anything else. */
	topic: z.string().trim().max(200).optional(),
	/** Make and model, e.g. "iPhone 13". */
	device: z.string().trim().max(200).optional(),
	message: z.string().trim().min(1).max(5000),
	/** Honeypot: hidden in the form, so only bots fill it. */
	website: z.string().optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;

/** Header values must stay on one line. */
function oneLine(value: string): string {
	return value.replace(/\s+/g, " ").trim();
}

export function contactEmail(input: ContactInput, siteName: string) {
	const about = input.topic ? ` about ${input.topic}` : "";
	return {
		subject: oneLine(`[${siteName}] ${input.name}${about}`),
		text: [
			`Name: ${input.name}`,
			`Email: ${input.email}`,
			input.phone ? `Phone: ${input.phone}` : null,
			input.topic ? `About: ${input.topic}` : null,
			input.device ? `Device: ${input.device}` : null,
			"",
			input.message,
		]
			.filter((line) => line !== null)
			.join("\n"),
		replyTo: input.email,
	};
}

/** The address set under Shop details → "Send messages to", or null when it's blank or malformed. */
export function notifyAddress(details: Record<string, unknown> | undefined): string | null {
	const parsed = z.email().safeParse(typeof details?.notify_email === "string" ? details.notify_email.trim() : "");
	return parsed.success ? parsed.data : null;
}
