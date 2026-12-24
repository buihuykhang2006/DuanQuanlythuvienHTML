import { $$ } from "../views/UI.js"; // Nhập $$ từ ../views/UI.js.
import { DocGia } from "./ReaderController.js"; // Nhập DocGia từ ./ReaderController.js.
import { Sach } from "./BookController.js"; // Nhập Sach từ ./BookController.js.
import { TheLoai } from "./CategoryController.js"; // Nhập TheLoai từ ./CategoryController.js.
import { MuonTra } from "./BorrowController.js"; // Nhập MuonTra từ ./BorrowController.js.
import { ThongKe } from "./StatisticsController.js"; // Nhập ThongKe từ ./StatisticsController.js.
'use strict';
/** KHU QUẢN LÝ (thủ thư): chuyển giữa các trang quản lý trong #staffMain. */
export const Staff = (() => {
  const mods = { docgia: DocGia, sach: Sach, theloai: TheLoai, muontra: MuonTra, thongke: ThongKe };
  const names = ['menu', 'docgia', 'sach', 'theloai', 'muontra', 'thongke'];
  let cur = null; // trang quản lý đang mở

  function init() {
    Object.values(mods).forEach((m) => m.init()); // Duyệt các phần tử và chạy hàm được truyền cho từng phần tử.
  } // Gắn sự kiện và chuẩn bị màn hình.

  function show(name, arg) {
    if (!names.includes(name)) name = 'menu';
    cur = name; // Cập nhật cur bằng giá trị bên phải.
    $$('#staffMain .page').forEach((p) => p.classList.toggle('hidden', p.id !== 'page-' + name)); // Duyệt các phần tử và chạy hàm được truyền cho từng phần tử.
    if (mods[name]) mods[name].render(arg);
    document.title = 'Quản lý thư viện'; // Cập nhật document.title bằng giá trị bên phải.
    window.scrollTo(0, 0); // Gọi window.scrollTo với các đối số ở đây.
  } // Hiển thị trang và nạp dữ liệu cần dùng.

  /** Cập nhật trang đang mở khi dữ liệu đổi từ nơi khác: không cuộn lên đầu, không xóa thứ đang nhập */
  function refresh() {
    if (!cur) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (mods[cur]) mods[cur].render();
  } // Làm mới màn hình hiện tại.

  return { init, show, refresh }; // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
})(); // Khai báo Staff và gán giá trị bên phải để dùng trong phần xử lý tiếp theo.
