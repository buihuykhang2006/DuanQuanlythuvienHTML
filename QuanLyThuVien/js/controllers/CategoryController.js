import { AdminView } from '../views/AdminView.js'; // Nhập AdminView từ ../views/AdminView.js.
import { categoryService } from '../services/CategoryService.js'; // Nhập categoryService từ ../services/CategoryService.js.
import { DB } from "../core/Database.js"; // Nhập DB từ ../core/Database.js.
import { $, esc, Util, UI } from "../views/UI.js"; // Nhập $, esc, Util, UI từ ../views/UI.js.
import { SortUI } from "../views/SortView.js"; // Nhập SortUI từ ../views/SortView.js.
'use strict';
/** Quản lý thể loại (frmQuanLyTheLoai + TheLoaiDAL). */
export const TheLoai = (() => {
  let selected = null;
  let f;

  // Sắp xếp: mặc định theo tên thể loại A → Z
  const sortSt = { key: 'ten', dir: 'asc' };
  const COLS = {
    ten: { label: 'Tên thể loại', type: 'text', get: (t) => t.ten },
    ma: { label: 'Mã thể loại', type: 'text', get: (t) => t.ma },
    soSach: { label: 'Số đầu sách', type: 'num', get: (t) => t.soSach }
  };

  function init() {
    f = { ma: $('#tlMa'), ten: $('#tlTen') }; // Cập nhật f bằng giá trị bên phải.
    SortUI.mount({ host: $('#tlSort'), table: $('#tlTable'), cols: COLS, state: sortSt, onChange: render }); // Gắn điều khiển sắp xếp với bảng.
    $('#tlThem').onclick = them; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#tlSua').onclick = sua; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#tlXoa').onclick = xoa; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#tlMoi').onclick = lamMoi; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#tlBody').addEventListener('click', (e) => {
      const tr = e.target.closest('tr[data-id]');
      if (tr) chon(tr.dataset.id);
    }); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
  } // Gắn sự kiện và chuẩn bị màn hình.

  function lamMoi() {
    selected = null; // Cập nhật selected bằng giá trị bên phải.
    f.ma.value = f.ten.value = ''; // Cập nhật giá trị ô nhập f.ma.
    f.ma.readOnly = false; // Cập nhật f.ma.readOnly bằng giá trị bên phải.
    UI.highlight($('#tlBody'), null); // Đánh dấu dòng đang chọn.
    f.ma.focus(); // Gọi f.ma.focus với các đối số ở đây.
  } // Đặt lại biểu mẫu để nhập dữ liệu.

  function chon(ma) {
    const t = DB.find('theLoai', ma);
    if (!t) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    selected = ma; // Cập nhật selected bằng giá trị bên phải.
    f.ma.value = t.ma; f.ten.value = t.ten; // Cập nhật giá trị ô nhập f.ten.
    f.ma.readOnly = true; // Cập nhật f.ma.readOnly bằng giá trị bên phải.
    UI.highlight($('#tlBody'), ma); // Đánh dấu dòng đang chọn.
  } // Đưa bản ghi được chọn vào biểu mẫu.

  function them() {
    if (Util.blank(f.ma.value)) return UI.toast('Mã thể loại không được để trống!', 'warn'); // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    if (Util.blank(f.ten.value)) return UI.toast('Tên thể loại không được để trống!', 'warn'); // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    const t = { ma: f.ma.value.trim(), ten: f.ten.value.trim() };
    if (DB.find('theLoai', t.ma)) return UI.toast('Mã thể loại này đã tồn tại! Vui lòng nhập mã khác.', 'error'); // Khi điều kiện đúng, hiện thông báo “Mã thể loại này đã tồn tại! Vui lòng nhập mã khác.” và dừng thao tác.
    categoryService.add(t); // Thêm thể loại.
    UI.toast('Thêm thể loại thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Đọc biểu mẫu, kiểm tra và thêm bản ghi.

  function sua() {
    if (Util.blank(f.ma.value)) return UI.toast('Vui lòng chọn một thể loại từ danh sách để sửa!', 'warn'); // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    if (Util.blank(f.ten.value)) return UI.toast('Tên thể loại không được để trống!', 'warn'); // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    const cu = DB.find('theLoai', f.ma.value.trim());
    if (!cu) return UI.toast('Không tìm thấy thể loại cần sửa!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Không tìm thấy thể loại cần sửa!” và dừng thao tác.
    categoryService.update(cu.ma, f.ten.value.trim()); // Cập nhật thể loại.
    UI.toast('Cập nhật thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Kiểm tra biểu mẫu rồi cập nhật bản ghi.

  async function xoa() {
    const ma = f.ma.value.trim();
    if (!ma) return UI.toast('Vui lòng chọn thể loại cần xóa!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Vui lòng chọn thể loại cần xóa!” và dừng thao tác.
    if (!DB.find('theLoai', ma)) return UI.toast('Không tìm thấy thể loại cần xóa!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Không tìm thấy thể loại cần xóa!” và dừng thao tác.
    if (!(await UI.confirm('Bạn có chắc chắn muốn xóa thể loại này không?', 'Xác nhận xóa'))) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (DB.theLoaiCoSach(ma)) return UI.toast('Không thể xóa vì đang có sách thuộc thể loại này!', 'error'); // Khi điều kiện đúng, hiện thông báo “Không thể xóa vì đang có sách thuộc thể loại này!” và dừng thao tác.
    categoryService.remove(ma); // Yêu cầu xóa thể loại.
    UI.toast('Xóa thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Xác nhận và yêu cầu xóa bản ghi.

  function render() {
    if (!f) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const ds = SortUI.sort(DB.data.theLoai.map((t) =>
      ({ ...t, soSach: DB.data.sach.filter((s) => s.tl === t.ma).length })), sortSt, COLS);
    AdminView.categories(ds, selected); // Gọi AdminView.categories với các đối số ở đây.
  } // Lọc, sắp xếp và hiển thị dữ liệu.

  return { init, render }; // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
})(); // Khai báo TheLoai và gán giá trị bên phải để dùng trong phần xử lý tiếp theo.
