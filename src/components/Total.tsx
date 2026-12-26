import { money } from "@/format.ts";
import { vi } from "@/vi.ts";

export function Total({ amount }: { amount: number }) {
	return (
		<p className="flex items-baseline justify-between gap-4 text-lg font-semibold">
			<span>{vi.total}</span>
			<span className="tabular-nums">{money(amount)}</span>
		</p>
	);
}
