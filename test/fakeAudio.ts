import { vi } from "vitest";

/** Called for each note that plays. */
export const notes = vi.fn();
export class FakeAudio {
	state = "suspended";
	currentTime = 0;
	resume = async () => {
		this.state = "running";
	};
	createGain = () => ({
		gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
		connect: () => {},
	});
	createOscillator = () => ({
		frequency: {},
		connect: (next: unknown) => next,
		start: notes,
		stop() {},
	});
}
