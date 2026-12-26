# Requirements

Giao diện web của hệ thống gọi món tại bàn cho một quán ăn. Phạm vi chung và luật nghiệp vụ nằm ở [foundation/requirements.md](https://github.com/longdpisme/table-order-api/blob/main/.specs/foundation/requirements.md) của table-order-api.

## In scope

- `ordering`: màn hình gọi món cho khách, màn hình order cho nhân viên, màn hình menu và bàn cho admin. Làm trước.
- `payment`: màn hình tính tiền và VietQR. Làm sau.

## Out of scope

- App iOS và Android.
- Ngôn ngữ khác ngoài tiếng Việt.
- Dùng khi mất mạng.

## Constraints

- Màn hình của khách làm cho điện thoại trước, rộng từ 360px, chạy ngay trong trình duyệt.
- Màn hình của nhân viên và admin dùng được trên điện thoại và máy tính.
- Không lặp lại luật nghiệp vụ. Spec ở đây chỉ nói người dùng thấy và làm được gì.
- Khi hai repo mâu thuẫn, spec của API đúng.

## Acceptance criteria

- [ ] Clone mới chạy được bằng các lệnh ghi trong [AGENTS.md](../../AGENTS.md).
- [ ] GitHub chạy lint, type check, test và build trên mọi PR.

## Open questions

- Chưa có thiết kế giao diện. Tạm làm theo kiểu Haidilao: danh mục bên trái, món bên phải, giỏ ở cuối màn hình.
