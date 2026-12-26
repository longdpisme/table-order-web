import { useCallback, useEffect, useState } from "react";
import type { Call } from "@/api.ts";
import { ConfirmDialog } from "@/components/ConfirmDialog.tsx";
import { ProblemNote } from "@/components/ProblemNote.tsx";
import { Button } from "@/components/ui/button";
import type { AdminTable, StaffTable } from "@/contract.ts";
import { useCommand } from "@/useCommand.ts";
import { vi } from "@/vi.ts";
import { DeleteDialog } from "./DeleteDialog.tsx";
import { NameDialog } from "./NameDialog.tsx";
import { TableCard } from "./TableCard.tsx";

export type TableAction =
	| { kind: "nothing" }
	| { kind: "name"; table: AdminTable | null }
	| { kind: "newCode"; table: AdminTable }
	| { kind: "delete"; table: AdminTable };

/** `tables` has no QR tokens, it only tells when to ask for them again. */
export function TablesAdmin({ tables, call }: { tables: StaffTable[]; call: Call }) {
	const { status, run } = useCommand();
	const [coded, setCoded] = useState<AdminTable[]>([]);
	const [action, setAction] = useState<TableAction>({ kind: "nothing" });
	const load = useCallback(async () => {
		const result = await call<AdminTable[]>("GET", "/admin/tables");
		if (result.kind === "ok") setCoded(result.body);
		return result;
	}, [call]);
	// every push may mean another table, or that the network is back
	useEffect(() => {
		void run(load);
	}, [load, tables]);
	const close = () => {
		setAction({ kind: "nothing" });
		void run(load);
	};
	return (
		<>
			<h1 className="sr-only">{vi.staff.manageTables}</h1>
			<div className="flex flex-wrap gap-2 pb-4 print:hidden">
				<Button
					className="h-11"
					onClick={() => setAction({ kind: "name", table: null })}
				>
					{vi.admin.addTable}
				</Button>
				{coded.length > 0 && (
					<Button
						variant="outline"
						className="h-11"
						onClick={() => window.print()}
					>
						{vi.admin.print}
					</Button>
				)}
			</div>
			<ProblemNote status={status} />
			{tables.length === 0 && <p>{vi.admin.noTables}</p>}
			<ul className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 md:grid-cols-3 print:grid-cols-2 print:gap-0">
				{coded.map((table) => (
					<TableCard
						key={table.id}
						table={table}
						onAction={setAction}
					/>
				))}
			</ul>
			<ActionDialog action={action} call={call} onClose={close} />
		</>
	);
}

type DialogProps = { action: TableAction; call: Call; onClose: () => void };

function ActionDialog({ action, call, onClose }: DialogProps) {
	switch (action.kind) {
		case "nothing":
			return null;
		case "name":
			return (
				<NameDialog
					title={
						action.table
							? vi.admin.editTable
							: vi.admin.addTable
					}
					path="/admin/tables"
					current={action.table}
					{...{ call, onClose }}
				/>
			);
		case "newCode":
			return <NewCodeDialog table={action.table} {...{ call, onClose }} />;
		case "delete":
			return (
				<DeleteDialog
					name={action.table.name}
					help={vi.admin.deleteTableHelp}
					path={`/admin/tables/${action.table.id}`}
					{...{ call, onClose }}
				/>
			);
	}
}

type NewCodeProps = { table: AdminTable; call: Call; onClose: () => void };

function NewCodeDialog({ table, call, onClose }: NewCodeProps) {
	const { status, run } = useCommand();
	const replace = async () => {
		const result = await run(() => call("POST", `/admin/tables/${table.id}/token`));
		if (result.kind === "ok") onClose();
	};
	return (
		<ConfirmDialog
			title={vi.admin.newCodeTitle(table.name)}
			help={vi.admin.newCodeHelp}
			action={vi.admin.newCode}
			{...{ status, onClose }}
			onConfirm={replace}
		/>
	);
}
