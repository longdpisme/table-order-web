import { liveUrl } from "./api.ts";
import type { ConnectionEvent } from "./connection.ts";
import { retryDelay } from "./connection.ts";
import {
	type ClientMessage,
	closeCodes,
	type GuestState,
	type ServerMessage,
	type StaffState,
} from "./contract.ts";

export type StateOf = { guest: GuestState; staff: StaffState };

const pingEvery = 30_000;
const pongWithin = 10_000;
const slowAfter = 5_000;

/** Keeps one socket open, and opens the next one when it dies. */
export class LiveSocket<As extends keyof StateOf> {
	readonly #as: As;
	readonly #token: string;
	readonly #tell: (event: ConnectionEvent<StateOf[As]>) => void;
	readonly #abort = new AbortController();
	readonly #slowTimer: number;
	#socket: WebSocket | null = null;
	#failures = 0;
	#retryTimer = 0;
	#pingTimer = 0;
	#pongTimer = 0;

	constructor(as: As, token: string, tell: (event: ConnectionEvent<StateOf[As]>) => void) {
		this.#as = as;
		this.#token = token;
		this.#tell = tell;
		const { signal } = this.#abort;
		window.addEventListener("online", () => this.#wake(), { signal });
		// phones freeze timers in the background
		document.addEventListener("visibilitychange", () => this.#wake(), { signal });
		this.#slowTimer = window.setTimeout(() => tell({ kind: "slow" }), slowAfter);
		this.#open();
	}

	close(): void {
		this.#abort.abort();
		this.#drop();
		window.clearTimeout(this.#retryTimer);
		window.clearTimeout(this.#slowTimer);
	}

	#open(): void {
		const socket = new WebSocket(liveUrl());
		this.#socket = socket;
		socket.onopen = () => {
			this.#say({ kind: "hello", as: this.#as, token: this.#token });
			this.#pingTimer = window.setInterval(() => this.#ping(), pingEvery);
		};
		socket.onmessage = ({ data }) => this.#receive(JSON.parse(data));
		socket.onclose = ({ code }) => this.#lost(code);
	}

	#receive(message: ServerMessage): void {
		window.clearTimeout(this.#pongTimer);
		if (message.kind !== this.#as) return;
		this.#failures = 0;
		this.#tell({ kind: "state", state: message.state as StateOf[As] });
	}

	#lost(code: number): void {
		this.#drop();
		if (code === closeCodes.invalidToken) {
			this.#abort.abort();
			this.#tell({ kind: "refused", as: this.#as });
			return;
		}
		this.#tell({ kind: "lost" });
		this.#retryTimer = window.setTimeout(
			() => this.#open(),
			retryDelay(this.#failures),
		);
		this.#failures += 1;
	}

	#wake(): void {
		if (document.visibilityState === "hidden") return;
		if (this.#socket !== null) {
			this.#ping();
			return;
		}
		window.clearTimeout(this.#retryTimer);
		this.#open();
	}

	#ping(): void {
		if (this.#socket?.readyState !== WebSocket.OPEN) return;
		this.#say({ kind: "ping" });
		window.clearTimeout(this.#pongTimer);
		// dead wifi can leave a socket open for minutes
		this.#pongTimer = window.setTimeout(
			() => this.#lost(closeCodes.timeout),
			pongWithin,
		);
	}

	#say(message: ClientMessage): void {
		this.#socket?.send(JSON.stringify(message));
	}

	#drop(): void {
		window.clearInterval(this.#pingTimer);
		window.clearTimeout(this.#pongTimer);
		if (this.#socket === null) return;
		this.#socket.onopen = null;
		this.#socket.onmessage = null;
		this.#socket.onclose = null;
		this.#socket.close();
		this.#socket = null;
	}
}
