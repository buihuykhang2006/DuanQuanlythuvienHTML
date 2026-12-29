# Quản lý thư viện

Ứng dụng HTML, CSS và JavaScript thuần dành cho nhân viên thư viện.

## Chạy dự án

Tại thư mục dự án chạy

    python -m http.server 8000

Mở http://localhost:8000/index.html. Tài khoản mẫu admin / 123 hoặc thuthu / 123.

## Cấu trúc

- index.html chứa giao diện và biểu mẫu.
- css/style.css và theme.css chứa kiểu hiển thị và màu sắc.
- js/app.js khởi động và điều hướng.
- js/quan-ly/ chứa sách, đọc giả, thể loại, mượn trả, thống kê và tổng quan.
- js/du-lieu/ chứa db.js để đọc và lưu dữ liệu.
- js/dang-nhap/ chứa đăng nhập và hàm băm dùng chung.
- js/giao-dien/ chứa hiển thị bảng, sắp xếp, phân trang và sáng tối.

Xem [luồng dữ liệu](docs/LUONG_DU_LIEU.md) để tìm từng phần code.

## Kiểm thử

Chạy từng tệp trong tests bằng Node.js, ví dụ node tests/nghiep-vu.mjs.

Dữ liệu quản lý lưu trong localStorage và phiên đăng nhập trong sessionStorage.
