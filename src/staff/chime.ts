import { useSyncExternalStore } from "react";

let context: AudioContext | null = null;
const listeners = new Set<() => void>();

// browsers keep sound off until the first tap
async function unlock(): Promise<void> {
	context ??= new AudioContext();
	await context.resume();
	for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
	const events = ["click", "keydown"];
	for (const event of events) document.addEventListener(event, unlock);
	listeners.add(listener);
	return () => {
		for (const event of events) document.removeEventListener(event, unlock);
		listeners.delete(listener);
	};
}

export function useChimeReady(): boolean {
	return useSyncExternalStore(subscribe, () => context?.state === "running");
}

/** Two rising notes. Silent when sound is still locked. */
export function playChime(): void {
	if (context?.state !== "running") return;
	for (const [index, pitch] of [660, 990].entries()) {
		const start = context.currentTime + index * 0.18;
		const note = context.createOscillator();
		const volume = context.createGain();
		note.frequency.value = pitch;
		volume.gain.setValueAtTime(0.4, start);
		volume.gain.exponentialRampToValueAtTime(0.001, start + 0.5);
		note.connect(volume).connect(context.destination);
		note.start(start);
		note.stop(start + 0.5);
	}
}
