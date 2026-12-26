# Tasks

Làm sau các việc trong [foundation/tasks.md](../foundation/tasks.md), và sau khi API có `src/contract.ts`. Mỗi việc gồm cả test cho các tiêu chí nó đáp ứng trong [requirements.md](requirements.md).

## Base

- [ ] Gọi HTTP kèm token, đổi mỗi mã lỗi của API thành một câu tiếng Việt.
- [ ] Nối WebSocket: gửi token, ping mỗi 30 giây, nối lại sau 1, 2, 4 rồi mỗi 8 giây. Trạng thái kết nối là union theo [design.md](design.md).
- [ ] Thông báo "Đang kết nối lại" và "Hệ thống đang khởi động".
- [ ] API giả theo `src/contract.ts` để test màn hình.

## Guest

- [ ] Mở `/t#<token>`: tên bàn, không đăng nhập. Mã sai thì nhắc gọi nhân viên.
- [ ] Menu: danh mục bên trái, món bên phải, dùng được từ 360px. Món hết có nhãn "Hết" và không thêm được.
- [ ] Giỏ chung: thanh giỏ, sửa số lượng và ghi chú, tự cập nhật khi người cùng bàn thêm món.
- [ ] Gửi giỏ: đang chờ nhận, bị từ chối, giỏ vừa đổi, món hết, mất mạng rồi gửi lại.
- [ ] Tab "Đã gọi": trạng thái từng lượt, từng món và tổng tiền tạm tính.

## Staff

- [ ] Màn hình nhập PIN, giữ token 12 giờ trên máy, báo số giây còn lại khi bị khóa.
- [ ] Lưới bàn ở `/staff`, bàn có lượt chờ nhận đứng đầu.
- [ ] Tiếng báo và đổi màu khi có lượt mới, nút "Bật âm thanh".
- [ ] Chi tiết bàn: nhận, từ chối, đổi trạng thái, hủy món, ghi chú, tổng tiền.
- [ ] Đóng bàn, xác nhận thêm một lần khi còn món chưa ra.
- [ ] Đánh dấu món hết hoặc còn ở `/staff/menu`.

## Admin

- [ ] Thêm, sửa, xóa danh mục và món. Thu nhỏ ảnh trên trình duyệt rồi tải lên.
- [ ] Thêm, đổi tên, xóa bàn, tạo lại mã, có hỏi lại trước khi xóa hoặc tạo lại.
- [ ] In mã QR: 6 mã mỗi tờ A4, có tên bàn. Test đọc lại mã và mở đúng bàn.
- [ ] PIN nhân viên không thấy và không mở được phần của admin.

## Finish

- [ ] Test Playwright với API thật: admin tạo món và bàn, hai khách gọi, nhân viên nhận rồi đóng bàn. CI chạy test này.
- [ ] Kiểm tra bàn phím, trình đọc màn hình và độ tương phản ở các màn hình chính.
- [ ] Chụp màn hình chính vào mô tả PR, tick các tiêu chí đã có test pass.
