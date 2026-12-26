import type { ReactNode } from "react";
import type { Round, RoundItem } from "@/contract.ts";
import { money, timeOfDay } from "@/format.ts";
import { cn } from "@/lib/utils";
import { itemStatusText, roundStatusText, roundTitle } from "@/vi.ts";

type Props = {
	round: Round;
	isNew?: boolean;
	itemActions?: (item: RoundItem) => ReactNode;
	children?: ReactNode;
};

export function RoundCard({ round, isNew = false, itemActions, children }: Props) {
	const isWaiting = round.status === "waiting";
	return (
		<article
			aria-label={roundTitle(round.number)}
			className={cn("rounded-xl border", (isWaiting || isNew) && "border-chili")}
		>
			<header className="flex flex-wrap items-baseline justify-between gap-x-3 px-4 pt-3">
				<h3 className="font-semibold">
					{roundTitle(round.number)}
					<span className="ml-2 text-sm font-normal text-muted-foreground tabular-nums">
						{timeOfDay(round.createdAt)}
					</span>
				</h3>
				<p
					className={cn(
						"text-sm",
						isWaiting
							? "font-semibold text-chili"
							: "text-muted-foreground",
					)}
				>
					{roundStatusText[round.status]}
				</p>
			</header>
			<ul className="divide-y px-4">
				{round.items.map((item) => (
					<ItemRow
						key={item.id}
						item={item}
						isAccepted={round.status === "accepted"}
					>
						{itemActions?.(item)}
					</ItemRow>
				))}
			</ul>
			{children && (
				<footer className="flex flex-wrap gap-2 px-4 pb-4">
					{children}
				</footer>
			)}
		</article>
	);
}

type ItemProps = { item: RoundItem; isAccepted: boolean; children: ReactNode };

function ItemRow({ item, isAccepted, children }: ItemProps) {
	const isCancelled = item.status === "cancelled";
	return (
		<li className="py-3">
			<div className="flex gap-3">
				<p
					className={cn(
						"min-w-0 flex-1 break-words",
						isCancelled && "line-through opacity-70",
					)}
				>
					<span className="font-semibold tabular-nums">
						{item.quantity} ×{" "}
					</span>
					{item.name}
				</p>
				<p className="tabular-nums">{money(item.price * item.quantity)}</p>
			</div>
			{item.note && (
				<p className="mt-1 text-sm font-semibold break-words">
					{item.note}
				</p>
			)}
			{isAccepted && (
				<div className="mt-1 flex min-h-6 flex-wrap items-center justify-between gap-2">
					<p className="text-sm text-muted-foreground">
						{itemStatusText[item.status]}
					</p>
					{children}
				</div>
			)}
		</li>
	);
}
