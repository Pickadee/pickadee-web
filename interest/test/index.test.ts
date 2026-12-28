import { env, exports } from "cloudflare:workers";
import { beforeAll, expect, it } from "vite-plus/test";
import schema from "../migrations/0001_interest.sql?raw";

const post = (path: string, body: unknown, origin = "https://pickadee.org") =>
	exports.default.fetch(`https://example.com${path}`, {
		method: "POST",
		headers: { Origin: origin },
		body: JSON.stringify(body),
	});

beforeAll(async () => {
	await env.DB.batch(
		schema
			.split(";")
			.filter((s) => s.trim())
			.map((s) => env.DB.prepare(s)),
	);
});

it("adds one to the platform's count at each click", async () => {
	expect((await post("/want", { platform: "mac" })).status).toBe(204);
	await post("/want", { platform: "mac" });
	await post("/want", { platform: "windows" });
	const { results } = await env.DB.prepare(
		"SELECT platform, count FROM wants ORDER BY platform",
	).all();
	expect(results).toEqual([
		{ platform: "mac", count: 2 },
		{ platform: "windows", count: 1 },
	]);
});

it("keeps an address once per platform, in lower case", async () => {
	await post("/email", { platform: "mac", email: " Ann@Example.com " });
	await post("/email", { platform: "mac", email: "ann@example.com" });
	const { results } = await env.DB.prepare("SELECT email, platform FROM emails").all();
	expect(results).toEqual([{ email: "ann@example.com", platform: "mac" }]);
});

it("refuses what it cannot count", async () => {
	expect((await post("/want", { platform: "linux" })).status).toBe(400);
	expect((await post("/email", { platform: "mac", email: "not an address" })).status).toBe(400);
	expect((await post("/want", { platform: "mac" }, "https://elsewhere.example")).status).toBe(403);
	expect((await post("/other", { platform: "mac" })).status).toBe(404);
});
