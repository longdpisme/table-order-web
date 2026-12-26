import type {
	CartItem,
	Dish,
	GuestState,
	Menu,
	Round,
	RoundItem,
	StaffTable,
} from "../src/contract.ts";

export const beef: Dish = {
	id: 1,
	categoryId: 1,
	name: "Bò Mỹ",
	price: 89_000,
	description: "Thái mỏng",
	imageId: null,
	soldOut: false,
};
export const tea: Dish = { ...beef, id: 2, categoryId: 2, name: "Trà đá", price: 5_000 };

export const menu: Menu = {
	categories: [
		{ id: 1, name: "Thịt" },
		{ id: 2, name: "Đồ uống" },
	],
	dishes: [beef, tea],
};

export const cartItem = (change: Partial<CartItem> = {}): CartItem => ({
	id: 11,
	dishId: 1,
	name: "Bò Mỹ",
	price: 89_000,
	quantity: 2,
	note: "",
	soldOut: false,
	...change,
});

export const item = (change: Partial<RoundItem> = {}): RoundItem => ({
	id: 21,
	name: "Bò Mỹ",
	price: 89_000,
	quantity: 2,
	note: "",
	status: "pending",
	...change,
});

export const round = (change: Partial<Round> = {}): Round => ({
	id: 31,
	number: 1,
	status: "waiting",
	createdAt: 0,
	items: [item()],
	...change,
});

export const guest = (change: Partial<GuestState> = {}): GuestState => ({
	tableName: "Bàn 5",
	menu,
	cart: { version: 1, items: [] },
	rounds: [],
	total: 0,
	...change,
});

export const table = (id: number, rounds: Round[] | null = null, total = 0): StaffTable => ({
	id,
	name: `Bàn ${id}`,
	visit: rounds === null ? { kind: "none" } : { kind: "open", openedAt: 0, rounds, total },
});
