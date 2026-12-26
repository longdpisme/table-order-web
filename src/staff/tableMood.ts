import type { Round, StaffTable, Visit } from "@/contract.ts";

export type Mood = "empty" | "choosing" | "waiting" | "serving";

export function moodOf(visit: Visit): Mood {
	if (visit.kind === "none") return "empty";
	if (visit.rounds.some(({ status }) => status === "waiting")) return "waiting";
	return visit.rounds.some(({ status }) => status === "accepted") ? "serving" : "choosing";
}

/** Tables that wait for staff first, the rest in their own order. */
export function byUrgency(tables: StaffTable[]): StaffTable[] {
	const isWaiting = ({ visit }: StaffTable) => moodOf(visit) === "waiting";
	return [...tables.filter(isWaiting), ...tables.filter((table) => !isWaiting(table))];
}

export function roundsOf({ visit }: StaffTable): Round[] {
	return visit.kind === "open" ? visit.rounds : [];
}

/** Round ids only grow, so the highest one tells new from old. */
export function newestRoundId(tables: StaffTable[]): number {
	return Math.max(0, ...tables.flatMap(roundsOf).map(({ id }) => id));
}
