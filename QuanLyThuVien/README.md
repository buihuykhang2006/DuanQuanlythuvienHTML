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
- js/utils chứa tiện ích dùng chung.
- js/core nạp và lưu dữ liệu trong trình duyệt.
- js/ung-dung.js điều hướng và xử lý đăng nhập, đăng xuất.

Dữ liệu quản lý lưu trong localStorage, phiên nhân viên trong sessionStorage. Dữ liệu cũ được nạp từ trình duyệt. Bản chuyển đổi có thể thu gọn sách mẫu cũ và lưu bản dự phòng trước khi thay đổi. Thông tin giao diện sáng tối được lưu riêng trong trình duyệt.

## Kiểm thử

    node tests/nghiep-vu.mjs
    node tests/dieu-huong.mjs
    node tests/hoan-thien.mjs
    node tests/phan-trang.mjs

Kiểm thử tuyến dùng DOM mô phỏng.

## Tra cứu dữ liệu

Xem [liên kết dữ liệu](docs/LUONG_DU_LIEU.md). Chú thích giải thích nằm cạnh mã nguồn.

## Báo cáo

Trong Thống kê, chọn Xuất CSV để tải các dòng đang lọc.

Số bản đang mượn giả định mỗi phiếu giữ một bản. Tổng bản bằng bản còn kho cộng bản đang mượn. Với sách chưa ghi ngày thêm, bộ lọc ngày sẽ bỏ dòng đó.
