import { Volume2Icon } from "lucide-react";
import { NavLink } from "react-router";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { vi } from "@/vi.ts";
import { useChimeReady } from "./chime.ts";

export function StaffHeader({ isAdmin, onLeave }: { isAdmin: boolean; onLeave: () => void }) {
	const canPlay = useChimeReady();
	const links = [
		{ to: "/staff", text: vi.staff.tables },
		{ to: "/staff/menu", text: vi.staff.menu },
		...(isAdmin ? [{ to: "/admin/tables", text: vi.staff.manageTables }] : []),
	];
	return (
		<header className="flex flex-wrap items-center justify-between gap-x-4 border-b px-4 print:hidden">
			<nav className="flex flex-wrap gap-x-5">
				{links.map(({ to, text }) => (
					<NavLink
						key={to}
						to={to}
						end
						className={({ isActive }) =>
							cn(
								"-mb-px flex min-h-12 items-center border-b-2 font-semibold",
								isActive
									? "border-primary text-primary"
									: "border-transparent text-muted-foreground",
							)
						}
					>
						{text}
					</NavLink>
				))}
			</nav>
			<div className="flex items-center gap-2 py-1">
				{!canPlay && (
					// any tap unlocks sound, this one just asks for it
					<Button
						variant="secondary"
						className="h-10"
						title={vi.staff.soundHelp}
					>
						<Volume2Icon />
						{vi.staff.soundOn}
					</Button>
				)}
				<Button variant="ghost" className="h-10" onClick={onLeave}>
					{vi.staff.leave}
				</Button>
			</div>
		</header>
	);
}
