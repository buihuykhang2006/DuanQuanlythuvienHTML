# Luồng nối dữ liệu

Ghi chú trên mỗi sơ đồ dẫn đến tệp và dòng mã tương ứng.

## Đăng nhập

*Tệp* [index.html:34](../index.html#L34) · [ung-dung.js:71](../js/ung-dung.js#L71) · [DichVuDangNhap.js:19](../js/services/DichVuDangNhap.js#L19)

`formLogin → Auth.dangNhap() → phiên → App.route() → Staff.show()`

## Menu và thanh điều hướng

*Tệp* [ung-dung.js:41](../js/ung-dung.js#L41) · [DieuKhienThuVien.js:20](../js/controllers/DieuKhienThuVien.js#L20) · [index.html:46](../index.html#L46)

`location.hash → App.route() → staffNav và currentPageLabel → Staff.show()`

## Tổng quan

*Tệp* [CoSoDuLieu.js:188](../js/core/CoSoDuLieu.js#L188) · [DichVuThongKe.js:34](../js/services/DichVuThongKe.js#L34) · [HienThiTongQuan.js:21](../js/views/HienThiTongQuan.js#L21) · [index.html:55](../index.html#L55)

`DB.data → statisticsService.summary() → renderDashboard() → dashboardContent`

## Số bản sách

*Tệp* [DichVuThongKe.js:37](../js/services/DichVuThongKe.js#L37) · [HienThiTongQuan.js:27](../js/views/HienThiTongQuan.js#L27)

`DB.data.sach → cộng sl trong summary() → s.available → thẻ Bản còn kho`

## Biểu đồ và phiếu gần đây

*Tệp* [HienThiTongQuan.js:37](../js/views/HienThiTongQuan.js#L37) · [HienThiTongQuan.js:46](../js/views/HienThiTongQuan.js#L46) · [index.html:55](../index.html#L55)

`DB.data.phieuMuon → đếm theo tháng / sắp theo ngày → renderDashboard() → dashboardContent`

## Danh sách sách

*Tệp* [DieuKhienSach.js:149](../js/controllers/DieuKhienSach.js#L149) · [HienThiSapXep.js:74](../js/views/HienThiSapXep.js#L74) · [HienThiQuanLy.js:3](../js/views/HienThiQuanLy.js#L3) · [GiaoDienChung.js:47](../js/views/GiaoDienChung.js#L47) · [index.html:129](../index.html#L129)

`DB.data.sach → Sach.render() → SortUI.sort() → AdminView.books() → UI.fillTable() → sBody`

## Thêm và sửa sách

*Tệp* [DieuKhienSach.js:106](../js/controllers/DieuKhienSach.js#L106) · [DieuKhienSach.js:123](../js/controllers/DieuKhienSach.js#L123) · [DichVuSach.js:5](../js/services/DichVuSach.js#L5) · [CoSoDuLieu.js:147](../js/core/CoSoDuLieu.js#L147)

`Biểu mẫu → Sach.them() / Sach.sua() → bookService.add() / update() → DB.save() → Sach.render()`

## Đọc giả

*Tệp* [DieuKhienDocGia.js:118](../js/controllers/DieuKhienDocGia.js#L118) · [DieuKhienDocGia.js:86](../js/controllers/DieuKhienDocGia.js#L86) · [DichVuDocGia.js:5](../js/services/DichVuDocGia.js#L5) · [HienThiQuanLy.js:10](../js/views/HienThiQuanLy.js#L10)

`Biểu mẫu → DocGia → readerService → DB.save() → AdminView.readers() → dgBody`

## Thể loại

*Tệp* [DieuKhienTheLoai.js:90](../js/controllers/DieuKhienTheLoai.js#L90) · [DieuKhienTheLoai.js:64](../js/controllers/DieuKhienTheLoai.js#L64) · [DichVuTheLoai.js:5](../js/services/DichVuTheLoai.js#L5) · [HienThiQuanLy.js:16](../js/views/HienThiQuanLy.js#L16)

`Biểu mẫu → TheLoai → categoryService → DB.save() → AdminView.categories() → tlBody`

## Mượn sách

*Tệp* [DieuKhienMuonTra.js:141](../js/controllers/DieuKhienMuonTra.js#L141) · [DichVuMuonTra.js:7](../js/services/DichVuMuonTra.js#L7) · [CoSoDuLieu.js:147](../js/core/CoSoDuLieu.js#L147) · [HienThiQuanLy.js:23](../js/views/HienThiQuanLy.js#L23)

`MuonTra → borrowService.add() → cập nhật tồn và phiếu → DB.save() → bảng phiếu`

## Trả sách

*Tệp* [DieuKhienMuonTra.js:155](../js/controllers/DieuKhienMuonTra.js#L155) · [DichVuMuonTra.js:15](../js/services/DichVuMuonTra.js#L15) · [CoSoDuLieu.js:147](../js/core/CoSoDuLieu.js#L147) · [DieuKhienMuonTra.js:192](../js/controllers/DieuKhienMuonTra.js#L192)

`MuonTra → borrowService.update() → cập nhật tồn và phiếu → DB.save() → bảng phiếu`

## Thống kê

*Tệp* [DichVuThongKe.js:34](../js/services/DichVuThongKe.js#L34) · [DichVuThongKe.js:6](../js/services/DichVuThongKe.js#L6) · [DieuKhienThongKe.js:28](../js/controllers/DieuKhienThongKe.js#L28) · [DieuKhienThongKe.js:24](../js/controllers/DieuKhienThongKe.js#L24) · [index.html:247](../index.html#L247)

`DB.data → statisticsService.summary() / rows() → ThongKe.render() / renderBang() → thẻ và tkBody`

## Phân trang

*Tệp* [GiaoDienChung.js:47](../js/views/GiaoDienChung.js#L47) · [GiaoDienChung.js:68](../js/views/GiaoDienChung.js#L68)

`Danh sách đã lọc và sắp xếp → UI.fillTable() → draw(page) → tbody`

## Sáng và tối

*Tệp* [GiaoDienSangToi.js:25](../js/utils/GiaoDienSangToi.js#L25) · [GiaoDienSangToi.js:13](../js/utils/GiaoDienSangToi.js#L13) · [quan-ly.css:134](../css/quan-ly.css#L134)

`themeToggle → Theme → data-theme trên html → CSS đổi màu`

## Lưu và đồng bộ

*Tệp* [CoSoDuLieu.js:135](../js/core/CoSoDuLieu.js#L135) · [CoSoDuLieu.js:121](../js/core/CoSoDuLieu.js#L121) · [CoSoDuLieu.js:197](../js/core/CoSoDuLieu.js#L197) · [ung-dung.js:70](../js/ung-dung.js#L70) · [DieuKhienThuVien.js:32](../js/controllers/DieuKhienThuVien.js#L32)

`DB.save() → persist() → bộ nhớ trình duyệt; tab khác đổi dữ liệu → dongBo() → DB.onSync → Staff.refresh()`


## Các luồng bổ sung

### Số liệu sách và phiếu

*Tệp* [DichVuThongKe.js:34](../js/services/DichVuThongKe.js#L34) · [HienThiTongQuan.js:26](../js/views/HienThiTongQuan.js#L26)

`DB.data → summary() → đầu sách / bản còn kho / phiếu chưa trả / quá hạn → thẻ thống kê`

### Xuất báo cáo CSV

*Tệp* [DieuKhienThongKe.js:44](../js/controllers/DieuKhienThongKe.js#L44) · [DichVuThongKe.js:34](../js/services/DichVuThongKe.js#L34)

`Bộ lọc → rows() → csv() → tải tệp CSV`

### Trạng thái chọn dòng

*Tệp* [DieuKhienSach.js:25](../js/controllers/DieuKhienSach.js#L25) · [GiaoDienChung.js:50](../js/views/GiaoDienChung.js#L50)

`Chọn dòng bằng chuột hoặc bàn phím → chon() → cập nhật nút Sửa / Xóa`




## Biểu mẫu quản lý

*Tệp* [index.html](../index.html) · [Sách](../js/controllers/DieuKhienSach.js) · [Đọc giả](../js/controllers/DieuKhienDocGia.js) · [Thể loại](../js/controllers/DieuKhienTheLoai.js) · [Mượn trả](../js/controllers/DieuKhienMuonTra.js)

Biểu mẫu luôn hiển thị. Nhập dữ liệu → Thêm → dịch vụ lưu → render() cập nhật bảng.

Chọn dòng → chon() → điền biểu mẫu → Sửa hoặc Xóa.
