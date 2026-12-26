import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { App } from "../src/App.tsx";
import type { Role } from "../src/contract.ts";
import { saveSession } from "../src/session.ts";

export function openApp(path: string) {
	return render(
		<MemoryRouter initialEntries={[path]}>
			<App />
		</MemoryRouter>,
	);
}

export function signIn(role: Role): void {
	saveSession({ token: `${role}-token`, role, expiresAt: Date.now() + 60_000 });
}
