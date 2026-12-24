# Quản lý thư viện

Ứng dụng HTML, CSS và JavaScript thuần dành cho nhân viên thư viện.

## Chạy dự án

Tại thư mục QuanLyThuVien chạy

    python -m http.server 8000

Mở http://localhost:8000/index.html. Tài khoản mẫu admin / 123 hoặc thuthu / 123.

Sau khi đăng nhập, ứng dụng mở Menu quản lý. Menu gồm sách, đọc giả, thể loại, mượn trả và thống kê.

## Cấu trúc

- js/models biểu diễn dữ liệu và hành vi của các đối tượng.
- js/services xử lý nghiệp vụ.
- js/controllers điều phối thao tác và hiển thị.
- js/views tạo bảng và điều khiển dùng chung.
- js/core nạp và lưu dữ liệu trong trình duyệt.
- js/app.js điều hướng và xử lý đăng nhập, đăng xuất.

Dữ liệu quản lý lưu trong localStorage, phiên nhân viên trong sessionStorage. Dữ liệu cũ trong trình duyệt được giữ nguyên khi mở ứng dụng. Thông tin giao diện sáng tối được lưu riêng trong trình duyệt.

## Kiểm thử

    node tests/business.mjs
    node tests/routes.mjs

Kiểm thử tuyến dùng DOM mô phỏng.

## Tra cứu dữ liệu

Xem [liên kết dữ liệu](docs/DATA_LINKS.md). Chú thích giải thích nằm cạnh mã nguồn.
