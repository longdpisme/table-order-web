# Table ordering

## Requirements

Luật nghiệp vụ nằm ở [ordering.md#requirements](https://github.com/longdpisme/table-order-api/blob/main/.specs/ordering.md#requirements) của table-order-api.

### In scope

- Khách: xem menu theo danh mục, thêm món vào giỏ chung, gửi lượt gọi, xem các món đã gọi và trạng thái.
- Nhân viên: xem danh sách bàn, order từng bàn, nhận hoặc từ chối lượt đầu, đổi trạng thái món, hủy món, đóng bàn.
- Admin: mọi việc của nhân viên, quản lý menu và bàn, in mã QR của bàn.

### Out of scope

- Thanh toán và VietQR, thuộc tính năng `payment`.
- Tìm kiếm món.
- Thông báo đẩy khi trang đã đóng.

### Acceptance criteria

#### Guest

- [x] Khi quét mã QR, thì thấy tên bàn và menu, không có bước đăng nhập nào.
- [x] Khi mã QR không hợp lệ, thì thấy lời nhắc gọi nhân viên.
- [x] Khi món đã hết, thì món vẫn hiện, có nhãn "Hết", và không thêm vào giỏ được.
- [x] Khi người cùng bàn thêm món, thì giỏ trên máy mình tự cập nhật, không phải tải lại trang.
- [x] Khi gửi lượt đầu, thì thấy "Đang chờ nhân viên nhận". Khi bị từ chối, thì thấy lượt đó đã bị từ chối.
- [x] Khi đã gọi món, thì thấy trạng thái từng món và tổng tiền tạm tính.
- [x] Khi mất mạng lúc gửi, thì thấy báo lỗi, giỏ còn nguyên và gửi lại được.

#### Staff

- [x] Khi nhập đúng PIN, thì vào được danh sách bàn, và lần sau trên máy đó không phải nhập lại trong 12 giờ.
- [x] Khi có lượt gọi mới, thì bàn đó nổi bật trong danh sách và có tiếng báo.
- [x] Khi mở một bàn, thì thấy mọi lượt gọi, ghi chú, trạng thái món và tổng tiền tạm tính.
- [x] Khi đóng bàn còn món chưa ra, thì phải xác nhận thêm một lần.

#### Admin

- [x] Khi thêm món có tên, giá, danh mục và ảnh, thì khách thấy món đó trong menu.
- [x] Khi in mã QR, thì mỗi mã có tên bàn và quét mở đúng bàn đó.
- [x] Khi dùng PIN nhân viên, thì không thấy phần quản lý menu và bàn.

## Design

### Approach

API, trạng thái và mã lỗi nằm ở [ordering.md#design](https://github.com/longdpisme/table-order-api/blob/main/.specs/ordering.md#design) của table-order-api.

#### Screens

| Đường dẫn | Ai | Nội dung |
| --- | --- | --- |
| `/t#<token>` | Khách | Tab "Menu" và tab "Đã gọi" |
| `/staff` | Nhân viên, admin | Lưới các bàn: trống, đang chọn, chờ nhận, đang phục vụ. Bàn có lượt chờ nhận đứng đầu |
| `/staff/tables/:id` | Nhân viên, admin | Các lượt gọi, nút đổi trạng thái, tổng tiền, nút đóng bàn |
| `/staff/menu` | Nhân viên, admin | Danh sách món với nút hết hoặc còn. Admin có thêm nút thêm, sửa, xóa món và danh mục |
| `/admin/tables` | Admin | Thêm, đổi tên, xóa bàn, tạo lại mã, in mã QR |

- **Menu của khách:** tên bàn ở trên, danh mục bên trái, món bên phải, thanh giỏ ở cuối màn hình với số món và tổng tiền. Bấm vào thanh thì mở giỏ để sửa số lượng, ghi chú và gửi.
- **Đã gọi:** từng lượt với trạng thái của lượt và của từng món, cuối cùng là tổng tiền tạm tính.
- Token bàn nằm sau dấu `#`, nên trình duyệt không gửi nó cho nơi chứa file web.
- Vào trang nhân viên hoặc admin mà chưa có token thì thấy màn hình nhập PIN. Token lưu trong `localStorage`, hết hạn sau 12 giờ thì phải nhập lại.
- PIN nhân viên mở `/admin/tables` thì bị đưa về `/staff`.

#### Data flow

```mermaid
flowchart LR
  ws[WebSocket] -->|toàn bộ trạng thái| state[Trạng thái trên máy]
  state --> screen[Màn hình]
  screen -->|lệnh| http[HTTP]
  http --> api[API]
  api --> ws
```

- Màn hình chỉ vẽ theo trạng thái server gửi xuống. Lệnh không tự sửa trạng thái trên máy, nút bấm hiện "đang gửi" cho tới khi có kết quả.
- Trạng thái kết nối là union: `connecting`, `live`, `reconnecting`, `invalidTable`, `needsPin`.

```mermaid
stateDiagram-v2
  [*] --> connecting
  connecting --> live: nhận trạng thái đầu tiên
  live --> reconnecting: mất kết nối
  reconnecting --> live: nối lại được
  connecting --> reconnecting: không nối được
  connecting --> invalidTable: token bàn sai
  live --> invalidTable: mã QR bị thay
  reconnecting --> invalidTable: mã QR bị thay
  connecting --> needsPin: token PIN sai hoặc hết hạn
  live --> needsPin: token PIN hết hạn
  reconnecting --> needsPin: token PIN hết hạn
```

- Nối lại sau 1, 2, 4 rồi mỗi 8 giây. Trong lúc đó màn hình giữ dữ liệu cũ và hiện "Đang kết nối lại".
- Lần đầu nối quá 5 giây thì hiện "Hệ thống đang khởi động, chờ khoảng 1 phút", vì server miễn phí có thể đang ngủ.
- Mỗi 30 giây gửi một `ping`. Quá 10 giây không có trả lời thì coi là mất kết nối, vì mạng chết có thể giữ kết nối mở nhiều phút. Có mạng lại hoặc mở lại trang thì nối ngay, không chờ hết giờ.

#### Errors when sending

- Mất mạng: báo lỗi, giữ giỏ, có nút gửi lại. Nếu lần trước thật ra đã tới server, giỏ sẽ tự trống khi nối lại, nên không gửi trùng.
- `cart_changed`: báo "Giỏ vừa thay đổi, kiểm tra lại rồi gửi".
- `sold_out`: báo tên món đã hết, món đó có nút bỏ khỏi giỏ.

#### New round alert

- Có thêm lượt `waiting`, hoặc có lượt mới vào thẳng, thì phát tiếng báo và ô của bàn đổi màu cho tới khi nhân viên mở bàn đó.
- Trình duyệt chỉ cho phát tiếng sau khi người dùng chạm vào trang. Chưa chạm thì hiện nút "Bật âm thanh".
- Máy nhớ lượt mới nhất đã xem của từng bàn trong `localStorage`. Mỗi máy nhớ riêng, nên nhân viên này mở bàn không tắt báo trên máy của người khác.

#### Printing and photos

- Mã QR vẽ trên trình duyệt dạng SVG. Trang in xếp 6 mã mỗi tờ A4, mỗi mã có tên bàn ở dưới.
- Ảnh món được thu nhỏ trên trình duyệt còn tối đa 800px mỗi chiều, lưu JPEG tối đa 500 KB, rồi mới tải lên.

#### Tests

- Từng màn hình chạy với API giả theo `src/contract.ts`, phủ mọi tiêu chí trong [ordering.md#requirements](ordering.md#requirements).
- Một test Playwright chạy với API thật: admin tạo món và bàn, hai khách gọi, nhân viên nhận rồi đóng bàn. CI lấy code API từ repo public, ở branch cùng tên nếu có, không thì ở `main`.

### Decisions

- **Không sửa trạng thái trên máy trước khi server trả lời.** Why: cả bàn dùng chung giỏ, nên thứ đang thấy phải đúng với server. Đổi lại, mỗi lần bấm phải chờ mạng. Rejected: hiện kết quả ngay rồi hoàn lại khi lỗi, vì dễ lệch khi hai người cùng sửa một món.
- **Tiếng báo chỉ kêu khi trang đang mở.** Why: không cần cài app hay xin quyền. Rejected: thông báo đẩy, vì đã nằm ngoài phạm vi.
