import { useState } from "react";
import type { Call } from "@/api.ts";
import { ConfirmDialog } from "@/components/ConfirmDialog.tsx";
import type { CloseTableRequest, StaffTable } from "@/contract.ts";
import { useCommand } from "@/useCommand.ts";
import { vi } from "@/vi.ts";

type Props = { table: StaffTable; call: Call; onCancel: () => void; onClosed: () => void };

/** Asks once more when the API says that dishes are still to come. */
export function CloseTableDialog({ table, call, onCancel, onClosed }: Props) {
	const [step, setStep] = useState<"close" | "force">("close");
	const { status, run, forget } = useCommand();
	const close = async () => {
		const body: CloseTableRequest = { force: step === "force" };
		const result = await run(() =>
			call("POST", `/staff/tables/${table.id}/close`, body),
		);
		if (result.kind === "ok") return onClosed();
		if (result.problem.code !== "unserved_items") return;
		forget();
		setStep("force");
	};
	const text =
		step === "close"
			? {
					title: vi.staff.closeTitle(table.name),
					help: vi.staff.closeHelp,
					action: vi.staff.close,
				}
			: {
					title: vi.staff.unservedTitle,
					help: vi.staff.unservedHelp,
					action: vi.staff.closeAnyway,
				};
	return <ConfirmDialog {...text} status={status} onConfirm={close} onClose={onCancel} />;
}
