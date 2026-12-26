import { useState } from "react";
import { CategoryDialog } from "@/admin/CategoryDialog.tsx";
import { DeleteDialog } from "@/admin/DeleteDialog.tsx";
import { DishDialog } from "@/admin/DishDialog.tsx";
import { EditButtons } from "@/admin/EditButtons.tsx";
import type { Call } from "@/api.ts";
import { MenuSections } from "@/components/MenuSections.tsx";
import { ProblemNote } from "@/components/ProblemNote.tsx";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { Category, Dish, Menu, SoldOutRequest } from "@/contract.ts";
import { useCommand } from "@/useCommand.ts";
import { vi } from "@/vi.ts";

type Props = { menu: Menu; call: Call; isAdmin: boolean };

type Editing =
	| { kind: "nothing" }
	| { kind: "category"; category: Category | null }
	| { kind: "dish"; dish: Dish | null }
	| { kind: "deleteCategory"; category: Category }
	| { kind: "deleteDish"; dish: Dish };

export function MenuPage({ menu, call, isAdmin }: Props) {
	const [editing, setEditing] = useState<Editing>({ kind: "nothing" });
	return (
		<div className="mx-auto max-w-2xl">
			<h1 className="sr-only">{vi.staff.menu}</h1>
			{isAdmin && <AddButtons menu={menu} onAdd={setEditing} />}
			<MenuSections
				menu={menu}
				categoryActions={(category) =>
					isAdmin && (
						<EditButtons
							name={category.name}
							onEdit={() =>
								setEditing({
									kind: "category",
									category,
								})
							}
							onDelete={() =>
								setEditing({
									kind: "deleteCategory",
									category,
								})
							}
						/>
					)
				}
				dishActions={(dish) => (
					<div className="ml-auto flex flex-wrap items-center justify-end gap-1">
						<StockSwitch dish={dish} call={call} />
						{isAdmin && (
							<EditButtons
								name={dish.name}
								onEdit={() =>
									setEditing({
										kind: "dish",
										dish,
									})
								}
								onDelete={() =>
									setEditing({
										kind: "deleteDish",
										dish,
									})
								}
							/>
						)}
					</div>
				)}
			/>
			<EditDialog
				{...{ editing, menu, call }}
				onClose={() => setEditing({ kind: "nothing" })}
			/>
		</div>
	);
}

function AddButtons({ menu, onAdd }: { menu: Menu; onAdd: (editing: Editing) => void }) {
	const hasCategory = menu.categories.length > 0;
	return (
		<>
			<div className="flex flex-wrap gap-2 pb-2">
				<Button
					className="h-11"
					disabled={!hasCategory}
					onClick={() => onAdd({ kind: "dish", dish: null })}
				>
					{vi.admin.addDish}
				</Button>
				<Button
					variant="outline"
					className="h-11"
					onClick={() => onAdd({ kind: "category", category: null })}
				>
					{vi.admin.addCategory}
				</Button>
			</div>
			{!hasCategory && <p>{vi.admin.emptyMenu}</p>}
		</>
	);
}

function StockSwitch({ dish, call }: { dish: Dish; call: Call }) {
	const { status, run, isSending } = useCommand();
	const change = (isInStock: boolean) => {
		const body: SoldOutRequest = { soldOut: !isInStock };
		return run(() => call("PUT", `/staff/dishes/${dish.id}/sold-out`, body));
	};
	const id = `stock-${dish.id}`;
	return (
		<>
			<label
				htmlFor={id}
				className="flex min-h-11 cursor-pointer items-center gap-2 px-2 text-sm"
			>
				<Switch
					id={id}
					aria-label={vi.staff.inStock(dish.name)}
					checked={!dish.soldOut}
					disabled={isSending}
					onCheckedChange={change}
				/>
				{vi.staff.inStockShort}
			</label>
			<ProblemNote status={status} className="w-full" />
		</>
	);
}

type EditProps = { editing: Editing; menu: Menu; call: Call; onClose: () => void };

function EditDialog({ editing, menu, call, onClose }: EditProps) {
	switch (editing.kind) {
		case "nothing":
			return null;
		case "category":
			return (
				<CategoryDialog
					category={editing.category}
					call={call}
					onClose={onClose}
				/>
			);
		case "dish":
			return <DishDialog {...{ menu, call, onClose }} dish={editing.dish} />;
		case "deleteCategory":
			return (
				<DeleteDialog
					name={editing.category.name}
					help={vi.admin.deleteCategoryHelp}
					path={`/admin/categories/${editing.category.id}`}
					{...{ call, onClose }}
				/>
			);
		case "deleteDish":
			return (
				<DeleteDialog
					name={editing.dish.name}
					help={vi.admin.deleteDishHelp}
					path={`/admin/dishes/${editing.dish.id}`}
					{...{ call, onClose }}
				/>
			);
	}
}
