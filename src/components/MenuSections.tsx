import type { ReactNode } from "react";
import { imageUrl } from "@/api.ts";
import type { Category, Dish, Menu } from "@/contract.ts";
import { money } from "@/format.ts";
import { cn } from "@/lib/utils";
import { vi } from "@/vi.ts";

export const sectionId = (category: Category) => `category-${category.id}`;

type Props = {
	menu: Menu;
	/** Buttons at the right of a dish. */
	dishActions: (dish: Dish) => ReactNode;
	categoryActions?: (category: Category) => ReactNode;
};

export function MenuSections({ menu, dishActions, categoryActions }: Props) {
	return menu.categories.map((category) => (
		<section
			key={category.id}
			id={sectionId(category)}
			aria-labelledby={`${sectionId(category)}-name`}
		>
			<div className="flex min-h-12 items-center justify-between gap-2 pt-4 pb-1">
				<h2
					id={`${sectionId(category)}-name`}
					className="font-semibold break-words"
				>
					{category.name}
				</h2>
				{categoryActions?.(category)}
			</div>
			<ul className="divide-y">
				{menu.dishes
					.filter(({ categoryId }) => categoryId === category.id)
					.map((dish) => (
						<DishRow key={dish.id} dish={dish}>
							{dishActions(dish)}
						</DishRow>
					))}
			</ul>
		</section>
	));
}

function DishRow({ dish, children }: { dish: Dish; children: ReactNode }) {
	return (
		<li className="flex gap-3 py-3">
			{dish.imageId !== null && (
				<img
					src={imageUrl(dish.imageId)}
					alt=""
					loading="lazy"
					className={cn(
						"size-20 shrink-0 rounded-lg object-cover",
						dish.soldOut && "grayscale",
					)}
				/>
			)}
			<div className="flex min-w-0 flex-1 flex-col gap-1">
				<h3 className="font-semibold break-words">{dish.name}</h3>
				{dish.description && (
					<p className="text-sm break-words text-muted-foreground">
						{dish.description}
					</p>
				)}
				<div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
					<p className="tabular-nums">
						{money(dish.price)}
						{dish.soldOut && (
							<span className="ml-2 rounded bg-foreground px-1.5 py-0.5 text-xs font-semibold text-background">
								{vi.soldOut}
							</span>
						)}
					</p>
					{children}
				</div>
			</div>
		</li>
	);
}
