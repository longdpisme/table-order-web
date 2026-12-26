import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// cloud sessions have this browser and cannot download another
const installed = "/opt/pw-browsers/chromium";
const apiDir = process.env.API_DIR ?? ".api";

export const pins = { admin: "111111", staff: "222222" };

export default defineConfig({
	testDir: "e2e",
	forbidOnly: !!process.env.CI,
	outputDir: "test-results",
	use: {
		baseURL: "http://localhost:5173",
		trace: "retain-on-failure",
		launchOptions: existsSync(installed) ? { executablePath: installed } : {},
	},
	webServer: [
		{
			command: "node dist/main.js",
			cwd: apiDir,
			url: "http://localhost:3000/health",
			env: {
				ADMIN_PIN: pins.admin,
				STAFF_PIN: pins.staff,
				TOKEN_SECRET: "only-for-tests-on-this-machine-123456",
				WEB_ORIGIN: "http://localhost:5173",
				// a fresh database for every run
				DATABASE_URL: `file:data/e2e-${Date.now()}.sqlite`,
			},
		},
		{ command: "npm start", url: "http://localhost:5173" },
	],
});
