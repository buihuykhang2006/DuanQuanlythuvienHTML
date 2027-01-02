// Điều hướng quản lý
import { $$ } from '../giao-dien/giao-dien.js';
import { renderDashboard } from './tong-quan.js';
import { Sach } from './sach.js';
import { DocGia } from './doc-gia.js';
import { TheLoai } from './the-loai.js';
import { MuonTra } from './muon-tra.js';
import { ThongKe } from './thong-ke.js';

// Điều hướng quản lý — JavaScript thuần.

// Điều hướng quản lý
'use strict'; // Thực hiện câu lệnh.
/** KHU QUẢN LÝ (thủ thư): chuyển giữa các trang quản lý trong #staffMain. */
const Staff = (function () {
  const mods = { docgia: DocGia, sach: Sach, theloai: TheLoai, muontra: MuonTra, thongke: ThongKe }; // Tạo nhóm giá trị mods.
  const names = ['menu', 'docgia', 'sach', 'theloai', 'muontra', 'thongke']; // Tạo danh sách names.
  let cur = null; // trang quản lý đang mở

  function init() { // Gắn sự kiện và chuẩn bị màn hình.
    Object.values(mods).forEach(function (m) { return m.init(); }); // Gọi .forEach.
  } // Gắn sự kiện và chuẩn bị màn hình.

  function show(name, arg) { // Nạp dữ liệu và hiển thị trang.
    // Tổng quan lấy số liệu mới mỗi lần mở menu.
    if (name === "menu") renderDashboard(); // Nếu tên bằng giá trị văn bản thì xử lý nhánh này.
    if (!names.includes(name)) name = 'menu'; // Nếu không có kiểm tra có chứa của names thì xử lý nhánh này.
    cur = name; // Cập nhật cur.
    $$('#staffMain .page').forEach(function (p) { return p.classList.toggle('hidden', p.id !== 'page-' + name); }); // Gọi .forEach.
    if (mods[name]) mods[name].render(arg); // Nếu phần tử tên của mods thì xử lý nhánh này.
    document.title = 'Quản lý thư viện'; // Cập nhật title của document.
    window.scrollTo(0, 0); // Gọi window.scrollTo.
  } // Hiển thị trang và nạp dữ liệu cần dùng.

  /** Cập nhật trang đang mở khi dữ liệu đổi từ nơi khác: không cuộn lên đầu, không xóa thứ đang nhập */
  function refresh() { // Làm mới phần đang hiển thị.
    if (!cur) return; // Nếu không có cur, kết thúc nhánh này.
    // Cập nhật tổng quan khi dữ liệu thay đổi ở tab khác.
    if (cur === "menu") renderDashboard(); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (mods[cur]) mods[cur].render(); // Nếu phần tử cur của mods thì xử lý nhánh này.
  } // Làm mới màn hình hiện tại.

  return { init, show, refresh }; // Trả về kết quả xử lý.
})();

export { Staff };
