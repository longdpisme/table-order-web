import { type Browser, expect, type Page, test } from "@playwright/test";
import jsQR from "jsqr";
import { PNG } from "pngjs";
import { pins } from "../playwright.config.ts";

test("from an empty restaurant to a closed table", async ({ browser }) => {
	const admin = await open(browser, "/admin/tables", 1000);
	await enterPin(admin, pins.admin);
	const link = await addTable(admin, "Bàn 5");
	await addDish(admin);

	const [an, binh] = [await open(browser, link), await open(browser, link)];
	await expect(an.getByRole("heading", { name: "Bàn 5" })).toBeVisible();
	await expect(an.locator("li img")).toHaveJSProperty("naturalWidth", 800);

	await an.getByRole("button", { name: "Thêm Bò Mỹ" }).click();
	await binh.getByRole("button", { name: "Thêm Bò Mỹ" }).click();
	await expect(an.getByRole("button", { name: "Giỏ của bàn, 2 món" })).toBeVisible();
	await sendCart(binh);
	await expect(binh.getByText("Đang chờ nhân viên nhận")).toBeVisible();

	const staff = await open(browser, "/staff", 1000);
	await enterPin(staff, pins.staff);
	await staff.getByRole("link", { name: /Bàn 5.*Chờ nhận/ }).click();
	await staff.getByRole("button", { name: "Nhận", exact: true }).click();
	await staff.getByRole("button", { name: "Bắt đầu làm" }).click();
	await an.getByRole("tab", { name: "Đã gọi (1)" }).click();
	await expect(an.getByText("Đang làm")).toBeVisible();
	await expect(an.getByText("Tạm tính").locator("..")).toContainText("178.000đ");

	await staff.getByRole("button", { name: "Đóng bàn" }).click();
	await staff.getByRole("dialog").getByRole("button", { name: "Đóng bàn" }).click();
	await staff.getByRole("button", { name: "Vẫn đóng bàn" }).click();
	await expect(staff.getByRole("link", { name: /Bàn 5.*Trống/ })).toBeVisible();
	await expect(an.getByText("Bàn chưa gọi món nào.")).toBeVisible();
});

test("a code that was never printed shows no menu", async ({ browser }) => {
	const guest = await open(browser, "/t#made-up");
	await expect(
		guest.getByRole("heading", { name: "Mã QR này không còn dùng được" }),
	).toBeVisible();
});

/** A device of its own. Guests get the narrowest phone we support. */
async function open(browser: Browser, url: string, width = 360): Promise<Page> {
	const context = await browser.newContext({ viewport: { width, height: 740 } });
	const page = await context.newPage();
	await page.goto(url);
	return page;
}

async function enterPin(page: Page, pin: string): Promise<void> {
	await page.getByLabel("Mã PIN").fill(pin);
	await page.getByRole("button", { name: "Vào" }).click();
}

/** Returns what a phone reads from the code of the new table. */
async function addTable(admin: Page, name: string): Promise<string> {
	await admin.getByRole("button", { name: "Thêm bàn" }).click();
	await admin.getByLabel("Tên").fill(name);
	await admin.getByRole("button", { name: "Lưu" }).click();
	const code = admin.getByRole("img", { name: `Mã QR của ${name}` });
	const { data, width, height } = PNG.sync.read(await code.screenshot());
	const read = jsQR(new Uint8ClampedArray(data), width, height);
	if (read === null) throw new Error("the QR code cannot be read");
	return read.data;
}

async function addDish(admin: Page): Promise<void> {
	await admin.getByRole("link", { name: "Menu" }).click();
	await admin.getByRole("button", { name: "Thêm danh mục" }).click();
	await admin.getByLabel("Tên").fill("Thịt");
	await admin.getByRole("button", { name: "Lưu" }).click();
	await admin.getByRole("button", { name: "Thêm món" }).click();
	await admin.getByLabel("Tên").fill("Bò Mỹ");
	await admin.getByLabel("Giá (đồng)").fill("89000");
	const buffer = PNG.sync.write(new PNG({ width: 1600, height: 1200, fill: true }));
	await admin
		.getByLabel("Ảnh")
		.setInputFiles({ name: "bo.png", mimeType: "image/png", buffer });
	await expect(admin.getByRole("button", { name: "Bỏ ảnh" })).toBeVisible();
	await admin.getByRole("button", { name: "Lưu" }).click();
	await expect(admin.getByRole("heading", { name: "Bò Mỹ" })).toBeVisible();
}

async function sendCart(guest: Page): Promise<void> {
	await guest.getByRole("button", { name: /Giỏ của bàn/ }).click();
	await guest.getByRole("button", { name: "Gọi món" }).click();
}
