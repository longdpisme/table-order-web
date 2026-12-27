# Foundation

## Goals

Giao diện web để gọi món tại bàn, cho khách, nhân viên và admin. Phạm vi chung, luật nghiệp vụ: [foundation.md#goals](https://github.com/longdpisme/table-order-api/blob/main/.specs/foundation.md#goals). Repo đó dẫn: hai bên mâu thuẫn thì spec của nó đúng.

### In scope

- `ordering`: màn hình gọi món cho khách, màn hình order cho nhân viên, màn hình menu và bàn cho admin. Làm trước.
- `payment`: màn hình tính tiền và VietQR. Làm sau.

### Out of scope

- App iOS và Android.
- Ngôn ngữ khác ngoài tiếng Việt.
- Dùng khi mất mạng.

### Constraints

- Màn hình khách: điện thoại trước, rộng từ 360px, chạy ngay trong trình duyệt.
- Màn hình nhân viên, admin: dùng được trên điện thoại và máy tính.
- Không lặp lại luật nghiệp vụ. Spec ở đây chỉ nói người dùng thấy và làm được gì.

### Acceptance criteria

- [x] Clone mới chạy được bằng các lệnh ghi trong [AGENTS.md#commands](../AGENTS.md#commands).
- [x] GitHub chạy lint, type check, test và build trên mọi PR.

### Open questions

- Chưa có thiết kế giao diện. Tạm làm theo kiểu Haidilao: danh mục bên trái, món bên phải, giỏ ở cuối màn hình.

## Solution

### Approach

Trang tĩnh, gọi thẳng API. Không có server riêng, không giữ dữ liệu của quán. Sơ đồ chung: [foundation.md#solution](https://github.com/longdpisme/table-order-api/blob/main/.specs/foundation.md#solution).

- Địa chỉ API đặt lúc build, biến `VITE_API_URL`.
- [contract.ts](../src/contract.ts) chép từ API bằng `npm run contract`, ghi rõ commit nguồn ở đầu file. Không sửa tay.
- Mọi chuỗi hiển thị nằm trong [vi.ts](../src/vi.ts).

### Decisions

- **React, Vite, TypeScript, Tailwind, shadcn/ui.** Why: cùng stack với strangr, có sẵn hộp thoại và menu dùng được bằng bàn phím. Rejected: Next.js, vì không cần SEO mà thêm một server phải chạy.
- **Một app cho cả khách, nhân viên và admin.** Why: chung kiểu dữ liệu và component. Phần nhân viên, admin tải riêng, khách khỏi tải. Rejected: ba app, vì ba lần cấu hình và deploy.
- **Render Static Site, gói miễn phí.** Why: cùng chỗ với API, không ngủ. Rejected: API phục vụ luôn file web, vì hai repo phải deploy cùng nhau.
