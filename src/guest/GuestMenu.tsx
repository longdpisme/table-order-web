import { PlusIcon } from "lucide-react";
import { useRef, useState } from "react";
import type { Call } from "@/api.ts";
import { MenuSections, sectionId } from "@/components/MenuSections.tsx";
import { ProblemNote } from "@/components/ProblemNote.tsx";
import { Button } from "@/components/ui/button";
import type { Cart, CartAddRequest, Category, Dish, Menu } from "@/contract.ts";
import { cn } from "@/lib/utils";
import { useCommand } from "@/useCommand.ts";
import { vi } from "@/vi.ts";

type Props = { menu: Menu; cart: Cart; call: Call };

export function GuestMenu({ menu, cart, call }: Props) {
	const scroller = useRef<HTMLDivElement>(null);
	const [currentId, setCurrentId] = useState(menu.categories[0]?.id);
	if (menu.dishes.length === 0) return <p className="p-4">{vi.guest.emptyMenu}</p>;
	return (
		<div className="flex h-full">
			<CategoryRail categories={menu.categories} currentId={currentId} />
			<div
				ref={scroller}
				className="relative min-w-0 flex-1 overflow-y-auto px-3 pb-6"
				onScroll={() =>
					setCurrentId(
						categoryInView(menu.categories, scroller.current),
					)
				}
			>
				<MenuSections
					menu={menu}
					dishActions={(dish) => (
						<AddButton
							dish={dish}
							count={countOf(cart, dish)}
							call={call}
						/>
					)}
				/>
			</div>
		</div>
	);
}

type AddProps = { dish: Dish; count: number; call: Call };

function AddButton({ dish, count, call }: AddProps) {
	const { status, run, isSending } = useCommand();
	const add = () => {
		const body: CartAddRequest = { dishId: dish.id, quantity: 1, note: "" };
		return run(() => call("POST", "/table/cart", body));
	};
	return (
		<>
			<div className="ml-auto flex items-center gap-2">
				{count > 0 && (
					<span className="text-sm text-primary">
						{vi.guest.inCart(count)}
					</span>
				)}
				<Button
					className="size-11 rounded-full"
					aria-label={vi.guest.add(dish.name)}
					disabled={dish.soldOut || isSending}
					onClick={add}
				>
					<PlusIcon className="size-5" />
				</Button>
			</div>
			<ProblemNote status={status} className="w-full" />
		</>
	);
}

type RailProps = { categories: Category[]; currentId: number | undefined };

function CategoryRail({ categories, currentId }: RailProps) {
	return (
		<nav
			aria-label={vi.guest.categories}
			className="w-24 shrink-0 overflow-y-auto bg-muted"
		>
			{categories.map((category) => (
				<button
					key={category.id}
					type="button"
					aria-current={category.id === currentId}
					onClick={() =>
						document
							.getElementById(sectionId(category))
							?.scrollIntoView({ behavior: "smooth" })
					}
					className={cn(
						"min-h-14 w-full px-2 py-2 text-left text-sm break-words outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset",
						category.id === currentId &&
							"bg-background font-semibold text-primary",
					)}
				>
					{category.name}
				</button>
			))}
		</nav>
	);
}

function categoryInView(categories: Category[], scroller: HTMLElement | null): number | undefined {
	if (scroller === null) return categories[0]?.id;
	const line = scroller.scrollTop + 60;
	const isAtEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
	const passed = categories.filter((category) => {
		const section = document.getElementById(sectionId(category));
		return section !== null && section.offsetTop <= line;
	});
	return (isAtEnd ? categories.at(-1) : (passed.at(-1) ?? categories[0]))?.id;
}

function countOf(cart: Cart, dish: Dish): number {
	return cart.items
		.filter(({ dishId }) => dishId === dish.id)
		.reduce((sum, { quantity }) => sum + quantity, 0);
}
