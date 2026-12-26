import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vitest";
import type { GuestState } from "../src/contract.ts";
import { FakeApi } from "./fakeApi.ts";
import { openApp } from "./openApp.tsx";
import { beef, cartItem, guest, item, menu, round } from "./states.ts";

let api: FakeApi;
beforeEach(() => {
	api = new FakeApi();
});

const show = (state: GuestState) => api.socket.receive({ kind: "guest", state });

function scan(state: GuestState) {
	openApp("/t#table-token");
	api.socket.open();
	show(state);
}

const openCart = () => userEvent.click(screen.getByRole("button", { name: /Giỏ của bàn/ }));

test("a scanned code shows the table and its menu without a login", () => {
	scan(guest());
	expect(api.socket.sent).toEqual([{ kind: "hello", as: "guest", token: "table-token" }]);
	expect(screen.getByRole("heading", { name: "Bàn 5" })).toBeVisible();
	expect(screen.getByRole("heading", { name: "Bò Mỹ" })).toBeVisible();
	expect(screen.getByText("89.000đ")).toBeVisible();
	expect(screen.queryByRole("textbox")).toBeNull();
});

test("an invalid code asks to call staff and does not reconnect", () => {
	openApp("/t#old-token");
	api.socket.open();
	api.socket.lose(4401);
	expect(
		screen.getByRole("heading", { name: "Mã QR này không còn dùng được" }),
	).toBeVisible();
	expect(screen.getByText(/Nhờ nhân viên/)).toBeVisible();
	expect(api.sockets).toHaveLength(1);
});

test("a sold out dish stays in the menu and cannot be added", () => {
	scan(guest({ menu: { ...menu, dishes: [{ ...beef, soldOut: true }] } }));
	expect(screen.getByRole("heading", { name: "Bò Mỹ" })).toBeVisible();
	expect(screen.getByText("Hết")).toBeVisible();
	expect(screen.getByRole("button", { name: "Thêm Bò Mỹ" })).toBeDisabled();
});

test("adding a dish sends it to the cart of the table", async () => {
	scan(guest());
	await userEvent.click(screen.getByRole("button", { name: "Thêm Bò Mỹ" }));
	expect(api.requests).toEqual([
		{
			call: "POST /table/cart",
			token: "Bearer table-token",
			body: { dishId: 1, quantity: 1, note: "" },
		},
	]);
});

test("a dish added by someone else appears in the cart by itself", async () => {
	scan(guest());
	expect(screen.queryByRole("button", { name: /Giỏ của bàn/ })).toBeNull();
	show(guest({ cart: { version: 2, items: [cartItem()] } }));
	expect(screen.getByRole("button", { name: /Giỏ của bàn, 2 món/ })).toHaveTextContent(
		"178.000đ",
	);
	await openCart();
	show(
		guest({
			cart: {
				version: 3,
				items: [cartItem(), cartItem({ id: 12, name: "Trà đá" })],
			},
		}),
	);
	expect(within(screen.getByRole("dialog")).getByText("Trà đá")).toBeVisible();
});

test("quantity, note and removal are sent for one cart line", async () => {
	scan(guest({ cart: { version: 1, items: [cartItem({ note: "Ít cay" })] } }));
	await openCart();
	await userEvent.click(screen.getByRole("button", { name: "Thêm một Bò Mỹ" }));
	await userEvent.click(screen.getByRole("button", { name: "Bớt Bò Mỹ" }));
	await userEvent.click(screen.getByRole("button", { name: "Sửa ghi chú" }));
	const note = screen.getByRole("textbox", { name: "Ghi chú: Bò Mỹ" });
	expect(screen.getByRole("button", { name: "Gọi món" })).toBeDisabled();
	await userEvent.clear(note);
	await userEvent.type(note, "Không hành");
	await userEvent.click(screen.getByRole("button", { name: "Lưu" }));
	expect(api.bodies("PATCH /table/cart/11")).toEqual([
		{ quantity: 3, note: "Ít cay" },
		{ quantity: 1, note: "Ít cay" },
		{ quantity: 2, note: "Không hành" },
	]);
	show(guest({ cart: { version: 2, items: [cartItem({ quantity: 1 })] } }));
	await userEvent.click(screen.getByRole("button", { name: "Bỏ Bò Mỹ khỏi giỏ" }));
	expect(api.bodies("DELETE /table/cart/11")).toHaveLength(1);
});

