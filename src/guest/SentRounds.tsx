import { RoundCard } from "@/components/RoundCard.tsx";
import { Total } from "@/components/Total.tsx";
import type { Round } from "@/contract.ts";
import { vi } from "@/vi.ts";

export function SentRounds({ rounds, total }: { rounds: Round[]; total: number }) {
	if (rounds.length === 0) return <p className="p-4">{vi.guest.noRounds}</p>;
	return (
		<div className="flex h-full flex-col">
			<div
				className="flex flex-1 flex-col gap-3 overflow-y-auto p-4"
				aria-live="polite"
			>
				{rounds.toReversed().map((round) => (
					<RoundCard key={round.id} round={round} />
				))}
			</div>
			<div className="border-t px-4 py-3">
				<Total amount={total} />
			</div>
		</div>
	);
}
