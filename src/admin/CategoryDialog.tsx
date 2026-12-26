import type { Call } from "@/api.ts";
import type { Category } from "@/contract.ts";
import { vi } from "@/vi.ts";
import { NameDialog } from "./NameDialog.tsx";

type Props = { category: Category | null; call: Call; onClose: () => void };

export function CategoryDialog({ category, call, onClose }: Props) {
	return (
		<NameDialog
			title={category ? vi.admin.editCategory : vi.admin.addCategory}
			path="/admin/categories"
			current={category}
			call={call}
			onClose={onClose}
		/>
	);
}
