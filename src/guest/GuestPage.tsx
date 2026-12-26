import { useMemo, useState } from "react";
import { caller } from "@/api.ts";
import { FullPage } from "@/components/FullPage.tsx";
import { ReconnectingBar, Waiting } from "@/components/Waiting.tsx";
import { stateOf } from "@/connection.ts";
import type { GuestState } from "@/contract.ts";
import { useLive } from "@/useLive.ts";
import { vi } from "@/vi.ts";
import { CartBar } from "./CartBar.tsx";
import { GuestMenu } from "./GuestMenu.tsx";
import { GuestTabs, type Tab } from "./GuestTabs.tsx";
import { SentRounds } from "./SentRounds.tsx";

export function GuestPage({ token }: { token: string }) {
	const connection = useLive("guest", token);
	const state = stateOf(connection);
	if (connection.kind === "invalidTable") {
		return (
			<FullPage title={vi.guest.invalidTitle}>
				<p>{vi.guest.invalidHelp}</p>
			</FullPage>
		);
	}
	if (state === null) return <Waiting connection={connection} />;
	return (
		<div className="mx-auto flex h-dvh max-w-2xl flex-col">
			<ReconnectingBar connection={connection} />
			<GuestTable state={state} token={token} />
		</div>
	);
}

function GuestTable({ state, token }: { state: GuestState; token: string }) {
	const [tab, setTab] = useState<Tab>("menu");
	const call = useMemo(() => caller(token), [token]);
	return (
		<>
			<header className="px-4 pt-3">
				<h1 className="text-xl font-bold break-words">{state.tableName}</h1>
				<GuestTabs
					tab={tab}
					rounds={state.rounds.length}
					onChange={setTab}
				/>
			</header>
			<main
				id="guest-panel"
				role="tabpanel"
				aria-labelledby={`tab-${tab}`}
				className="min-h-0 flex-1"
			>
				{tab === "menu" ? (
					<GuestMenu
						menu={state.menu}
						cart={state.cart}
						call={call}
					/>
				) : (
					<SentRounds rounds={state.rounds} total={state.total} />
				)}
			</main>
			<CartBar cart={state.cart} call={call} onSent={() => setTab("rounds")} />
		</>
	);
}
