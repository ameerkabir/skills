import { describe, expect, it } from "vitest";
import { contactEmail, contactSchema, notifyAddress } from "./contact";

const valid = { name: "Sam", email: "sam@example.com", message: "Hi" };

describe("contactSchema", () => {
	it("requires name, a real email and a message", () => {
		expect(contactSchema.safeParse(valid).success).toBe(true);
		expect(contactSchema.safeParse({ ...valid, email: "nope" }).success).toBe(false);
		expect(contactSchema.safeParse({ ...valid, message: "  " }).success).toBe(false);
		expect(contactSchema.safeParse({ ...valid, name: undefined }).success).toBe(false);
	});
});

describe("contactEmail", () => {
	it("replies to the customer and leaves out blank lines for missing details", () => {
		const mail = contactEmail(valid, "Shop");
		expect(mail.replyTo).toBe("sam@example.com");
		expect(mail.subject).toBe("[Shop] Sam");
		expect(mail.text).not.toMatch(/Phone:|About:|Device:/);
	});

	it("includes the topic and device", () => {
		const mail = contactEmail({ ...valid, topic: "Phone repairs", device: "iPhone 13" }, "Shop");
		expect(mail.subject).toBe("[Shop] Sam about Phone repairs");
		expect(mail.text).toContain("Device: iPhone 13");
	});

	it("keeps the subject on one line", () => {
		expect(contactEmail({ ...valid, name: "Sam\r\nBcc: x@example.com" }, "Shop").subject).not.toMatch(/[\r\n]/);
	});
});

describe("notifyAddress", () => {
	it("accepts a valid address and rejects blank or malformed ones", () => {
		expect(notifyAddress({ notify_email: " shop@example.com " })).toBe("shop@example.com");
		expect(notifyAddress({ notify_email: "shop" })).toBeNull();
		expect(notifyAddress({})).toBeNull();
		expect(notifyAddress(undefined)).toBeNull();
	});
});
