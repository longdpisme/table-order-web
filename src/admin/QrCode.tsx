import { create } from "qrcode";

const quietZone = 4;

/** Black on white in every theme, because phones must read it. */
export function QrCode({ text, label }: { text: string; label: string }) {
	const { modules } = create(text, { errorCorrectionLevel: "M" });
	const size = modules.size + 2 * quietZone;
	const path = Array.from(modules.data)
		.map((isDark, index) => {
			const x = (index % modules.size) + quietZone;
			const y = Math.floor(index / modules.size) + quietZone;
			return isDark ? `M${x} ${y}h1v1h-1z` : "";
		})
		.join("");
	return (
		<svg
			viewBox={`0 0 ${size} ${size}`}
			role="img"
			aria-label={label}
			shapeRendering="crispEdges"
			className="w-full"
		>
			<rect width={size} height={size} fill="white" />
			<path d={path} fill="black" />
		</svg>
	);
}
