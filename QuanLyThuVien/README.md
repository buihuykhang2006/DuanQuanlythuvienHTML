# Thư Viện Online – Quản lý thư viện + Đọc sách online (HTML / CSS / JavaScript)

Bản chuyển đổi từ ứng dụng WinForms C# + SQL Server sang web thuần, **không cần cài đặt hay backend**.
Một ứng dụng duy nhất, **một giao diện chung** và **một đăng nhập chung** cho thủ thư lẫn người đọc.

## Cách chạy trong VS Code
1. Mở thư mục `QuanLyThuVien` bằng VS Code (`File > Open Folder`).
2. Cài extension **Live Server** → chuột phải `index.html` → **Open with Live Server**
   (hoặc double-click `index.html`).
3. Dùng **một cách mở cố định** (đừng lúc `file://` lúc Live Server) vì dữ liệu lưu theo từng địa chỉ.

## Một đăng nhập, hai khu vực
Bấm **Đăng nhập** ở góc phải. Hệ thống tự nhận ra loại tài khoản:

| Tài khoản | Sau khi đăng nhập | Quyền |
|---|---|---|
| **Thủ thư / nhân viên** (`admin` / `123`, `thuthu` / `123`) | Khu **quản lý** (`#/quanly`) | Quản lý đọc giả, sách, thể loại, mượn trả, thống kê |
| **Người đọc** (`nguoidoc` / `123456`, hoặc tự đăng ký) | Khu **đọc sách** | Tìm sách, đọc online, thích, theo dõi, thư viện cá nhân |
| **Khách** (chưa đăng nhập) | Khu đọc sách | Xem và tìm sách; muốn đọc / thích / theo dõi phải đăng nhập |

Người đọc gõ địa chỉ khu quản lý sẽ bị chặn. Thủ thư chỉ **xem thử** được sách (không thích/theo dõi, không tính lượt đọc).
Đăng ký tự do chỉ tạo tài khoản người đọc.

## Sắp xếp (mọi danh sách đều có)
- **Chữ**: theo bảng chữ cái tiếng Việt (a, á, ă, â, b, c, d, đ, e…); `S002` đứng trước `S010`.
- **Số** (số lượng, năm, lượt đọc…): so sánh theo giá trị số – tăng dần (thấp → cao) hoặc giảm dần (cao → thấp).
- **Ngày**: cũ → mới hoặc mới → cũ.
- Ô còn trống (chưa có ngày trả, chưa nhập năm…) **luôn nằm cuối**, kể cả khi đổi chiều.
- Cách dùng: **bấm tiêu đề cột** (bấm lần nữa để đổi chiều) hoặc dùng ô **"Sắp xếp theo"** + nút ↑/↓ phía trên danh sách.

## Cấu trúc
```
QuanLyThuVien/
├── index.html          # Toàn bộ ứng dụng: menu chung, khu đọc sách, khu quản lý, hộp đăng nhập
├── quanly.html         # (cũ) chỉ chuyển hướng sang index.html – có thể xóa
├── css/
│   ├── style.css       # Giao diện chung (menu, thẻ, nút, bảng, hộp thoại...)
│   └── reader.css      # Phần riêng của khu đọc sách (thẻ sách, bìa, trình đọc)
└── js/
    ├── hash.js         # Băm SHA-256 (mật khẩu)
    ├── db.js           # Dữ liệu + dữ liệu mẫu (thay SQL Server & DAL), tự nâng cấp dữ liệu cũ, đồng bộ giữa các tab
    ├── ui.js           # Tiện ích: thông báo, hộp xác nhận, ngày tháng, tìm không dấu
    ├── sort.js         # Bộ sắp xếp dùng chung (chữ / số / ngày, tăng / giảm)
    ├── library.js      # Thích / theo dõi, lượt đọc, tiến độ, xếp hạng sách đọc nhiều
    ├── auth.js         # ĐĂNG NHẬP DUY NHẤT (thủ thư + người đọc), đăng ký người đọc
    ├── app.js          # Định tuyến, thanh menu theo vai trò, hộp đăng nhập
    ├── portal.js       # Khu đọc sách: trang chủ, tìm kiếm, chi tiết, trình đọc, thư viện cá nhân
    ├── staff.js        # Khu quản lý: chuyển trang, tổng quan, cài đặt
    ├── docgia.js       # Quản lý đọc giả        (frmQuanLyDocGia)
    ├── sach.js         # Quản lý sách           (frmQuanLySach)
    ├── theloai.js      # Quản lý thể loại       (frmQuanLyTheLoai)
    ├── muontra.js      # Quản lý mượn trả       (frmMuonTra)
    ├── thongke.js      # Thống kê (+ sách đọc online nhiều nhất)
    ├── reader-auth.js  # (cũ) không còn dùng – có thể xóa
    └── ebook.js        # (cũ) trang "Sách điện tử" đã gỡ – có thể xóa
```

