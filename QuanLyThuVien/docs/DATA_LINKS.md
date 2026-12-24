# Liên kết dữ liệu

## Nguồn và nơi lưu

- [js/core/Database.js:277](../js/core/Database.js#L277) tạo dữ liệu mẫu. load đọc localStorage qua Storage, phân tích JSON và gọi migrate khi có dữ liệu phù hợp.
- DB.data là dữ liệu trong bộ nhớ. DB.save gọi persist, ghi qua Storage vào khóa qltv_data_v1.
- Phiên đăng nhập dùng SessionStorage và sessionStorage. Lựa chọn sáng tối dùng khóa qltv_theme trong localStorage.
- Khi tab khác đổi dữ liệu, dongBo nạp lại và gọi DB.onSync. App gắn callback làm mới trang.

## Luồng chính

| Chức năng | Đường đi dữ liệu |
|---|---|
| Đăng nhập | formLogin → App.init → Auth.dangNhap → phiên → App.route → Staff.show |
| Danh sách sách | DB.data.sach → Sach.render → lọc và SortUI.sort → AdminView.books → UI.fillTable → sBody |
| Thêm sửa sách | Ô nhập → Sach.layForm → BookService.add hoặc update → DB.save → Sach.render |
| Đọc giả | DOM → DocGia → ReaderService → DB.save → AdminView.readers |
| Thể loại | DOM → TheLoai → CategoryService → DB.save → AdminView.categories |
| Mượn sách | MuonTra.kiemTra → layForm → BorrowService.add → kiểm tra mã, trừ tồn → DB.save → bảng phiếu |
| Trả sách | MuonTra.thucHienSua → BorrowService.update → so sánh trạng thái, hoàn tồn → DB.save → bảng phiếu |
| Thống kê | DB.data → StatisticsService.summary và rows → ThongKe.render → các thẻ và tkBody |

## Điểm nối để mở mã

- [js/app.js:24](../js/app.js#L24) chọn trang.
- [js/controllers/StaffController.js:18](../js/controllers/StaffController.js#L18) gọi controller tương ứng.
- [js/controllers/BookController.js:128](../js/controllers/BookController.js#L128) đọc và lọc sách.
- [js/controllers/BorrowController.js:117](../js/controllers/BorrowController.js#L117) tạo dữ liệu phiếu.
- [js/services/BorrowService.js:15](../js/services/BorrowService.js#L15) xử lý trả hoặc sửa phiếu.
- [js/core/Database.js:384](../js/core/Database.js#L384) lưu dữ liệu.
- [js/views/AdminView.js:3](../js/views/AdminView.js#L3) dựng dòng bảng.

Ứng dụng hiện không có phần đọc sách online, theo dõi sách hoặc trang quản lý nhân viên riêng. Hồ sơ nhân viên dùng trong đăng nhập và phiếu mượn.
