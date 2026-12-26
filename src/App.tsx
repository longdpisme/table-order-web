import { lazy, Suspense } from "react";
import { Route, Routes, useLocation } from "react-router";
import { FullPage } from "./components/FullPage.tsx";
import { GuestPage } from "./guest/GuestPage.tsx";
import { vi } from "./vi.ts";

// guests never download this part
const StaffArea = lazy(() => import("./staff/StaffArea.tsx"));

export function App() {
	const { pathname } = useLocation();
	return (
		<Suspense fallback={<FullPage title={vi.loading} />}>
			{/^\/(staff|admin)(\/|$)/.test(pathname) ? <StaffArea /> : <GuestRoutes />}
		</Suspense>
	);
}

function GuestRoutes() {
	return (
		<Routes>
			<Route path="/t" element={<ScannedTable />} />
			<Route path="*" element={<FullPage title={vi.pageNotFound} />} />
		</Routes>
	);
}

function ScannedTable() {
	const token = useLocation().hash.slice(1);
	return <GuestPage key={token} token={token} />;
}