test("a sent round waits for staff, and the guest sees when it is rejected", async () => {
	scan(guest({ cart: { version: 7, items: [cartItem()] } }));
	await openCart();
	await userEvent.click(screen.getByRole("button", { name: "Gọi món" }));
	expect(api.bodies("POST /table/rounds")).toEqual([{ cartVersion: 7 }]);
	show(guest({ rounds: [round()] }));
	expect(screen.getByRole("tab", { name: "Đã gọi (1)" })).toHaveAttribute(
		"aria-selected",
		"true",
	);
	expect(screen.getByText("Đang chờ nhân viên nhận")).toBeVisible();
	show(guest({ rounds: [round({ status: "rejected" })] }));
	expect(screen.getByText("Đã bị từ chối")).toBeVisible();
});

test("ordered dishes show their status and the running total", async () => {
	const items = [
		item({ status: "cooking" }),
		item({ id: 22, name: "Trà đá", price: 5_000, quantity: 1, status: "served" }),
		item({ id: 23, name: "Nấm", status: "cancelled" }),
	];
	scan(guest({ rounds: [round({ status: "accepted", items })], total: 183_000 }));
	await userEvent.click(screen.getByRole("tab", { name: "Đã gọi (1)" }));
	for (const text of ["Đang làm", "Đã ra", "Đã hủy"]) {
		expect(screen.getByText(text)).toBeVisible();
	}
	expect(screen.getByText("Tạm tính").parentElement).toHaveTextContent("183.000đ");
});

test("without network the cart stays and can be sent again", async () => {
	api.answer("POST /table/rounds", "offline", { status: 204 });
	scan(guest({ cart: { version: 1, items: [cartItem()] } }));
	await openCart();
	await userEvent.click(screen.getByRole("button", { name: "Gọi món" }));
	expect(screen.getByRole("alert")).toHaveTextContent("Không gửi được");
	expect(within(screen.getByRole("dialog")).getByText("Bò Mỹ")).toBeVisible();
	await userEvent.click(screen.getByRole("button", { name: "Gửi lại" }));
	expect(api.bodies("POST /table/rounds")).toHaveLength(2);
	expect(screen.queryByRole("dialog")).toBeNull();
});

test("a sold out dish in the cart is named and can be removed", async () => {
	api.fail("POST /table/rounds", { code: "sold_out", dishes: ["Bò Mỹ"] });
	scan(guest({ cart: { version: 1, items: [cartItem({ soldOut: true })] } }));
	await openCart();
	await userEvent.click(screen.getByRole("button", { name: "Gọi món" }));
	expect(screen.getByRole("alert")).toHaveTextContent("Món đã hết: Bò Mỹ");
	await userEvent.click(screen.getByRole("button", { name: "Bỏ Bò Mỹ khỏi giỏ" }));
	expect(api.bodies("DELETE /table/cart/11")).toHaveLength(1);
});

test("a cart changed by someone else must be checked before it is sent", async () => {
	api.fail("POST /table/rounds", { code: "cart_changed" });
	scan(guest({ cart: { version: 1, items: [cartItem()] } }));
	await openCart();
	await userEvent.click(screen.getByRole("button", { name: "Gọi món" }));
	expect(screen.getByRole("alert")).toHaveTextContent(
		"Giỏ vừa thay đổi, kiểm tra lại rồi gửi.",
	);
});
