import { act, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { retryDelay } from "../src/connection.ts";
import { FakeApi } from "./fakeApi.ts";
import { openApp } from "./openApp.tsx";
import { guest } from "./states.ts";

let api: FakeApi;
beforeEach(() => {
	vi.useFakeTimers();
	api = new FakeApi();
	openApp("/t#table-token");
});
afterEach(() => {
	vi.useRealTimers();
});

const pass = (seconds: number) => act(() => vi.advanceTimersByTime(seconds * 1000));

function connect() {
	api.socket.open();
	api.socket.receive({ kind: "guest", state: guest() });
}

test("retries after 1, 2, 4 and then every 8 seconds", () => {
	expect([0, 1, 2, 3, 4, 50].map(retryDelay)).toEqual([1000, 2000, 4000, 8000, 8000, 8000]);
});

test("a server that sleeps is explained after 5 seconds", () => {
	pass(4);
	expect(screen.queryByText(/đang khởi động/)).toBeNull();
	pass(1);
	expect(screen.getByText("Hệ thống đang khởi động, chờ khoảng 1 phút.")).toBeVisible();
});

test("a lost connection keeps the menu, says so, and comes back", () => {
	connect();
	api.socket.lose();
	expect(screen.getByText("Đang kết nối lại...")).toBeVisible();
	expect(screen.getByRole("heading", { name: "Bò Mỹ" })).toBeVisible();
	pass(1);
	expect(api.sockets).toHaveLength(2);
	connect();
	expect(screen.queryByText("Đang kết nối lại...")).toBeNull();
});

test("a code replaced during the visit stops the table", () => {
	connect();
	api.socket.lose(4401);
	pass(60);
	expect(
		screen.getByRole("heading", { name: "Mã QR này không còn dùng được" }),
	).toBeVisible();
	expect(api.sockets).toHaveLength(1);
});

test("pings every 30 seconds and reconnects when no pong comes", () => {
	connect();
	pass(30);
	expect(api.socket.sent.at(-1)).toEqual({ kind: "ping" });
	api.socket.receive({ kind: "pong" });
	pass(10);
	expect(api.sockets).toHaveLength(1);
	pass(20);
	pass(10);
	expect(screen.getByText("Đang kết nối lại...")).toBeVisible();
	pass(1);
	expect(api.sockets).toHaveLength(2);
});

test("a phone that wakes up reconnects at once", () => {
	connect();
	api.socket.lose();
	act(() => window.dispatchEvent(new Event("online")));
	expect(api.sockets).toHaveLength(2);
});
