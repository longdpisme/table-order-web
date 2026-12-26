import { useMemo, useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import { TablesAdmin } from "@/admin/TablesAdmin.tsx";
import { caller } from "@/api.ts";
import { ReconnectingBar, Waiting } from "@/components/Waiting.tsx";
import { stateOf } from "@/connection.ts";
import type { LoginResponse, StaffState } from "@/contract.ts";
import { forgetSession, savedSession, saveSession } from "@/session.ts";
import { useLive } from "@/useLive.ts";
import { MenuPage } from "./MenuPage.tsx";
import { PinForm } from "./PinForm.tsx";
import { StaffHeader } from "./StaffHeader.tsx";
import { TablePage } from "./TablePage.tsx";
import { TablesPage } from "./TablesPage.tsx";
import { useSeenRounds } from "./useSeenRounds.ts";

export default function StaffArea() {
	const [session, setSession] = useState(savedSession);
	const enter = (next: LoginResponse) => {
		saveSession(next);
		setSession(next);
	};
	const leave = () => {
		forgetSession();
		setSession(null);
	};
	if (session === null) return <PinForm onEnter={enter} />;
	return <SignedIn key={session.token} session={session} onEnter={enter} onLeave={leave} />;
}

type SignedInProps = {
	session: LoginResponse;
	onEnter: (session: LoginResponse) => void;
	onLeave: () => void;
};

function SignedIn({ session, onEnter, onLeave }: SignedInProps) {
	const connection = useLive("staff", session.token);
	const state = stateOf(connection);
	if (connection.kind === "needsPin") return <PinForm onEnter={onEnter} />;
	if (state === null) return <Waiting connection={connection} />;
	return (
		<>
			<ReconnectingBar connection={connection} />
			<StaffPages state={state} session={session} onLeave={onLeave} />
		</>
	);
}

type PagesProps = { state: StaffState; session: LoginResponse; onLeave: () => void };

function StaffPages({ state, session, onLeave }: PagesProps) {
	const { role, token } = session;
	const call = useMemo(() => caller(token), [token]);
	const { tables, menu } = state;
	const seen = useSeenRounds(tables);
	const isAdmin = role === "admin";
	return (
		<div className="mx-auto max-w-5xl">
			<StaffHeader isAdmin={isAdmin} onLeave={onLeave} />
			<main className="p-4 pb-12">
				<Routes>
					<Route
						path="/staff"
						element={
							<TablesPage
								tables={tables}
								hasNew={seen.hasNew}
							/>
						}
					/>
					<Route
						path="/staff/tables/:id"
						element={<TablePage {...{ tables, call, seen }} />}
					/>
					<Route
						path="/staff/menu"
						element={<MenuPage {...{ menu, call, isAdmin }} />}
					/>
					{isAdmin && (
						<Route
							path="/admin/tables"
							element={
								<TablesAdmin
									{...{ tables, call }}
								/>
							}
						/>
					)}
					<Route
						path="*"
						element={<Navigate to="/staff" replace />}
					/>
				</Routes>
			</main>
		</div>
	);
}
