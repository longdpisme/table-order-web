import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import type { CommandStatus } from "@/useCommand.ts";
import { vi } from "@/vi.ts";
import { ProblemNote } from "./ProblemNote.tsx";

type Props = {
	title: string;
	help: string;
	action: string;
	status: CommandStatus;
	onConfirm: () => void;
	onClose: () => void;
};

/** Mounted only while open. */
export function ConfirmDialog({ title, help, action, status, onConfirm, onClose }: Props) {
	return (
		<Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
			<DialogContent showCloseButton={false}>
				<DialogHeader>
					<DialogTitle className="leading-snug">{title}</DialogTitle>
					<DialogDescription>{help}</DialogDescription>
				</DialogHeader>
				<ProblemNote status={status} />
				<DialogFooter>
					<Button variant="outline" size="lg" onClick={onClose}>
						{vi.cancel}
					</Button>
					<Button
						size="lg"
						disabled={status.kind === "sending"}
						onClick={onConfirm}
					>
						{status.kind === "sending" ? vi.sending : action}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
