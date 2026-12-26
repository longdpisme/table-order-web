import { useState } from "react";
import type { Problem, Result } from "./api.ts";

export type CommandStatus =
	{ kind: "idle" } | { kind: "sending" } | { kind: "failed"; problem: Problem };

/** Runs one command at a time and remembers how the last one went. */
export function useCommand() {
	const [status, setStatus] = useState<CommandStatus>({ kind: "idle" });
	const run = async <T>(command: () => Promise<Result<T>>): Promise<Result<T>> => {
		setStatus({ kind: "sending" });
		const result = await command();
		setStatus(result.kind === "ok" ? { kind: "idle" } : result);
		return result;
	};
	const forget = () => setStatus({ kind: "idle" });
	return { status, run, forget, isSending: status.kind === "sending" };
}
