import { env, exports } from "cloudflare:workers";
import { beforeAll, expect, it } from "vite-plus/test";
import schema from "../migrations/0001_interest.sql?raw";
import onceADay from "../migrations/0002_once_a_day.sql?raw";

const post = (
	path: string,
	body: unknown,
	origin = "https://pickadee.org",
	address = "192.0.2.1",
) =>
	exports.default.fetch(`https://example.com${path}`, {
		method: "POST",
		headers: { Origin: origin, "CF-Connecting-IP": address },
		body: JSON.stringify(body),
	});

beforeAll(async () => {
	await env.DB.batch(
		(schema + onceADay)
			.split(";")
			.filter((s) => s.trim())
			.map((s) => env.DB.prepare(s)),
	);
});

it("counts a platform once per address and day", async () => {
	expect((await post("/want", { platform: "mac" })).status).toBe(204);
	expect((await post("/want", { platform: "mac" })).status).toBe(204);
	await post("/want", { platform: "mac" }, undefined, "192.0.2.2");
	await post("/want", { platform: "windows" });
	const { results } = await env.DB.prepare(
		"SELECT platform, count FROM wants ORDER BY platform",
	).all();
	expect(results).toEqual([
		{ platform: "mac", count: 2 },
		{ platform: "windows", count: 1 },
	]);
	const kept = await env.DB.prepare("SELECT who FROM seen").all<{ who: string }>();
	expect(kept.results).toHaveLength(3);
	expect(kept.results.some((row) => row.who.includes("192.0.2"))).toBe(false);
});

it("forgets yesterday's addresses at the next click", async () => {
	await env.DB.batch([
		env.DB.prepare("INSERT INTO salts (day, salt) VALUES ('2000-01-01', 'old')"),
		env.DB.prepare("INSERT INTO seen (day, who) VALUES ('2000-01-01', 'someone')"),
	]);
	await post("/want", { platform: "mac" });
	const old = await env.DB.prepare(
		"SELECT day FROM seen WHERE day = '2000-01-01' UNION ALL SELECT day FROM salts WHERE day = '2000-01-01'",
	).all();
	expect(old.results).toEqual([]);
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
