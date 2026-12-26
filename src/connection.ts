/** What the screen knows. `reconnecting` keeps the last state, null before the first one. */
export type Connection<State> =
	| { kind: "connecting"; isSlow: boolean }
	| { kind: "live"; state: State }
	| { kind: "reconnecting"; state: State | null }
	| { kind: "invalidTable" }
	| { kind: "needsPin" };

export type ConnectionEvent<State> =
	| { kind: "state"; state: State }
	| { kind: "lost" }
	| { kind: "slow" }
	| { kind: "refused"; as: "guest" | "staff" };

export function nextConnection<State>(
	connection: Connection<State>,
	event: ConnectionEvent<State>,
): Connection<State> {
	switch (event.kind) {
		case "state":
			return { kind: "live", state: event.state };
		case "slow":
			return connection.kind === "connecting"
				? { kind: "connecting", isSlow: true }
				: connection;
		case "lost":
			return { kind: "reconnecting", state: stateOf(connection) };
		case "refused":
			return { kind: event.as === "guest" ? "invalidTable" : "needsPin" };
	}
}

export function stateOf<State>(connection: Connection<State>): State | null {
	switch (connection.kind) {
		case "live":
		case "reconnecting":
			return connection.state;
		case "connecting":
		case "invalidTable":
		case "needsPin":
			return null;
	}
}

/** 1, 2, 4, then every 8 seconds. */
export function retryDelay(failures: number): number {
	return Math.min(8, 2 ** failures) * 1000;
}
