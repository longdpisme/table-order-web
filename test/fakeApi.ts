import { act } from "@testing-library/react";
import { vi } from "vitest";
import type { ApiError, ClientMessage, ServerMessage } from "../src/contract.ts";

type Request = { call: string; token: string | null; body: unknown };
type Answer = { status: number; body?: unknown } | "offline";

/** Canned answers over HTTP, and a socket that the test speaks for. */
export class FakeApi {
	readonly requests: Request[] = [];
	readonly sockets: FakeSocket[] = [];
	readonly #answers = new Map<string, Answer[]>();

	constructor() {
		const { sockets } = this;
		vi.stubGlobal("fetch", (url: string, init: RequestInit) => this.#fetch(url, init));
		vi.stubGlobal(
			"WebSocket",
			class extends FakeSocket {
				constructor() {
					super();
					sockets.push(this);
				}
			},
		);
	}

	/** `call` is like "POST /login". The last answer repeats. */
	answer(call: string, ...answers: Answer[]): void {
		this.#answers.set(call, answers);
	}

	fail(call: string, error: ApiError): void {
		this.answer(call, { status: 400, body: { error } });
	}

	get socket(): FakeSocket {
		const socket = this.sockets.at(-1);
		if (!socket) throw new Error("no socket was opened");
		return socket;
	}

	/** Everything sent to one call. */
	bodies(call: string): unknown[] {
		return this.requests
			.filter((request) => request.call === call)
			.map(({ body }) => body);
	}

	async #fetch(url: string, init: RequestInit): Promise<Response> {
		const call = `${init.method} ${url.replace("http://api.test", "")}`;
		const headers = new Headers(init.headers);
		const body = typeof init.body === "string" ? JSON.parse(init.body) : init.body;
		this.requests.push({ call, token: headers.get("Authorization"), body });
		const answers = this.#answers.get(call) ?? [{ status: 204 }];
		const answer = answers.length > 1 ? answers.shift() : answers[0];
		if (!answer || answer === "offline") throw new TypeError("Failed to fetch");
		const text = answer.body === undefined ? null : JSON.stringify(answer.body);
		return new Response(text, { status: answer.status });
	}
}

export class FakeSocket {
	static readonly OPEN = 1;
	readyState = 0;
	readonly sent: ClientMessage[] = [];
	onopen: (() => void) | null = null;
	onmessage: ((event: { data: string }) => void) | null = null;
	onclose: ((event: { code: number }) => void) | null = null;

	send(text: string): void {
		this.sent.push(JSON.parse(text));
	}

	close(): void {
		this.readyState = 3;
	}

	open(): void {
		this.readyState = 1;
		act(() => this.onopen?.());
	}

	receive(message: ServerMessage): void {
		act(() => this.onmessage?.({ data: JSON.stringify(message) }));
	}

	lose(code = 1006): void {
		this.readyState = 3;
		act(() => this.onclose?.({ code }));
	}
}
