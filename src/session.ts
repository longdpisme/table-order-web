import type { LoginResponse } from "./contract.ts";

const key = "staff-session";

export function savedSession(now = Date.now()): LoginResponse | null {
	const saved = localStorage.getItem(key);
	if (saved === null) return null;
	const session = JSON.parse(saved) as LoginResponse;
	return session.expiresAt > now ? session : null;
}

export function saveSession(session: LoginResponse): void {
	localStorage.setItem(key, JSON.stringify(session));
}

export function forgetSession(): void {
	localStorage.removeItem(key);
}
