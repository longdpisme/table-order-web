import { cn } from "@/lib/utils";
import { vi } from "@/vi.ts";

export type Tab = "menu" | "rounds";

type Props = { tab: Tab; rounds: number; onChange: (tab: Tab) => void };

export function GuestTabs({ tab, rounds, onChange }: Props) {
	const tabs = [
		{ id: "menu", text: vi.guest.menuTab },
		{
			id: "rounds",
			text: rounds > 0 ? `${vi.guest.roundsTab} (${rounds})` : vi.guest.roundsTab,
		},
	] as const;
	return (
		<div role="tablist" className="flex gap-6 border-b">
			{tabs.map(({ id, text }) => (
				<button
					key={id}
					id={`tab-${id}`}
					type="button"
					role="tab"
					aria-selected={tab === id}
					aria-controls="guest-panel"
					onClick={() => onChange(id)}
					className={cn(
						"-mb-px min-h-11 border-b-2 font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
						tab === id
							? "border-primary text-primary"
							: "border-transparent text-muted-foreground",
					)}
				>
					{text}
				</button>
			))}
		</div>
	);
}
