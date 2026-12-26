import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import jsQR from "jsqr";
import { beforeEach, expect, test, vi } from "vitest";
import { shrinkPhoto } from "../src/admin/photo.ts";
import type { StaffTable } from "../src/contract.ts";
import { FakeApi } from "./fakeApi.ts";
import { openApp, signIn } from "./openApp.tsx";
import { menu, table } from "./states.ts";

// jsdom has no canvas, the browser test covers the real one
vi.mock("../src/admin/photo.ts", () => ({ shrinkPhoto: vi.fn() }));

let api: FakeApi;
beforeEach(() => {
	api = new FakeApi();
	URL.createObjectURL = () => "blob:preview";
});

async function openAdmin(path: string, ...tables: StaffTable[]) {
	signIn("admin");
	openApp(path);
	await waitFor(() => expect(api.sockets).toHaveLength(1));
	api.socket.open();
	api.socket.receive({ kind: "staff", state: { tables, menu } });
}

const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));
const photo = new File(["x"], "bo.png", { type: "image/png" });

test("a new dish is sent with its name, price, category and photo", async () => {
	const small = new Blob(["small"], { type: "image/jpeg" });
	vi.mocked(shrinkPhoto).mockResolvedValue(small);
	api.answer("POST /admin/images", { status: 201, body: { id: 9 } });
	await openAdmin("/staff/menu");
	await press("Thêm món");
	await userEvent.type(screen.getByLabelText("Tên"), "Nấm kim châm");
	await userEvent.type(screen.getByLabelText("Giá (đồng)"), "39000");
	await userEvent.selectOptions(screen.getByLabelText("Danh mục"), "Đồ uống");
	await userEvent.upload(screen.getByLabelText("Ảnh"), photo);
	await press("Lưu");
	expect(api.bodies("POST /admin/images")).toEqual([small]);
	expect(api.bodies("POST /admin/dishes")).toEqual([
		{ name: "Nấm kim châm", price: 39_000, categoryId: 2, description: "", imageId: 9 },
	]);
	expect(screen.queryByRole("dialog")).toBeNull();
});

test("a file that is not a photo is refused in the form", async () => {
	vi.mocked(shrinkPhoto).mockResolvedValue(null);
	await openAdmin("/staff/menu");
	await press("Thêm món");
	await userEvent.upload(screen.getByLabelText("Ảnh"), photo);
	expect(screen.getByRole("alert")).toHaveTextContent("Không đọc được ảnh này");
});

test("a dish can be edited and deleted", async () => {
	await openAdmin("/staff/menu");
	await press("Sửa Bò Mỹ");
	const price = screen.getByLabelText("Giá (đồng)");
	await userEvent.clear(price);
	await userEvent.type(price, "99000");
	await press("Lưu");
	expect(api.bodies("PATCH /admin/dishes/1")).toEqual([
		{
			name: "Bò Mỹ",
			price: 99_000,
			categoryId: 1,
			description: "Thái mỏng",
			imageId: null,
		},
	]);
	await press("Xóa Bò Mỹ");
	await userEvent.click(
		within(screen.getByRole("dialog")).getByRole("button", { name: "Xóa Bò Mỹ" }),
	);
	expect(api.bodies("DELETE /admin/dishes/1")).toHaveLength(1);
});

test("a category with dishes cannot be deleted, and the reason is shown", async () => {
	api.fail("DELETE /admin/categories/1", { code: "category_in_use" });
	await openAdmin("/staff/menu");
	await press("Xóa Thịt");
	const dialog = within(screen.getByRole("dialog"));
	await userEvent.click(dialog.getByRole("button", { name: "Xóa Thịt" }));
	expect(dialog.getByRole("alert")).toHaveTextContent("Danh mục còn món");
});

test("each code to print has the name of its table and opens that table", async () => {
	const body = [
		{ id: 1, name: "Bàn 1", token: "token-one" },
		{ id: 2, name: "Bàn 2", token: "token-two" },
	];
	api.answer("GET /admin/tables", { status: 200, body });
	await openAdmin("/admin/tables", table(1), table(2));
	for (const { name, token } of body) {
		const code = await screen.findByRole("img", { name: `Mã QR của ${name}` });
		expect(readQr(code)).toBe(`${window.location.origin}/t#${token}`);
		const card = code.closest("li");
		expect(card && within(card).getByRole("heading")).toHaveTextContent(name);
	}
	const print = vi.fn();
	vi.stubGlobal("print", print);
	await press("In mã QR");
	expect(print).toHaveBeenCalledOnce();
});

test("tables can be added, and get a new code after a question", async () => {
	const body = [{ id: 1, name: "Bàn 1", token: "token-one" }];
	api.answer("GET /admin/tables", { status: 200, body });
	await openAdmin("/admin/tables", table(1));
	await press("Thêm bàn");
	await userEvent.type(screen.getByLabelText("Tên"), "Bàn 2{Enter}");
	expect(api.bodies("POST /admin/tables")).toEqual([{ name: "Bàn 2" }]);
	await press("Tạo lại mã của Bàn 1");
	expect(api.bodies("POST /admin/tables/1/token")).toHaveLength(0);
	await press("Tạo lại mã");
	expect(api.bodies("POST /admin/tables/1/token")).toHaveLength(1);
});

/** Paints the modules of our SVG and reads them like a phone would. */
function readQr(svg: HTMLElement): string | undefined {
	const size = Number(svg.getAttribute("viewBox")?.split(" ")[2]);
	const scale = 4;
	const side = size * scale;
	const pixels = new Uint8ClampedArray(side * side * 4).fill(255);
	const path = svg.querySelector("path")?.getAttribute("d") ?? "";
	for (const [, x, y] of path.matchAll(/M(\d+) (\d+)/g)) {
		for (let index = 0; index < scale * scale; index += 1) {
			const column = Number(x) * scale + (index % scale);
			const row = Number(y) * scale + Math.floor(index / scale);
			pixels.fill(0, (row * side + column) * 4, (row * side + column) * 4 + 3);
		}
	}
	return jsQR(pixels, side, side)?.data;
}
