import { useCallback, useEffect, useRef, useState } from "react";
import type { StaffTable } from "@/contract.ts";
import { playChime } from "./chime.ts";
import { newestRoundId } from "./tableMood.ts";

const key = "seen-rounds";

/** Table id to the newest round someone opened on this device. */
type Seen = Record<string, number>;

export type SeenRounds = {
	hasNew: (table: StaffTable) => boolean;
	markSeen: (table: StaffTable) => void;
};

export function useSeenRounds(tables: StaffTable[]): SeenRounds {
	const [seen, setSeen] = useState<Seen>(() => JSON.parse(localStorage.getItem(key) ?? "{}"));
	const newest = newestRoundId(tables);
	const lastNewest = useRef(newest);

	useEffect(() => {
		if (newest > lastNewest.current) playChime();
		lastNewest.current = Math.max(newest, lastNewest.current);
	}, [newest]);

	useEffect(() => localStorage.setItem(key, JSON.stringify(seen)), [seen]);

	const markSeen = useCallback((table: StaffTable) => {
		const id = newestRoundId([table]);
		setSeen((before) =>
			(before[table.id] ?? 0) >= id ? before : { ...before, [table.id]: id },
		);
	}, []);
	return { hasNew: (table) => newestRoundId([table]) > (seen[table.id] ?? 0), markSeen };
}
