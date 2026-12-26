import { ArrowLeftIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import type { Call } from "@/api.ts";
import { Total } from "@/components/Total.tsx";
import { Button } from "@/components/ui/button";
import type { StaffTable } from "@/contract.ts";
import { vi } from "@/vi.ts";
import { CloseTableDialog } from "./CloseTableDialog.tsx";
import { StaffRound } from "./StaffRound.tsx";
import { roundsOf } from "./tableMood.ts";
import type { SeenRounds } from "./useSeenRounds.ts";

type Props = { tables: StaffTable[]; call: Call; seen: SeenRounds };

export function TablePage({ tables, call, seen }: Props) {
	const { id } = useParams();
	const table = tables.find((one) => String(one.id) === id);
	const { markSeen } = seen;
	useEffect(() => {
		if (table) markSeen(table);
	}, [table, markSeen]);
	return (
		<div className="mx-auto max-w-2xl">
			<Link
				to="/staff"
				className="inline-flex min-h-11 items-center gap-2 text-primary"
			>
				<ArrowLeftIcon className="size-4" />
				{vi.staff.back}
			</Link>
			{table ? (
				<TableOrder table={table} call={call} />
			) : (
				<p>{vi.staff.tableGone}</p>
			)}
		</div>
	);
}

function TableOrder({ table, call }: { table: StaffTable; call: Call }) {
	const [isClosing, setIsClosing] = useState(false);
	const navigate = useNavigate();
	const rounds = roundsOf(table);
	const { visit } = table;
	return (
		<div className="flex flex-col gap-4">
			<h1 className="text-2xl font-bold break-words">{table.name}</h1>
			{visit.kind === "none" && <p>{vi.staff.noVisit}</p>}
			{visit.kind === "open" && rounds.length === 0 && <p>{vi.staff.noRounds}</p>}
			{rounds.toReversed().map((round) => (
				<StaffRound key={round.id} round={round} call={call} />
			))}
			{visit.kind === "open" && (
				<div className="flex flex-col gap-3 border-t pt-4">
					<Total amount={visit.total} />
					<Button
						variant="outline"
						className="h-12"
						onClick={() => setIsClosing(true)}
					>
						{vi.staff.close}
					</Button>
				</div>
			)}
			{isClosing && (
				<CloseTableDialog
					table={table}
					call={call}
					onCancel={() => setIsClosing(false)}
					onClosed={() => navigate("/staff")}
				/>
			)}
		</div>
	);
}
