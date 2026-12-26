import type { Problem } from "./api.ts";
import type { ItemStatus, RoundStatus } from "./contract.ts";

/** Every text a person sees. */
export const vi = {
	loading: "Đang tải...",
	starting: "Hệ thống đang khởi động, chờ khoảng 1 phút.",
	reconnecting: "Đang kết nối lại...",
	total: "Tạm tính",
	cancel: "Bỏ qua",
	save: "Lưu",
	sending: "Đang gửi...",
	soldOut: "Hết",
	noteLabel: "Ghi chú",
	pageNotFound: "Không có trang này. Quét lại mã QR trên bàn.",

	guest: {
		invalidTitle: "Mã QR này không còn dùng được",
		invalidHelp: "Nhờ nhân viên chỉ mã mới của bàn, rồi quét lại.",
		menuTab: "Menu",
		roundsTab: "Đã gọi",
		categories: "Danh mục",
		emptyMenu: "Quán chưa có món nào trong menu.",
		add: (dish: string) => `Thêm ${dish}`,
		inCart: (count: number) => `${count} trong giỏ`,
		openCart: (count: number) => `Giỏ của bàn, ${count} món`,
		cart: "Giỏ của bàn",
		cartHelp: "Cả bàn dùng chung giỏ này.",
		cartEmpty: "Giỏ đang trống. Chọn món trong menu.",
		send: "Gọi món",
		sendAgain: "Gửi lại",
		less: (dish: string) => `Bớt ${dish}`,
		more: (dish: string) => `Thêm một ${dish}`,
		remove: (dish: string) => `Bỏ ${dish} khỏi giỏ`,
		addNote: "Thêm ghi chú",
		editNote: "Sửa ghi chú",
		noRounds: "Bàn chưa gọi món nào.",
		cartChanged: "Giỏ vừa thay đổi, kiểm tra lại rồi gửi.",
	},

	staff: {
		pinTitle: "Dành cho nhân viên",
		pin: "Mã PIN",
		enter: "Vào",
		leave: "Thoát",
		tables: "Các bàn",
		menu: "Menu",
		manageTables: "Quản lý bàn",
		soundOn: "Bật âm thanh",
		soundHelp: "Bật để nghe tiếng báo khi có lượt gọi mới.",
		noTables: "Chưa có bàn nào. Admin thêm bàn ở mục Quản lý bàn.",
		mood: {
			empty: "Trống",
			choosing: "Đang chọn món",
			waiting: "Chờ nhận",
			serving: "Đang phục vụ",
		},
		newRound: "Lượt mới",
		back: "Về danh sách bàn",
		tableGone: "Bàn này không còn nữa.",
		noVisit: "Bàn đang trống.",
		noRounds: "Khách đang chọn món, chưa gọi.",
		accept: "Nhận",
		reject: "Từ chối",
		rejectTitle: "Từ chối lượt gọi này?",
		rejectHelp: "Khách sẽ thấy lượt gọi bị từ chối. Không lấy lại được.",
		next: { pending: "Bắt đầu làm", cooking: "Đã ra món" },
		cancelItem: "Hủy món",
		cancelTitle: (dish: string) => `Hủy ${dish}?`,
		cancelHelp: "Món này sẽ không tính tiền. Không lấy lại được.",
		close: "Đóng bàn",
		closeTitle: (table: string) => `Đóng ${table}?`,
		closeHelp: "Làm khi khách đã về. Bàn sẽ trống cho khách mới.",
		unservedTitle: "Còn món chưa ra",
		unservedHelp: "Vẫn đóng bàn khi còn món khách chưa nhận?",
		closeAnyway: "Vẫn đóng bàn",
		inStock: (dish: string) => `Còn ${dish}`,
		inStockShort: "Còn",
	},

	admin: {
		addCategory: "Thêm danh mục",
		editCategory: "Sửa danh mục",
		addDish: "Thêm món",
		editDish: "Sửa món",
		editOne: (name: string) => `Sửa ${name}`,
		deleteOne: (name: string) => `Xóa ${name}`,
		deleteTitle: (name: string) => `Xóa ${name}?`,
		deleteDishHelp: "Khách sẽ không thấy món này nữa. Order cũ vẫn giữ.",
		deleteCategoryHelp: "Chỉ xóa được danh mục không còn món nào.",
		emptyMenu: "Bắt đầu bằng một danh mục, rồi thêm món vào đó.",
		name: "Tên",
		price: "Giá (đồng)",
		category: "Danh mục",
		description: "Mô tả",
		photo: "Ảnh",
		removePhoto: "Bỏ ảnh",
		badPhoto: "Không đọc được ảnh này. Chọn ảnh JPEG, PNG hoặc WebP.",
		addTable: "Thêm bàn",
		editTable: "Đổi tên bàn",
		deleteTableHelp: "Mã QR của bàn sẽ hết hiệu lực. Order cũ vẫn giữ.",
		newCode: "Tạo lại mã",
		newCodeOne: (table: string) => `Tạo lại mã của ${table}`,
		newCodeTitle: (table: string) => `Tạo lại mã của ${table}?`,
		newCodeHelp: "Mã đang dán trên bàn sẽ hết hiệu lực. Bạn phải in và dán mã mới.",
		print: "In mã QR",
		scan: "Quét để gọi món",
		noTables: "Thêm bàn để có mã QR.",
		qrOf: (table: string) => `Mã QR của ${table}`,
	},
};

export const roundStatusText: Record<RoundStatus, string> = {
	waiting: "Đang chờ nhân viên nhận",
	accepted: "Đã nhận",
	rejected: "Đã bị từ chối",
};

export const itemStatusText: Record<ItemStatus, string> = {
	pending: "Chờ làm",
	cooking: "Đang làm",
	served: "Đã ra",
	cancelled: "Đã hủy",
};

export const roundTitle = (number: number): string => `Lượt ${number}`;

export function problemText(problem: Problem): string {
	switch (problem.code) {
		case "offline":
			return "Không gửi được. Kiểm tra mạng rồi thử lại.";
		case "invalid_input":
			return "Thông tin chưa đúng. Kiểm tra lại rồi thử lại.";
		case "wrong_pin":
			return "Mã PIN không đúng.";
		case "pin_locked":
			return `Nhập sai nhiều lần. Thử lại sau ${problem.retryAfterSeconds} giây.`;
		case "invalid_token":
			return "Mã không còn hiệu lực. Quét lại mã QR hoặc nhập lại PIN.";
		case "forbidden":
			return "Chỉ admin làm được việc này.";
		case "not_found":
			return "Mục này vừa bị xóa.";
		case "cart_empty":
			return "Giỏ đang trống.";
		case "cart_changed":
			return vi.guest.cartChanged;
		case "sold_out":
			return `Món đã hết: ${problem.dishes.join(", ")}. Bỏ món đó khỏi giỏ rồi gửi lại.`;
		case "wrong_status":
			return "Người khác vừa làm việc này rồi.";
		case "table_in_use":
			return "Bàn đang có khách. Đóng bàn rồi mới xóa được.";
		case "category_in_use":
			return "Danh mục còn món. Xóa hoặc chuyển hết món trước.";
		case "unserved_items":
			return "Bàn còn món chưa ra.";
		case "internal":
			return "Hệ thống gặp lỗi. Thử lại sau ít phút.";
	}
}
