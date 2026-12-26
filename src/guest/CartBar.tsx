import { useState } from "react";
import type { Call } from "@/api.ts";
import type { Cart } from "@/contract.ts";
import { money } from "@/format.ts";
import { vi } from "@/vi.ts";
import { CartSheet } from "./CartSheet.tsx";

type Props = { cart: Cart; call: Call; onSent: () => void };

export function CartBar({ cart, call, onSent }: Props) {
	const [isOpen, setIsOpen] = useState(false);
	const count = cart.items.reduce((sum, { quantity }) => sum + quantity, 0);
	return (
		<>
			{count > 0 && (
				<div className="border-t p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
					<button
						type="button"
						onClick={() => setIsOpen(true)}
						className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl bg-primary px-4 font-semibold text-primary-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
					>
						<span>{vi.guest.openCart(count)}</span>
						<span className="tabular-nums">
							{money(cartTotal(cart))}
						</span>
					</button>
				</div>
			)}
			{isOpen && (
				<CartSheet
					cart={cart}
					call={call}
					onClose={() => setIsOpen(false)}
					onSent={() => {
						setIsOpen(false);
						onSent();
					}}
				/>
			)}
		</>
	);
}

export function cartTotal(cart: Cart): number {
	return cart.items.reduce((sum, { price, quantity }) => sum + price * quantity, 0);
}
