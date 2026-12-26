import { useState } from "react";
import type { Call } from "@/api.ts";
import { ProblemNote } from "@/components/ProblemNote.tsx";
import { Total } from "@/components/Total.tsx";
import { Button } from "@/components/ui/button";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "@/components/ui/sheet";
import type { Cart, SendCartRequest } from "@/contract.ts";
import { type CommandStatus, useCommand } from "@/useCommand.ts";
import { vi } from "@/vi.ts";
import { cartTotal } from "./CartBar.tsx";
import { CartLine } from "./CartLine.tsx";

type Props = { cart: Cart; call: Call; onClose: () => void; onSent: () => void };

export function CartSheet({ cart, call, onClose, onSent }: Props) {
	const { status, run, isSending } = useCommand();
	// a note still being typed must not be left behind
	const [editingId, setEditingId] = useState<number | null>(null);
	const isEditing = cart.items.some(({ id }) => id === editingId);
	const send = async () => {
		const body: SendCartRequest = { cartVersion: cart.version };
		const result = await run(() => call("POST", "/table/rounds", body));
		if (result.kind === "ok") onSent();
	};
	return (
		<Sheet open onOpenChange={(isOpen) => !isOpen && onClose()}>
			<SheetContent
				side="bottom"
				className="mx-auto max-h-[85dvh] max-w-2xl gap-0 rounded-t-2xl"
			>
				<SheetHeader>
					<SheetTitle className="text-lg">{vi.guest.cart}</SheetTitle>
					<SheetDescription>{vi.guest.cartHelp}</SheetDescription>
				</SheetHeader>
				<ul className="min-h-0 flex-1 divide-y overflow-y-auto px-4">
					{cart.items.map((item) => (
						<CartLine
							key={item.id}
							item={item}
							call={call}
							run={run}
							isSending={isSending}
							isEditing={item.id === editingId}
							onEdit={(isOpen) =>
								setEditingId(
									isOpen ? item.id : null,
								)
							}
						/>
					))}
				</ul>
				<div className="flex flex-col gap-3 border-t p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
					<ProblemNote status={status} />
					{cart.items.length === 0 ? (
						<p>{vi.guest.cartEmpty}</p>
					) : (
						<>
							<Total amount={cartTotal(cart)} />
							<Button
								className="h-12 text-base"
								disabled={isSending || isEditing}
								onClick={send}
							>
								{sendText(status)}
							</Button>
						</>
					)}
				</div>
			</SheetContent>
		</Sheet>
	);
}

function sendText(status: CommandStatus): string {
	switch (status.kind) {
		case "idle":
			return vi.guest.send;
		case "sending":
			return vi.sending;
		case "failed":
			return vi.guest.sendAgain;
	}
}
