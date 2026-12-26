import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vitest";
import type { StaffTable } from "../src/contract.ts";
import { FakeApi } from "./fakeApi.ts";
import { notes } from "./fakeAudio.ts";
import { openApp, signIn } from "./openApp.tsx";
import { item, menu, round, table } from "./states.ts";

let api: FakeApi;
beforeEach(() => {
	api = new FakeApi();
	notes.mockClear();
});

const show = (...tables: StaffTable[]) =>
	api.socket.receive({ kind: "staff", state: { tables, menu } });

async function openStaff(path: string, ...tables: StaffTable[]) {
	signIn("staff");
	openApp(path);
	await waitFor(() => expect(api.sockets).toHaveLength(1));
	api.socket.open();
	show(...tables);
}

const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));

test("the right PIN opens the tables, and the device remembers it", async () => {
	const body = { token: "t1", role: "staff", expiresAt: Date.now() + 12 * 3600 * 1000 };
	api.answer("POST /login", { status: 200, body });
	const { unmount } = openApp("/staff");
	await userEvent.type(await screen.findByLabelText("Mã PIN"), "222222{Enter}");
	expect(api.bodies("POST /login")).toEqual([{ pin: "222222" }]);
	api.socket.open();
	show(table(1));
	expect(screen.getByRole("link", { name: /Bàn 1/ })).toBeVisible();

	unmount();
	openApp("/staff");
	api.socket.open();
	expect(api.socket.sent).toEqual([{ kind: "hello", as: "staff", token: "t1" }]);
	expect(screen.queryByLabelText("Mã PIN")).toBeNull();
});

test("a wrong PIN says so, and a locked one says for how long", async () => {
	openApp("/staff");
	const pin = await screen.findByLabelText("Mã PIN");
	api.fail("POST /login", { code: "wrong_pin" });
	await userEvent.type(pin, "999999{Enter}");
	expect(screen.getByRole("alert")).toHaveTextContent("Mã PIN không đúng.");
	api.fail("POST /login", { code: "pin_locked", retryAfterSeconds: 42 });
	await press("Vào");
	expect(screen.getByRole("alert")).toHaveTextContent("Thử lại sau 42 giây");
});

test("an expired or refused session asks for the PIN again", async () => {
	await openStaff("/staff", table(1));
	api.socket.lose(4401);
	expect(screen.getByLabelText("Mã PIN")).toBeVisible();
});

test("a new round rings and marks its table until someone opens it", async () => {
	await openStaff("/staff", table(1), table(2, []));
	await press("Bật âm thanh");
	await waitFor(() =>
		expect(screen.queryByRole("button", { name: "Bật âm thanh" })).toBeNull(),
	);
	expect(notes).not.toHaveBeenCalled();

	const accepted = table(2, [round({ status: "accepted" })]);
	show(table(1), accepted);
	expect(notes).toHaveBeenCalled();
	const tile = screen.getByRole("link", { name: /Bàn 2/ });
	expect(tile).toHaveTextContent("Lượt mới");

	notes.mockClear();
	show(table(1), accepted);
	expect(notes).not.toHaveBeenCalled();
	await userEvent.click(tile);
	await userEvent.click(screen.getByRole("link", { name: "Về danh sách bàn" }));
	expect(screen.getByRole("link", { name: /Bàn 2/ })).not.toHaveTextContent("Lượt mới");
});

test("tables that wait for staff come first", async () => {
	const serving = table(2, [round({ status: "accepted" })], 178_000);
	await openStaff("/staff", table(1), serving, table(3, [round({ id: 32 })]), table(4, []));
	const texts = screen.getAllByRole("listitem").map(({ textContent }) => textContent);
	expect(texts[0]).toMatch(/Bàn 3.*Chờ nhận/);
	expect(texts[1]).toMatch(/Bàn 1.*Trống/);
	expect(texts[2]).toMatch(/Bàn 2.*Đang phục vụ.*178.000đ/);
	expect(texts[3]).toMatch(/Bàn 4.*Đang chọn món/);
});

