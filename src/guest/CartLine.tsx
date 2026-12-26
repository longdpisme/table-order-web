import { MinusIcon, PlusIcon, Trash2Icon } from "lucide-react";
import type { FormEvent } from "react";
import type { Call, Result } from "@/api.ts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type CartEditRequest, type CartItem, limits } from "@/contract.ts";
import { money } from "@/format.ts";
import { vi } from "@/vi.ts";

type Props = {
	item: CartItem;
	call: Call;
	run: (command: () => Promise<Result<void>>) => Promise<Result<void>>;
	isSending: boolean;
	isEditing: boolean;
	onEdit: (isOpen: boolean) => void;
};

export function CartLine({ item, call, run, isSending, isEditing, onEdit }: Props) {
	const path = `/table/cart/${item.id}`;
	const edit = (change: Partial<CartEditRequest>) =>
		run(() =>
			call("PATCH", path, {
				quantity: item.quantity,
				note: item.note,
				...change,
			}),
		);
	const remove = () => run(() => call("DELETE", path));
	const saveNote = async (note: string) => {
		const result = await edit({ note });
		if (result.kind === "ok") onEdit(false);
	};
	return (
		<li className="py-3">
			<div className="flex items-start justify-between gap-3">
				<p className="min-w-0 font-semibold break-words">
					{item.name}
					{item.soldOut && (
						<span className="ml-2 text-sm text-chili">
							{vi.soldOut}
						</span>
					)}
				</p>
				<p className="tabular-nums">{money(item.price * item.quantity)}</p>
			</div>
			{isEditing ? (
				<NoteForm
					item={item}
					isSending={isSending}
					onSave={saveNote}
					onCancel={() => onEdit(false)}
				/>
			) : (
				<div className="mt-1 flex items-center justify-between gap-3">
					<div className="min-w-0 text-sm">
						{item.note && (
							<p className="break-words">{item.note}</p>
						)}
						<Button
							variant="link"
							className="h-11 px-0"
							onClick={() => onEdit(true)}
						>
							{item.note
								? vi.guest.editNote
								: vi.guest.addNote}
						</Button>
					</div>
					<QuantityButtons
						item={item}
						isSending={isSending}
						onChange={(quantity) => edit({ quantity })}
						onRemove={remove}
					/>
				</div>
			)}
		</li>
	);
}

type QuantityProps = {
	item: CartItem;
	isSending: boolean;
	onChange: (quantity: number) => void;
	onRemove: () => void;
};

function QuantityButtons({ item, isSending, onChange, onRemove }: QuantityProps) {
	const { name, quantity, soldOut } = item;
	const isLast = quantity === 1 || soldOut;
	return (
		<div className="flex shrink-0 items-center gap-1">
			<Button
				variant="outline"
				className="size-11 rounded-full"
				aria-label={isLast ? vi.guest.remove(name) : vi.guest.less(name)}
				disabled={isSending}
				onClick={() => (isLast ? onRemove() : onChange(quantity - 1))}
			>
				{isLast ? <Trash2Icon /> : <MinusIcon />}
			</Button>
			<span className="w-8 text-center font-semibold tabular-nums">
				{quantity}
			</span>
			<Button
				variant="outline"
				className="size-11 rounded-full"
				aria-label={vi.guest.more(name)}
				disabled={isSending || soldOut || quantity >= limits.quantity}
				onClick={() => onChange(quantity + 1)}
			>
				<PlusIcon />
			</Button>
		</div>
	);
}

type NoteProps = {
	item: CartItem;
	isSending: boolean;
	onSave: (note: string) => void;
	onCancel: () => void;
};

function NoteForm({ item, isSending, onSave, onCancel }: NoteProps) {
	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		onSave(String(new FormData(event.currentTarget).get("note")));
	};
	return (
		<form onSubmit={submit} className="mt-2 flex flex-wrap gap-2">
			<Input
				name="note"
				autoFocus
				aria-label={`${vi.noteLabel}: ${item.name}`}
				defaultValue={item.note}
				maxLength={limits.note}
				className="h-11 min-w-0 flex-1 basis-full"
			/>
			<Button type="submit" className="h-11" disabled={isSending}>
				{vi.save}
			</Button>
			<Button type="button" variant="outline" className="h-11" onClick={onCancel}>
				{vi.cancel}
			</Button>
		</form>
	);
}
