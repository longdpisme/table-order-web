# Foundation

## Requirements

Giao diện web của hệ thống gọi món tại bàn cho một quán ăn. Phạm vi chung và luật nghiệp vụ nằm ở [foundation.md#requirements](https://github.com/longdpisme/table-order-api/blob/main/.specs/foundation.md#requirements) của table-order-api.

### In scope

- `ordering`: màn hình gọi món cho khách, màn hình order cho nhân viên, màn hình menu và bàn cho admin. Làm trước.
- `payment`: màn hình tính tiền và VietQR. Làm sau.

### Out of scope

- App iOS và Android.
- Ngôn ngữ khác ngoài tiếng Việt.
- Dùng khi mất mạng.

### Constraints

- Màn hình của khách làm cho điện thoại trước, rộng từ 360px, chạy ngay trong trình duyệt.
- Màn hình của nhân viên và admin dùng được trên điện thoại và máy tính.
- Không lặp lại luật nghiệp vụ. Spec ở đây chỉ nói người dùng thấy và làm được gì.
- Khi hai repo mâu thuẫn, spec của API đúng.

### Acceptance criteria

- [ ] Clone mới chạy được bằng các lệnh ghi trong [AGENTS.md](../AGENTS.md).
- [ ] GitHub chạy lint, type check, test và build trên mọi PR.

### Open questions

- Chưa có thiết kế giao diện. Tạm làm theo kiểu Haidilao: danh mục bên trái, món bên phải, giỏ ở cuối màn hình.

## Design

### Approach

Web là một trang tĩnh, gọi thẳng [table-order-api](https://github.com/longdpisme/table-order-api). Nó không có server riêng và không giữ dữ liệu của quán. Sơ đồ chung nằm ở [foundation.md#design](https://github.com/longdpisme/table-order-api/blob/main/.specs/foundation.md#design) của table-order-api.

- Địa chỉ của API đặt lúc build, trong biến `VITE_API_URL`.
- File `src/contract.ts` chép từ API bằng `npm run contract`, ghi rõ commit nguồn ở đầu file. Không sửa tay.
- Mọi chuỗi hiển thị nằm trong `src/vi.ts`.

### Decisions

- **React, Vite, TypeScript, Tailwind, shadcn/ui.** Why: cùng stack với strangr, có sẵn hộp thoại và menu dùng được bằng bàn phím. Rejected: Next.js, vì màn hình này không cần SEO mà thêm một server phải chạy.
- **Một app cho cả khách, nhân viên và admin.** Why: dùng chung kiểu dữ liệu và component. Phần của nhân viên và admin tải riêng, để khách không phải tải. Rejected: ba app, vì ba lần cấu hình và deploy.
- **Render Static Site, gói miễn phí.** Why: cùng chỗ với API, không ngủ. Rejected: để API phục vụ luôn file web, vì hai repo sẽ phải deploy cùng nhau.
