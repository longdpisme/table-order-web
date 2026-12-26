const number = new Intl.NumberFormat("vi-VN");
const clock = new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit" });

export function money(amount: number): string {
	return `${number.format(amount)}đ`;
}

export function timeOfDay(at: number): string {
	return clock.format(at);
}
