# Vietnam Through Your Eyes

- [Trang khảo sát](https://suniemtoilaai01-sudo.github.io/phanthiphuchau/)
- [Trang quản trị](https://suniemtoilaai01-sudo.github.io/phanthiphuchau/admin.html)

Trang khảo sát có 11 câu hỏi và 9 ngôn ngữ. Hai trang được phục vụ từ nhánh `main` qua GitHub Pages.

## Xem phản hồi

Trong Google Sheets, mở tab **Responses**, chọn **Tệp → Tải xuống → CSV**, rồi mở tệp trên trang quản trị. Trang hỗ trợ đếm, tìm kiếm và lọc phản hồi theo ngôn ngữ. Tệp được đọc trong trình duyệt.

## Kiểm tra lỗi lưu

Luồng gửi đi qua Cloudflare Worker đến [Google Apps Script](google-apps-script/Code.gs), rồi ghi vào Google Sheets. Khi gặp `STORAGE_REJECTED`, đối chiếu giờ gửi với mục **Lần thực thi** của Apps Script và nhật ký của Worker. Nếu có lần chạy `doPost`, kiểm tra lỗi của lần chạy đó và quyền ghi của tài khoản triển khai vào Google Sheets. Nếu không có, đối chiếu URL bản triển khai đang dùng trong Worker. Giữ bí mật kết nối trong cấu hình dịch vụ.
