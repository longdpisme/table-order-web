import type { Call } from "@/api.ts";
import { Input } from "@/components/ui/input";
import { limits, type NameRequest } from "@/contract.ts";
import { useCommand } from "@/useCommand.ts";
import { vi } from "@/vi.ts";
import { Field, FormDialog } from "./FormDialog.tsx";

type Props = {
	title: string;
	/** Where names of this kind live, like /admin/tables. */
	path: string;
	/** Null adds a new one. */
	current: { id: number; name: string } | null;
	call: Call;
	onClose: () => void;
};

export function NameDialog({ title, path, current, call, onClose }: Props) {
	const { status, run } = useCommand();
	const save = async (form: FormData) => {
		const body: NameRequest = { name: String(form.get("name")) };
		const result = await run(() =>
			current
				? call("PATCH", `${path}/${current.id}`, body)
				: call("POST", path, body),
		);
		if (result.kind === "ok") onClose();
	};
	return (
		<FormDialog title={title} status={status} onSave={save} onClose={onClose}>
			<Field id="name" label={vi.admin.name}>
				<Input
					id="name"
					name="name"
					required
					maxLength={limits.name}
					defaultValue={current?.name}
					className="h-11"
				/>
			</Field>
		</FormDialog>
	);
}
