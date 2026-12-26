// Copied from longdpisme/table-order-api at f915a0da826ae78cc0524bdc3f8763f368bfdb75.
// Do not edit: run npm run contract.

// The API as the web app sees it. table-order-web copies this file, so it imports nothing.

export type Role = "staff" | "admin";

export type Category = { id: number; name: string };

export type Dish = {
	id: number;
	categoryId: number;
	name: string;
	/** VND, whole number */
	price: number;
	description: string;
	imageId: number | null;
	soldOut: boolean;
};

export type Menu = { categories: Category[]; dishes: Dish[] };

export type CartItem = {
	id: number;
	dishId: number;
	name: string;
	price: number;
	quantity: number;
	note: string;
	/** also true when the dish is gone from the menu */
	soldOut: boolean;
};

export type Cart = { version: number; items: CartItem[] };

export type RoundStatus = "waiting" | "accepted" | "rejected";

export type ItemStatus = "pending" | "cooking" | "served" | "cancelled";

export type RoundItem = {
	id: number;
	name: string;
	price: number;
	quantity: number;
	note: string;
	status: ItemStatus;
};

export type Round = {
	id: number;
	/** 1 for the first round of a visit */
	number: number;
	status: RoundStatus;
	/** ms since 1970 */
	createdAt: number;
	items: RoundItem[];
};

export type GuestState = {
	tableName: string;
	menu: Menu;
	cart: Cart;
	rounds: Round[];
	total: number;
};

export type Visit =
	{ kind: "none" } | { kind: "open"; openedAt: number; rounds: Round[]; total: number };

export type StaffTable = { id: number; name: string; visit: Visit };

export type StaffState = { tables: StaffTable[]; menu: Menu };

/** For the QR code, so only for admin. */
export type AdminTable = { id: number; name: string; token: string };

export const limits = {
	quantity: 20,
	note: 200,
	name: 100,
	description: 500,
	price: 100_000_000,
	imageBytes: 500 * 1024,
} as const;

export type LoginRequest = { pin: string };
export type LoginResponse = { token: string; role: Role; expiresAt: number };

export type CartAddRequest = { dishId: number; quantity: number; note: string };
export type CartEditRequest = { quantity: number; note: string };
export type SendCartRequest = { cartVersion: number };

export type ItemStatusRequest = { status: Exclude<ItemStatus, "pending"> };
export type CloseTableRequest = { force: boolean };
export type SoldOutRequest = { soldOut: boolean };

export type NameRequest = { name: string };
export type DishRequest = Omit<Dish, "id" | "soldOut">;
export type CreatedResponse = { id: number };

export type ApiError =
	| {
			code:
				| "invalid_input"
				| "wrong_pin"
				| "invalid_token"
				| "forbidden"
				| "not_found"
				| "cart_empty"
				| "cart_changed"
				| "wrong_status"
				| "table_in_use"
				| "category_in_use"
				| "unserved_items"
				| "internal";
	  }
	| { code: "sold_out"; dishes: string[] }
	| { code: "pin_locked"; retryAfterSeconds: number };

export type ErrorResponse = { error: ApiError };

/** First message is always a hello. Ping every 30s after that, and expect a pong. */
export type ClientMessage =
	{ kind: "hello"; as: "guest" | "staff"; token: string } | { kind: "ping" };

export type ServerMessage =
	| { kind: "guest"; state: GuestState }
	| { kind: "staff"; state: StaffState }
	| { kind: "pong" };

export const closeCodes = {
	/** wrong, replaced or expired token: do not reconnect with it */
	invalidToken: 4401,
	/** no hello in time, or silent for too long: reconnect */
	timeout: 4408,
} as const;
