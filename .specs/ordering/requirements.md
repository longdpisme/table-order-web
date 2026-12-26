# Requirements

Luật nghiệp vụ nằm ở [ordering/requirements.md](https://github.com/longdpisme/table-order-api/blob/feat/ordering/.specs/ordering/requirements.md) của table-order-api.

## In scope

- Khách: xem menu theo danh mục, thêm món vào giỏ chung, gửi lượt gọi, xem các món đã gọi và trạng thái.
- Nhân viên: xem danh sách bàn, order từng bàn, nhận hoặc từ chối lượt đầu, đổi trạng thái món, hủy món, đóng bàn.
- Admin: mọi việc của nhân viên, quản lý menu và bàn, in mã QR của bàn.

## Out of scope

- Thanh toán và VietQR, thuộc tính năng `payment`.
- Tìm kiếm món.
- Thông báo đẩy khi trang đã đóng.

## Acceptance criteria

### Guest

- [ ] Khi quét mã QR, thì thấy tên bàn và menu, không có bước đăng nhập nào.
- [ ] Khi mã QR không hợp lệ, thì thấy lời nhắc gọi nhân viên.
- [ ] Khi món đã hết, thì món vẫn hiện, có nhãn "Hết", và không thêm vào giỏ được.
- [ ] Khi người cùng bàn thêm món, thì giỏ trên máy mình tự cập nhật, không phải tải lại trang.
- [ ] Khi gửi lượt đầu, thì thấy "Đang chờ nhân viên nhận". Khi bị từ chối, thì thấy lượt đó đã bị từ chối.
- [ ] Khi đã gọi món, thì thấy trạng thái từng món và tổng tiền tạm tính.
- [ ] Khi mất mạng lúc gửi, thì thấy báo lỗi, giỏ còn nguyên và gửi lại được.

### Staff

- [ ] Khi nhập đúng PIN, thì vào được danh sách bàn, và lần sau trên máy đó không phải nhập lại trong 12 giờ.
- [ ] Khi có lượt gọi mới, thì bàn đó nổi bật trong danh sách và có tiếng báo.
- [ ] Khi mở một bàn, thì thấy mọi lượt gọi, ghi chú, trạng thái món và tổng tiền tạm tính.
- [ ] Khi đóng bàn còn món chưa ra, thì phải xác nhận thêm một lần.

### Admin

- [ ] Khi thêm món có tên, giá, danh mục và ảnh, thì khách thấy món đó trong menu.
- [ ] Khi in mã QR, thì mỗi mã có tên bàn và quét mở đúng bàn đó.
- [ ] Khi dùng PIN nhân viên, thì không thấy phần quản lý menu và bàn.
