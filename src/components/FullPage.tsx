import type { ReactNode } from "react";

export function FullPage({ title, children }: { title: string; children?: ReactNode }) {
	return (
		<main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-3 p-6 text-center">
			<h1 className="text-xl font-semibold text-balance">{title}</h1>
			{children}
		</main>
	);
}
