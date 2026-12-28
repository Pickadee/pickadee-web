import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "pickadee-interest",
		compatibilityDate: "2026-12-17",
		entrypoint,
		domains: ["api.pickadee.org"],
		// No logs or traces: a request can carry an email address.
		observability: { enabled: false },
		env: {
			DB: bindings.d1({ name: "pickadee-interest" }),
		},
	},
});
