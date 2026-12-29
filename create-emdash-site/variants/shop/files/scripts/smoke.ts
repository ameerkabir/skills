#!/usr/bin/env node
// HTTP acceptance check against a running site.
//
//   node scripts/smoke.ts                        # this project's dev server: every page + test form submissions
//   node scripts/smoke.ts https://example.org    # remote: read-only, fixed pages only, warns about sample details
//
// Exits 1 on any failure.
import { CONTACT_ENDPOINT, NOT_FOUND_PATH, SAMPLE_CONTACT, pagesToCheck, placeholdersIn } from "../tests/acceptance.ts";
import { isLocalUrl, resolveBaseUrl } from "../tests/dev-server.ts";

let base: string;
try {
	base = resolveBaseUrl(process.argv[2] ?? process.env.BASE_URL);
} catch (err) {
	console.error((err as Error).message);
	process.exit(1);
}
const local = isLocalUrl(base);
let failed = 0;

async function check(label: string, path: string, expected: number, init?: RequestInit): Promise<void> {
	let problem = "";
	try {
		const res = await fetch(base + path, { redirect: "manual", ...init });
		const body = await res.text();
		if (res.status !== expected) {
			problem = `status ${res.status}, expected ${expected}: ${body.slice(0, 200)}`;
		} else if (!init && !/<h1[\s>]/.test(body)) {
			problem = "no <h1> on the page";
		}
		const leftovers = local || init ? [] : placeholdersIn(body);
		if (leftovers.length > 0) {
			console.warn(`  WARN  ${label}: sample details still showing: ${leftovers.join(", ")}`);
		}
	} catch (err) {
		problem = String(err);
	}
	if (problem) {
		failed++;
	}
	console.log(problem ? `  FAIL  ${label}: ${problem}` : `  ok    ${label}`);
}

function post(body: unknown): RequestInit {
	return { method: "POST", headers: { "content-type": "application/json", origin: base }, body: JSON.stringify(body) };
}

console.log(`Smoke test: ${base}`);
for (const path of pagesToCheck(local)) {
	await check(`GET ${path}`, path, 200);
}
await check(`GET ${NOT_FOUND_PATH}`, NOT_FOUND_PATH, 404);
if (local) {
	await check("POST contact (valid)", CONTACT_ENDPOINT, 200, post(SAMPLE_CONTACT));
	await check("POST contact (bad email)", CONTACT_ENDPOINT, 400, post({ ...SAMPLE_CONTACT, email: "nope" }));
}
if (failed > 0) {
	console.error(`${failed} failed`);
	process.exit(1);
}
