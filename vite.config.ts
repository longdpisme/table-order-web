import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

export default defineConfig(({ command, mode }) => {
	const env = loadEnv(mode, process.cwd());
	if (command === "build" && !env.VITE_API_URL) throw new Error("Set VITE_API_URL to build");
	return {
		plugins: [react(), tailwindcss()],
		resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
		server: { port: 5173, strictPort: true },
		test: {
			environment: "jsdom",
			include: ["test/**/*.test.{ts,tsx}"],
			setupFiles: ["test/setup.ts"],
			env: { VITE_API_URL: "http://api.test" },
		},
	};
});
