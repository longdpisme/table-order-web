import type { ApiError, ErrorResponse } from "./contract.ts";

const base = import.meta.env.VITE_API_URL;
const timeout = 20_000;

/** What the API says, or that it could not be reached. */
export type Problem = ApiError | { code: "offline" };

export type Result<T> = { kind: "ok"; body: T } | { kind: "failed"; problem: Problem };

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type Call = <T = void>(method: Method, path: string, body?: object) => Promise<Result<T>>;

export function caller(token: string | null): Call {
	return async <T>(method: Method, path: string, body?: object): Promise<Result<T>> => {
		const headers = new Headers();
		if (token) headers.set("Authorization", `Bearer ${token}`);
		if (body)
			headers.set(
				"Content-Type",
				body instanceof Blob ? body.type : "application/json",
			);
		const payload = body instanceof Blob ? body : JSON.stringify(body);
		try {
			const response = await fetch(base + path, {
				method,
				headers,
				...(payload === undefined ? {} : { body: payload }),
				signal: AbortSignal.timeout(timeout),
			});
			const text = await response.text();
			if (response.ok)
				return {
					kind: "ok",
					body: (text ? JSON.parse(text) : undefined) as T,
				};
			return {
				kind: "failed",
				problem: (JSON.parse(text) as ErrorResponse).error,
			};
		} catch {
			// no network, or a proxy page instead of our JSON
			return { kind: "failed", problem: { code: "offline" } };
		}
	};
}

export function imageUrl(id: number): string {
	return `${base}/images/${id}`;
}

export function liveUrl(): string {
	return `${base.replace(/^http/, "ws")}/live`;
}
