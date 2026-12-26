import type { Connection } from "@/connection.ts";
import { vi } from "@/vi.ts";
import { FullPage } from "./FullPage.tsx";

/** Before the first state arrives. */
export function Waiting({ connection }: { connection: Connection<unknown> }) {
	const isSlow = connection.kind === "connecting" ? connection.isSlow : true;
	return (
		<div role="status">
			<FullPage title={isSlow ? vi.starting : vi.loading} />
		</div>
	);
}

export function ReconnectingBar({ connection }: { connection: Connection<unknown> }) {
	return (
		<div role="status" className="print:hidden">
			{connection.kind === "reconnecting" && (
				<p className="bg-chili-soft px-4 py-2 text-center text-sm font-semibold">
					{vi.reconnecting}
				</p>
			)}
		</div>
	);
}
