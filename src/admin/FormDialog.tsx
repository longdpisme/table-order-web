import type { FormEvent, ReactNode } from "react";
import { ProblemNote } from "@/components/ProblemNote.tsx";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { CommandStatus } from "@/useCommand.ts";
import { vi } from "@/vi.ts";

type Props = {
	title: string;
	status: CommandStatus;
	onSave: (form: FormData) => void;
	onClose: () => void;
	children: ReactNode;
};

/** Mounted only while open. */
export function FormDialog({ title, status, onSave, onClose, children }: Props) {
	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		onSave(new FormData(event.currentTarget));
	};
	return (
		<Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
			<DialogContent
				aria-describedby={undefined}
				className="max-h-[90dvh] overflow-y-auto"
			>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
				</DialogHeader>
				<form onSubmit={submit} className="flex flex-col gap-4">
					{children}
					<ProblemNote status={status} />
					<Button
						type="submit"
						className="h-11"
						disabled={status.kind === "sending"}
					>
						{status.kind === "sending" ? vi.sending : vi.save}
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}

type FieldProps = { id: string; label: string; children: ReactNode };

export function Field({ id, label, children }: FieldProps) {
	return (
		<div className="flex flex-col gap-1.5">
			<label htmlFor={id} className="text-sm font-semibold">
				{label}
			</label>
			{children}
		</div>
	);
}