test("an open table shows every round with notes, statuses and the total", async () => {
	const first = round({
		status: "accepted",
		items: [item({ note: "Ít cay", status: "served" })],
	});
	const second = round({ id: 32, number: 2, status: "accepted", items: [item({ id: 22 })] });
	await openStaff("/staff/tables/5", table(5, [first, second], 356_000));
	const served = within(screen.getByRole("article", { name: "Lượt 1" }));
	expect(served.getByText("Ít cay")).toBeVisible();
	expect(served.getByText("Đã ra")).toBeVisible();
	const pending = within(screen.getByRole("article", { name: "Lượt 2" }));
	expect(pending.getByText("Chờ làm")).toBeVisible();
	expect(screen.getByText("Tạm tính").parentElement).toHaveTextContent("356.000đ");
});

test("staff accept a round, or reject it after a question", async () => {
	await openStaff("/staff/tables/5", table(5, [round()]));
	await press("Nhận");
	expect(api.bodies("POST /staff/rounds/31/accept")).toHaveLength(1);
	await press("Từ chối");
	expect(api.bodies("POST /staff/rounds/31/reject")).toHaveLength(0);
	await userEvent.click(
		within(screen.getByRole("dialog")).getByRole("button", { name: "Từ chối" }),
	);
	expect(api.bodies("POST /staff/rounds/31/reject")).toHaveLength(1);
	expect(screen.queryByRole("dialog")).toBeNull();
});

test("a dish moves from waiting to cooking to served, or is cancelled", async () => {
	const withItem = (status: "pending" | "cooking") =>
		table(5, [round({ status: "accepted", items: [item({ status })] })]);
	await openStaff("/staff/tables/5", withItem("pending"));
	await press("Hủy món");
	await userEvent.click(
		within(screen.getByRole("dialog")).getByRole("button", { name: "Hủy món" }),
	);
	await press("Bắt đầu làm");
	show(withItem("cooking"));
	await press("Đã ra món");
	expect(api.bodies("POST /staff/items/21/status")).toEqual([
		{ status: "cancelled" },
		{ status: "cooking" },
		{ status: "served" },
	]);
});

test("closing a table with dishes to come asks twice", async () => {
	const error = { error: { code: "unserved_items" } };
	api.answer("POST /staff/tables/5/close", { status: 409, body: error }, { status: 204 });
	await openStaff("/staff/tables/5", table(5, [round({ status: "accepted" })]));
	await press("Đóng bàn");
	const dialog = within(screen.getByRole("dialog"));
	await userEvent.click(dialog.getByRole("button", { name: "Đóng bàn" }));
	expect(dialog.getByRole("heading", { name: "Còn món chưa ra" })).toBeVisible();
	await userEvent.click(dialog.getByRole("button", { name: "Vẫn đóng bàn" }));
	expect(api.bodies("POST /staff/tables/5/close")).toEqual([
		{ force: false },
		{ force: true },
	]);
	expect(screen.queryByRole("dialog")).toBeNull();
	expect(screen.getByRole("link", { name: /Bàn 5/ })).toBeVisible();
});

test("staff mark a dish as sold out", async () => {
	await openStaff("/staff/menu");
	await userEvent.click(screen.getByRole("switch", { name: "Còn Bò Mỹ" }));
	expect(api.bodies("PUT /staff/dishes/1/sold-out")).toEqual([{ soldOut: true }]);
});

test("the staff PIN gives no way to manage the menu or tables", async () => {
	await openStaff("/admin/tables", table(1));
	expect(screen.getByRole("link", { name: /Bàn 1/ })).toBeVisible();
	expect(screen.queryByRole("link", { name: "Quản lý bàn" })).toBeNull();
	await userEvent.click(screen.getByRole("link", { name: "Menu" }));
	expect(screen.getByRole("switch", { name: "Còn Bò Mỹ" })).toBeVisible();
	expect(screen.queryByRole("button", { name: /Thêm|Sửa|Xóa/ })).toBeNull();
});
