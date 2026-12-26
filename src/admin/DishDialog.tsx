import { type ChangeEvent, useState } from "react";
import { type Call, imageUrl } from "@/api.ts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
	type Category,
	type CreatedResponse,
	type Dish,
	type DishRequest,
	limits,
	type Menu,
} from "@/contract.ts";
import { useCommand } from "@/useCommand.ts";
import { vi } from "@/vi.ts";
import { Field, FormDialog } from "./FormDialog.tsx";
import { shrinkPhoto } from "./photo.ts";

type Props = { dish: Dish | null; menu: Menu; call: Call; onClose: () => void };

type Photo =
	| { kind: "none" }
	| { kind: "stored"; imageId: number }
	| { kind: "picked"; blob: Blob; preview: string }
	| { kind: "unreadable" };

export function DishDialog({ dish, menu, call, onClose }: Props) {
	const { status, run } = useCommand();
	const [photo, setPhoto] = useState<Photo>(() =>
		dish?.imageId ? { kind: "stored", imageId: dish.imageId } : { kind: "none" },
	);
	const save = async (form: FormData) => {
		const imageId = await storePhoto(photo);
		if (imageId === undefined) return;
		const body: DishRequest = {
			name: String(form.get("name")),
			price: Number(form.get("price")),
			categoryId: Number(form.get("category")),
			description: String(form.get("description")),
			imageId,
		};
		const result = await run(() =>
			dish
				? call("PATCH", `/admin/dishes/${dish.id}`, body)
				: call("POST", "/admin/dishes", body),
		);
		if (result.kind === "ok") onClose();
	};
	/** Undefined when the upload failed. */
	const storePhoto = async (current: Photo): Promise<number | null | undefined> => {
		if (current.kind === "stored") return current.imageId;
		if (current.kind !== "picked") return null;
		const result = await run(() =>
			call<CreatedResponse>("POST", "/admin/images", current.blob),
		);
		if (result.kind === "failed") return undefined;
		// a second try must not upload again
		setPhoto({ kind: "stored", imageId: result.body.id });
		return result.body.id;
	};
	const title = dish ? vi.admin.editDish : vi.admin.addDish;
	return (
		<FormDialog title={title} status={status} onSave={save} onClose={onClose}>
			<DishFields dish={dish} categories={menu.categories} />
			<PhotoField photo={photo} onChange={setPhoto} />
		</FormDialog>
	);
}

function DishFields({ dish, categories }: { dish: Dish | null; categories: Category[] }) {
	return (
		<>
			<Field id="name" label={vi.admin.name}>
				<Input
					id="name"
					name="name"
					required
					maxLength={limits.name}
					defaultValue={dish?.name}
					className="h-11"
				/>
			</Field>
			<Field id="price" label={vi.admin.price}>
				<Input
					id="price"
					name="price"
					type="number"
					inputMode="numeric"
					required
					min={0}
					max={limits.price}
					step={1}
					defaultValue={dish?.price}
					className="h-11"
				/>
			</Field>
			<Field id="category" label={vi.admin.category}>
				<select
					id="category"
					name="category"
					defaultValue={dish?.categoryId}
					className="h-11 rounded-md border border-input bg-background px-3 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
				>
					{categories.map(({ id, name }) => (
						<option key={id} value={id}>
							{name}
						</option>
					))}
				</select>
			</Field>
			<Field id="description" label={vi.admin.description}>
				<Textarea
					id="description"
					name="description"
					maxLength={limits.description}
					defaultValue={dish?.description}
				/>
			</Field>
		</>
	);
}

function PhotoField({ photo, onChange }: { photo: Photo; onChange: (photo: Photo) => void }) {
	const pick = async (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (!file) return;
		const blob = await shrinkPhoto(file);
		onChange(
			blob
				? { kind: "picked", blob, preview: URL.createObjectURL(blob) }
				: { kind: "unreadable" },
		);
	};
	const preview = previewOf(photo);
	return (
		<Field id="photo" label={vi.admin.photo}>
			{preview !== null && (
				<div className="flex items-center gap-3">
					<img
						src={preview}
						alt=""
						className="size-20 rounded-lg object-cover"
					/>
					<Button
						type="button"
						variant="outline"
						className="h-11"
						onClick={() => onChange({ kind: "none" })}
					>
						{vi.admin.removePhoto}
					</Button>
				</div>
			)}
			<Input
				id="photo"
				type="file"
				accept="image/*"
				onChange={pick}
				className="h-11 py-1.5"
			/>
			{photo.kind === "unreadable" && (
				<p role="alert" className="text-sm text-destructive">
					{vi.admin.badPhoto}
				</p>
			)}
		</Field>
	);
}

function previewOf(photo: Photo): string | null {
	switch (photo.kind) {
		case "stored":
			return imageUrl(photo.imageId);
		case "picked":
			return photo.preview;
		case "none":
		case "unreadable":
			return null;
	}
}
