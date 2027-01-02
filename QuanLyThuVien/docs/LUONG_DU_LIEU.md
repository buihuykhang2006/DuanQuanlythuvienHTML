# Luồng nối dữ liệu

Mỗi mục ghi tệp xử lý và vị trí HTML. Bấm liên kết dòng để mở vị trí trong index.html, hoặc tìm nhanh bằng Ctrl + F theo tên id.

## Đăng nhập

*Vị trí HTML* [`formLogin` · dòng 34](../index.html#L34)

*Tệp* [index.html](../index.html) · [js/app.js](../js/app.js) · [js/dang-nhap/auth.js](../js/dang-nhap/auth.js) · [js/du-lieu/db.js](../js/du-lieu/db.js)

formLogin → app.js → auth.js → db.js → Menu

## Menu

*Vị trí HTML* [`staffNav` · dòng 46](../index.html#L46) · [`dashboardContent` · dòng 55](../index.html#L55)

*Tệp* [js/app.js](../js/app.js) · [js/quan-ly/dieu-huong.js](../js/quan-ly/dieu-huong.js) · [js/quan-ly/tong-quan.js](../js/quan-ly/tong-quan.js)

Thanh menu → app.js → dieu-huong.js → trang chức năng hoặc tổng quan

## Sách

*Vị trí HTML* [`page-sach` · dòng 96](../index.html#L96) · [`sMa` · dòng 101](../index.html#L101) · [`sThem` · dòng 110](../index.html#L110) · [`sBody` · dòng 127](../index.html#L127)

*Tệp* [index.html](../index.html) · [js/quan-ly/sach.js](../js/quan-ly/sach.js) · [js/du-lieu/db.js](../js/du-lieu/db.js) · [js/giao-dien/giao-dien.js](../js/giao-dien/giao-dien.js)

Ô nhập hoặc dòng sách → sach.js → db.js → lưu → giao-dien.js vẽ bảng

## Đọc giả

*Vị trí HTML* [`page-docgia` · dòng 58](../index.html#L58) · [`dgMa` · dòng 63](../index.html#L63) · [`dgThem` · dòng 69](../index.html#L69) · [`dgBody` · dòng 89](../index.html#L89)

*Tệp* [index.html](../index.html) · [js/quan-ly/doc-gia.js](../js/quan-ly/doc-gia.js) · [js/du-lieu/db.js](../js/du-lieu/db.js)

Biểu mẫu → doc-gia.js → db.js → hiển thị bảng

## Thể loại

*Vị trí HTML* [`page-theloai` · dòng 134](../index.html#L134) · [`tlMa` · dòng 139](../index.html#L139) · [`tlThem` · dòng 143](../index.html#L143) · [`tlBody` · dòng 157](../index.html#L157)

*Tệp* [js/quan-ly/the-loai.js](../js/quan-ly/the-loai.js) · [js/du-lieu/db.js](../js/du-lieu/db.js)

Biểu mẫu → the-loai.js → db.js → hiển thị bảng

## Mượn trả

*Vị trí HTML* [`page-muontra` · dòng 164](../index.html#L164) · [`mpMa` · dòng 169](../index.html#L169) · [`mpThem` · dòng 185](../index.html#L185) · [`mpBody` · dòng 207](../index.html#L207)

*Tệp* [js/quan-ly/muon-tra.js](../js/quan-ly/muon-tra.js) · [js/du-lieu/db.js](../js/du-lieu/db.js)

Phiếu mượn → muon-tra.js → db.js cập nhật phiếu và tồn

## Thống kê

*Vị trí HTML* [`page-thongke` · dòng 214](../index.html#L214) · [`tkLoai` · dòng 233](../index.html#L233) · [`tkLoc` · dòng 238](../index.html#L238) · [`tkBody` · dòng 243](../index.html#L243)

*Tệp* [js/quan-ly/thong-ke.js](../js/quan-ly/thong-ke.js) · [js/du-lieu/db.js](../js/du-lieu/db.js) · [js/quan-ly/tong-quan.js](../js/quan-ly/tong-quan.js)

db.js → thong-ke.js → bảng hoặc tổng quan

## Sắp xếp và phân trang

*Vị trí HTML* [`sSort` · dòng 120](../index.html#L120) · [`sTable` · dòng 125](../index.html#L125) · [`sBody` · dòng 127](../index.html#L127)

*Tệp* [js/giao-dien/sap-xep.js](../js/giao-dien/sap-xep.js) · [js/giao-dien/giao-dien.js](../js/giao-dien/giao-dien.js)

Tiêu đề cột → sap-xep.js → giao-dien.js vẽ bảng

## Sáng tối

*Vị trí HTML* [`themeToggle` · dòng 47](../index.html#L47)

*Tệp* [js/giao-dien/sang-toi.js](../js/giao-dien/sang-toi.js) · [css/style.css](../css/style.css) · [css/theme.css](../css/theme.css)

Nút sáng tối → sang-toi.js → CSS đổi màu

## Vị trí giao diện và chú thích

- [index.html](../index.html) chứa biểu mẫu, bảng và các vùng trang. Chú thích HTML chỉ vị trí từng khối.
- [style.css](../css/style.css) chứa kiểu hiển thị chung. [theme.css](../css/theme.css) chứa bố cục quản lý và màu sáng tối.
- [giao-dien.js](../js/giao-dien/giao-dien.js) vẽ bảng, thông báo và phân trang. [sap-xep.js](../js/giao-dien/sap-xep.js) xử lý thứ tự. [sang-toi.js](../js/giao-dien/sang-toi.js) đổi chế độ màu.
- Các tệp trong [quan-ly](../js/quan-ly/) đọc biểu mẫu, gọi dữ liệu và hiển thị kết quả. Chú thích cạnh dòng hoặc cuối khối giải thích thao tác tương ứng.

## Luồng hiển thị chung

index.html → app.js → dieu-huong.js → tệp chức năng trong quan-ly → db.js → giao-dien.js → bảng trên trang

## Cú pháp dễ đọc

- Hàm xử lý dùng `function`, điều kiện dùng `if` hoặc toán tử ba ngôi.
- Truy cập phần tử mảng bằng chỉ số như `item[0]`, `item[1]`.
- Kiểm tra dữ liệu có giá trị trước khi đọc thuộc tính.
- Các tệp vẫn dùng `import` và `export` để giữ cấu trúc thư mục. Chuỗi mẫu HTML vẫn được giữ ở các đoạn dựng bảng.
