import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { FakeAudio } from "./fakeAudio.ts";

// jsdom has no sound and no layout
vi.stubGlobal("AudioContext", FakeAudio);
vi.stubGlobal(
	"ResizeObserver",
	class {
		observe() {}
		unobserve() {}
		disconnect() {}
	},
);
Element.prototype.scrollIntoView = () => {};
Element.prototype.hasPointerCapture = () => false;

afterEach(() => {
	cleanup();
	localStorage.clear();
});
