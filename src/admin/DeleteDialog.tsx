import type { Call } from "@/api.ts";
import { ConfirmDialog } from "@/components/ConfirmDialog.tsx";
import { useCommand } from "@/useCommand.ts";
import { vi } from "@/vi.ts";

type Props = { name: string; help: string; path: string; call: Call; onClose: () => void };

export function DeleteDialog({ name, help, path, call, onClose }: Props) {
	const { status, run } = useCommand();
	const remove = async () => {
		const result = await run(() => call("DELETE", path));
		if (result.kind === "ok") onClose();
	};
	return (
		<ConfirmDialog
			title={vi.admin.deleteTitle(name)}
			help={help}
			action={vi.admin.deleteOne(name)}
			{...{ status, onClose }}
			onConfirm={remove}
		/>
	);
}
