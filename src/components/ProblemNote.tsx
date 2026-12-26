import { cn } from "@/lib/utils";
import type { CommandStatus } from "@/useCommand.ts";
import { problemText } from "@/vi.ts";

export function ProblemNote({ status, className }: { status: CommandStatus; className?: string }) {
	if (status.kind !== "failed") return null;
	return (
		<p
			role="alert"
			className={cn("rounded-md bg-chili-soft px-3 py-2 text-sm", className)}
		>
			{problemText(status.problem)}
		</p>
	);
}
