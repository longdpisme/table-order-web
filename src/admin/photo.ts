import { limits } from "@/contract.ts";

const maxSide = 800;
const qualities = [0.85, 0.7, 0.5, 0.3];

/** Smaller JPEG of a photo. Null when the browser cannot read the file. */
export async function shrinkPhoto(file: File): Promise<Blob | null> {
	const image = await createImageBitmap(file).catch(() => null);
	if (image === null) return null;
	const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
	const canvas = document.createElement("canvas");
	canvas.width = Math.round(image.width * scale);
	canvas.height = Math.round(image.height * scale);
	const context = canvas.getContext("2d");
	if (context === null) return null;
	// JPEG has no transparency, clear parts would turn black
	context.fillStyle = "white";
	context.fillRect(0, 0, canvas.width, canvas.height);
	context.drawImage(image, 0, 0, canvas.width, canvas.height);
	for (const quality of qualities) {
		const blob = await toJpeg(canvas, quality);
		if (blob !== null && blob.size <= limits.imageBytes) return blob;
	}
	return null;
}

function toJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
	return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}
