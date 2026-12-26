import { PencilIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { vi } from "@/vi.ts";

type Props = { name: string; onEdit: () => void; onDelete: () => void };

export function EditButtons({ name, onEdit, onDelete }: Props) {
	return (
		<div className="flex shrink-0">
			<Button
				variant="ghost"
				className="size-11"
				aria-label={vi.admin.editOne(name)}
				onClick={onEdit}
			>
				<PencilIcon />
			</Button>
			<Button
				variant="ghost"
				className="size-11"
				aria-label={vi.admin.deleteOne(name)}
				onClick={onDelete}
			>
				<Trash2Icon />
			</Button>
		</div>
	);
}
