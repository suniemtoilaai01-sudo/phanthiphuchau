# Vietnam Through Your Eyes

- [Trang khảo sát](https://suniemtoilaai01-sudo.github.io/phanthiphuchau/)
- [Trang quản trị](https://suniemtoilaai01-sudo.github.io/phanthiphuchau/admin.html)

Trang khảo sát có 11 câu hỏi và 7 ngôn ngữ. Hai trang được phục vụ từ nhánh `main` qua GitHub Pages.

## Xuất và mở tệp có mật khẩu

Từ tab Responses riêng tư, tải CSV rồi mở CSV trên trang quản trị. Nhập mật khẩu và bấm **Tải tệp kết quả có mật khẩu**. Để đọc lại `.vnresults`, nhập mật khẩu trước khi chọn tệp trên cùng trang. Dữ liệu, mật khẩu và tệp được xử lý trên thiết bị. Tệp dùng AES-256-GCM và PBKDF2-SHA-256 với salt riêng cho mỗi lần xuất.

## Kiểm tra trước khi công bố

- [ ] Nhờ người thông thạo từng ngôn ngữ đối chiếu câu hỏi và phương án trong `locales/` với bản gốc.
- [ ] Bấm giờ từ lúc bắt đầu đến lúc hoàn thành trên điện thoại và máy tính để xác nhận 3–5 phút.
- [ ] Xác nhận bản thử nghiệm riêng có thể ghi vào tab Responses và hiển thị lời cảm ơn sau xác nhận lưu.

## Xem phản hồi

Trong Google Sheets, mở tab **Responses**, chọn **Tệp → Tải xuống → CSV**, rồi mở tệp trên trang quản trị. Trang hỗ trợ đếm, tìm kiếm và lọc phản hồi theo ngôn ngữ. Tệp được đọc trong trình duyệt.

## Kiểm tra lỗi lưu

Luồng gửi đi qua Cloudflare Worker đến [Google Apps Script](google-apps-script/Code.gs), rồi ghi vào Google Sheets. Khi gặp `STORAGE_REJECTED`, đối chiếu giờ gửi với mục **Lần thực thi** của Apps Script và nhật ký của Worker. Nếu có lần chạy `doPost`, kiểm tra lỗi của lần chạy đó và quyền ghi của tài khoản triển khai vào Google Sheets. Nếu không có, đối chiếu URL bản triển khai đang dùng trong Worker. Giữ bí mật kết nối trong cấu hình dịch vụ.
