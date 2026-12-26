import { Link } from "react-router";
import type { StaffTable } from "@/contract.ts";
import { money } from "@/format.ts";
import { cn } from "@/lib/utils";
import { vi } from "@/vi.ts";
import { byUrgency, moodOf } from "./tableMood.ts";

type Props = { tables: StaffTable[]; hasNew: (table: StaffTable) => boolean };

export function TablesPage({ tables, hasNew }: Props) {
	return (
		<>
			<h1 className="sr-only">{vi.staff.tables}</h1>
			{tables.length === 0 && <p>{vi.staff.noTables}</p>}
			<ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
				{byUrgency(tables).map((table) => (
					<li key={table.id}>
						<TableTile table={table} isNew={hasNew(table)} />
					</li>
				))}
			</ul>
		</>
	);
}

function TableTile({ table, isNew }: { table: StaffTable; isNew: boolean }) {
	const mood = moodOf(table.visit);
	const needsStaff = mood === "waiting" || isNew;
	return (
		<Link
			to={`/staff/tables/${table.id}`}
			className={cn(
				"flex h-full min-h-28 flex-col gap-1 rounded-xl border p-3 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
				mood === "empty"
					? "text-muted-foreground"
					: "bg-secondary text-secondary-foreground",
				needsStaff && "border-chili bg-chili text-chili-foreground",
			)}
		>
			<span className="text-lg font-bold break-words">{table.name}</span>
			<span className="text-sm">{vi.staff.mood[mood]}</span>
			{isNew && (
				<span className="text-sm font-semibold">{vi.staff.newRound}</span>
			)}
			{table.visit.kind === "open" && table.visit.total > 0 && (
				<span className="mt-auto font-semibold tabular-nums">
					{money(table.visit.total)}
				</span>
			)}
		</Link>
	);
}
