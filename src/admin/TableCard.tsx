import { QrCodeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AdminTable } from "@/contract.ts";
import { vi } from "@/vi.ts";
import { EditButtons } from "./EditButtons.tsx";
import { QrCode } from "./QrCode.tsx";
import type { TableAction } from "./TablesAdmin.tsx";

type Props = { table: AdminTable; onAction: (action: TableAction) => void };

export function TableCard({ table, onAction }: Props) {
	const link = `${window.location.origin}/t#${table.token}`;
	return (
		// 3 rows of 90mm fill an A4 page
		<li className="flex break-inside-avoid flex-col items-center gap-2 rounded-xl border p-4 text-center print:h-[90mm] print:justify-center print:rounded-none print:border-dashed">
			<div className="w-full max-w-52 overflow-hidden rounded-lg print:max-w-[58mm]">
				<QrCode text={link} label={vi.admin.qrOf(table.name)} />
			</div>
			<h2 className="line-clamp-2 text-lg font-bold break-words">{table.name}</h2>
			<p className="hidden text-sm print:block">{vi.admin.scan}</p>
			<div className="flex print:hidden">
				<Button
					variant="ghost"
					className="h-11"
					aria-label={vi.admin.newCodeOne(table.name)}
					onClick={() => onAction({ kind: "newCode", table })}
				>
					<QrCodeIcon />
					{vi.admin.newCode}
				</Button>
				<EditButtons
					name={table.name}
					onEdit={() => onAction({ kind: "name", table })}
					onDelete={() => onAction({ kind: "delete", table })}
				/>
			</div>
		</li>
	);
}
