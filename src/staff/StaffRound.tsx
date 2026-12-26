import { useState } from "react";
import type { Call } from "@/api.ts";
import { ConfirmDialog } from "@/components/ConfirmDialog.tsx";
import { ProblemNote } from "@/components/ProblemNote.tsx";
import { RoundCard } from "@/components/RoundCard.tsx";
import { Button } from "@/components/ui/button";
import type { ItemStatusRequest, Round, RoundItem } from "@/contract.ts";
import { useCommand } from "@/useCommand.ts";
import { vi } from "@/vi.ts";

type Asking = { kind: "nothing" } | { kind: "reject" } | { kind: "cancel"; item: RoundItem };

export function StaffRound({ round, call }: { round: Round; call: Call }) {
	const { status, run, forget, isSending } = useCommand();
	const [asking, setAsking] = useState<Asking>({ kind: "nothing" });
	const accept = () => run(() => call("POST", `/staff/rounds/${round.id}/accept`));
	const move = (item: RoundItem, next: ItemStatusRequest["status"]) =>
		run(() => call("POST", `/staff/items/${item.id}/status`, { status: next }));
	const stopAsking = () => {
		forget();
		setAsking({ kind: "nothing" });
	};
	const confirm = async () => {
		if (asking.kind === "nothing") return;
		const result =
			asking.kind === "cancel"
				? await move(asking.item, "cancelled")
				: await run(() => call("POST", `/staff/rounds/${round.id}/reject`));
		if (result.kind === "ok") stopAsking();
	};
	return (
		<>
			<RoundCard
				round={round}
				itemActions={(item) => (
					<ItemButtons
						item={item}
						isSending={isSending}
						onMove={(next) => move(item, next)}
						onCancel={() => setAsking({ kind: "cancel", item })}
					/>
				)}
			>
				{round.status === "waiting" && (
					<>
						<Button
							className="h-11 flex-1"
							disabled={isSending}
							onClick={accept}
						>
							{vi.staff.accept}
						</Button>
						<Button
							variant="outline"
							className="h-11"
							disabled={isSending}
							onClick={() =>
								setAsking({ kind: "reject" })
							}
						>
							{vi.staff.reject}
						</Button>
					</>
				)}
			</RoundCard>
			{asking.kind === "nothing" ? (
				<ProblemNote status={status} />
			) : (
				<ConfirmDialog
					{...questionOf(asking)}
					status={status}
					onConfirm={confirm}
					onClose={stopAsking}
				/>
			)}
		</>
	);
}

function questionOf(asking: Exclude<Asking, { kind: "nothing" }>) {
	switch (asking.kind) {
		case "reject":
			return {
				title: vi.staff.rejectTitle,
				help: vi.staff.rejectHelp,
				action: vi.staff.reject,
			};
		case "cancel":
			return {
				title: vi.staff.cancelTitle(asking.item.name),
				help: vi.staff.cancelHelp,
				action: vi.staff.cancelItem,
			};
	}
}

type ItemButtonsProps = {
	item: RoundItem;
	isSending: boolean;
	onMove: (next: "cooking" | "served") => void;
	onCancel: () => void;
};

function ItemButtons({ item, isSending, onMove, onCancel }: ItemButtonsProps) {
	switch (item.status) {
		case "pending":
			return (
				<div className="flex gap-2">
					<Button
						variant="ghost"
						className="h-11"
						disabled={isSending}
						onClick={onCancel}
					>
						{vi.staff.cancelItem}
					</Button>
					<Button
						className="h-11"
						disabled={isSending}
						onClick={() => onMove("cooking")}
					>
						{vi.staff.next.pending}
					</Button>
				</div>
			);
		case "cooking":
			return (
				<Button
					className="h-11"
					disabled={isSending}
					onClick={() => onMove("served")}
				>
					{vi.staff.next.cooking}
				</Button>
			);
		case "served":
		case "cancelled":
			return null;
	}
}
