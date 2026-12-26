import { useEffect, useReducer } from "react";
import { type Connection, type ConnectionEvent, nextConnection } from "./connection.ts";
import { LiveSocket, type StateOf } from "./live.ts";

/** Mount again with a `key` to use another token. */
export function useLive<As extends keyof StateOf>(as: As, token: string): Connection<StateOf[As]> {
	const [connection, tell] = useReducer<
		Connection<StateOf[As]>,
		[ConnectionEvent<StateOf[As]>]
	>(nextConnection, { kind: "connecting", isSlow: false });
	useEffect(() => {
		const socket = new LiveSocket(as, token, tell);
		return () => socket.close();
	}, [as, token]);
	return connection;
}
