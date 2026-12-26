import type { FormEvent } from "react";
import { caller } from "@/api.ts";
import { FullPage } from "@/components/FullPage.tsx";
import { ProblemNote } from "@/components/ProblemNote.tsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { LoginRequest, LoginResponse } from "@/contract.ts";
import { useCommand } from "@/useCommand.ts";
import { vi } from "@/vi.ts";

export function PinForm({ onEnter }: { onEnter: (session: LoginResponse) => void }) {
	const { status, run, isSending } = useCommand();
	const submit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const body: LoginRequest = {
			pin: String(new FormData(event.currentTarget).get("pin")),
		};
		const result = await run(() => caller(null)<LoginResponse>("POST", "/login", body));
		if (result.kind === "ok") onEnter(result.body);
	};
	return (
		<FullPage title={vi.staff.pinTitle}>
			<form onSubmit={submit} className="flex flex-col gap-3 text-left">
				<label htmlFor="pin" className="font-semibold">
					{vi.staff.pin}
				</label>
				<Input
					id="pin"
					name="pin"
					type="password"
					inputMode="numeric"
					autoComplete="current-password"
					required
					className="h-12 text-lg"
				/>
				<ProblemNote status={status} />
				<Button
					type="submit"
					className="h-12 text-base"
					disabled={isSending}
				>
					{isSending ? vi.sending : vi.staff.enter}
				</Button>
			</form>
		</FullPage>
	);
}
