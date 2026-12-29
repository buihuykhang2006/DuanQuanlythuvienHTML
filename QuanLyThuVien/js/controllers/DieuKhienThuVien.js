import { renderDashboard } from '../views/HienThiTongQuan.js'; // Nhập các thành phần từ ../views/HienThiTongQuan.js.
import { $$ } from "../views/GiaoDienChung.js"; // Nhập các thành phần từ ../views/GiaoDienChung.js.
import { DocGia } from "./DieuKhienDocGia.js"; // Nhập các thành phần từ ./DieuKhienDocGia.js.
import { Sach } from "./DieuKhienSach.js"; // Nhập các thành phần từ ./DieuKhienSach.js.
import { TheLoai } from "./DieuKhienTheLoai.js"; // Nhập các thành phần từ ./DieuKhienTheLoai.js.
import { MuonTra } from "./DieuKhienMuonTra.js"; // Nhập các thành phần từ ./DieuKhienMuonTra.js.
import { ThongKe } from "./DieuKhienThongKe.js"; // Nhập các thành phần từ ./DieuKhienThongKe.js.
'use strict'; // Thực hiện câu lệnh.
/** KHU QUẢN LÝ (thủ thư): chuyển giữa các trang quản lý trong #staffMain. */
export const Staff = (() => {
  const mods = { docgia: DocGia, sach: Sach, theloai: TheLoai, muontra: MuonTra, thongke: ThongKe }; // Khai báo mods và gán giá trị ban đầu.
  const names = ['menu', 'docgia', 'sach', 'theloai', 'muontra', 'thongke']; // Khai báo names và gán giá trị ban đầu.
  let cur = null; // trang quản lý đang mở

  function init() { // Mở khối lệnh của hàm.
    Object.values(mods).forEach((m) => m.init()); // Gọi .forEach với các tham số.
  } // Gắn sự kiện và chuẩn bị màn hình.

  function show(name, arg) { // Mở khối lệnh của hàm.
    // Tổng quan lấy số liệu mới mỗi lần mở menu.
    if (name === "menu") renderDashboard(); // Kiểm tra điều kiện để chọn nhánh xử lý.
    if (!names.includes(name)) name = 'menu'; // Kiểm tra điều kiện để chọn nhánh xử lý.
    cur = name; // Gán giá trị bên phải cho cur.
    $$('#staffMain .page').forEach((p) => p.classList.toggle('hidden', p.id !== 'page-' + name)); // Gọi .forEach với các tham số.
    if (mods[name]) mods[name].render(arg); // Kiểm tra điều kiện để chọn nhánh xử lý.
    document.title = 'Quản lý thư viện'; // Gán giá trị bên phải cho document.title.
    window.scrollTo(0, 0); // Gọi window.scrollTo với các tham số.
  } // Hiển thị trang và nạp dữ liệu cần dùng.

  /** Cập nhật trang đang mở khi dữ liệu đổi từ nơi khác: không cuộn lên đầu, không xóa thứ đang nhập */
  function refresh() { // Mở khối lệnh của hàm.
    if (!cur) return; // Kiểm tra điều kiện để chọn nhánh xử lý.
    // Cập nhật tổng quan khi dữ liệu thay đổi ở tab khác.
    if (cur === "menu") renderDashboard(); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (mods[cur]) mods[cur].render(); // Kiểm tra điều kiện để chọn nhánh xử lý.
  } // Làm mới màn hình hiện tại.

  return { init, show, refresh }; // Trả kết quả về nơi gọi hàm.
})(); // Khai báo Staff và gán giá trị ban đầu.