## Đồng bộ sách giữa khu quản lý và khu đọc sách
- Cả hai khu dùng **chung một kho dữ liệu**: mọi sách có sẵn hoặc thủ thư vừa thêm đều tự hiện ở khu đọc sách
  (trang chủ có mục **"Mới thêm vào thư viện"**, còn lại nằm trong "Tất cả sách" và tìm kiếm).
- Sách chưa có nội dung điện tử hiện nhãn **"Mượn tại quầy"** kèm số bản giấy còn lại, mô tả (nếu có) và nút đọc bị khóa.
- **Đồng bộ giữa các tab**: thủ thư và người đọc có thể mở ở hai tab/cửa sổ cùng lúc. Thêm/sửa/xóa sách ở tab này sẽ
  cập nhật tab kia ngay mà không cần tải lại, và **không làm mất** thứ đang làm (chữ đang gõ tìm kiếm, chương đang đọc dở).
  Hoạt động của người đọc (lượt đọc, thích, theo dõi) cũng hiện ngay ở trang Thống kê của thủ thư.
  Tab cũ không còn ghi đè mất dữ liệu mới. (Chỉ đồng bộ trong cùng một trình duyệt trên cùng một máy.)

## Quy tắc nghiệp vụ thư viện (giữ nguyên từ bản C#)
- Phiếu "đang giữ sách" = trạng thái khác **Đã trả** (Đang mượn, Trễ hạn).
- Thêm phiếu đang giữ sách → trừ 1 tồn kho (hết sách thì không cho mượn); sửa/xóa phiếu tự cộng/trừ lại kho.
- Không xóa được đọc giả / sách đã có phiếu mượn, thể loại đang có sách.
- Mã sách (S001…) và mã đọc giả (DG01…) **tự sinh theo thứ tự**, không cho gõ tùy ý.
- Xóa sách sẽ dọn luôn thích / theo dõi / lượt đọc online của sách đó.

## Đọc sách online
- Trình đọc chia chương, nhớ chương đang đọc, đổi cỡ chữ, 3 màu nền (sáng / sepia / tối).
- Thư viện cá nhân: *Đang đọc* (có tiến độ), *Đã thích*, *Đang theo dõi*.
- Mỗi lần mở đọc = 1 lượt; cùng người + cùng sách trong 30 phút chỉ tính 1 lượt.
- **Hiện chỉ 4 sách mẫu ban đầu (S001–S004) có nội dung đọc online.** Trang quản lý không còn chỗ nhập nội dung chương;
  sách thêm mới sẽ hiện ở khu đọc sách với nhãn "Mượn tại quầy".

## Lưu ý quan trọng
- Dữ liệu lưu trong trình duyệt (localStorage), **mỗi máy một kho riêng**. Muốn dùng nhiều máy cần thêm backend + cơ sở dữ liệu.
- Phân quyền hiện chỉ ở mức giao diện + tách tài khoản. Vì mọi thứ chạy trong trình duyệt nên ai biết dùng DevTools vẫn
  có thể sửa dữ liệu. Bảo mật thật cần máy chủ. Mật khẩu được băm nhưng đây vẫn chỉ là mức demo.
- Tài khoản mẫu đang hiện ngay ở hộp đăng nhập để tiện demo; hãy xóa dòng gợi ý (trong `index.html`) và đổi mật khẩu trước khi dùng thật.
- Nội dung sách điện tử mẫu do hệ thống viết để minh họa (riêng *Đắc Nhân Tâm* chỉ là đoạn mẫu, không phải nguyên văn).
- **Cài đặt → Khôi phục dữ liệu mẫu** để đưa toàn bộ dữ liệu về ban đầu.
