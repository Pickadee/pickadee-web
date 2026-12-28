// Counts who wants Pickadee on which platform, and keeps the email of those who offer one.
// A click stores nothing about the visitor: only the day's count for that platform goes up.
import { env } from "cloudflare:workers";

const ORIGINS = ["https://pickadee.org", "https://www.pickadee.org", "http://localhost:3000"];
const PLATFORMS = new Set(["windows", "mac"]);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// shortcut: nothing limits how often one visitor posts, add a Cloudflare rate limiting rule if the counts get stuffed.
export default {
	async fetch(request) {
		const origin = request.headers.get("Origin") ?? "";
		const allowed = ORIGINS.includes(origin);
		const reply = (status: number) =>
			new Response(null, {
				status,
				headers: {
					"Access-Control-Allow-Origin": allowed ? origin : ORIGINS[0],
					"Access-Control-Allow-Headers": "Content-Type",
					"Access-Control-Allow-Methods": "POST",
					Vary: "Origin",
				},
			});
		if (request.method === "OPTIONS") {
			return reply(204);
		}
		if (request.method !== "POST" || !allowed) {
			return reply(403);
		}

		let body: { platform?: unknown; email?: unknown } = {};
		try {
			const sent: unknown = JSON.parse((await request.text()).slice(0, 1000));
			if (typeof sent === "object" && sent !== null) {
				body = sent;
			}
		} catch {
			return reply(400);
		}
		const platform = String(body.platform);
		if (!PLATFORMS.has(platform)) {
			return reply(400);
		}
		const day = new Date().toISOString().slice(0, 10);

		const { pathname } = new URL(request.url);
		if (pathname === "/want") {
			await env.DB.prepare(
				"INSERT INTO wants (day, platform, count) VALUES (?, ?, 1) ON CONFLICT (day, platform) DO UPDATE SET count = count + 1",
			)
				.bind(day, platform)
				.run();
			return reply(204);
		}
		if (pathname === "/email") {
			const email = String(body.email).trim().toLowerCase();
			if (email.length > 254 || !EMAIL.test(email)) {
				return reply(400);
			}
			await env.DB.prepare("INSERT OR IGNORE INTO emails (email, platform, day) VALUES (?, ?, ?)")
				.bind(email, platform, day)
				.run();
			return reply(204);
		}
		return reply(404);
	},
} satisfies ExportedHandler;
