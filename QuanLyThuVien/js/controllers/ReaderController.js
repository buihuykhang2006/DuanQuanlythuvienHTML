import { AdminView } from '../views/AdminView.js'; // Nhập AdminView từ ../views/AdminView.js.
import { readerService } from '../services/ReaderService.js'; // Nhập readerService từ ../services/ReaderService.js.
import { DB } from "../core/Database.js"; // Nhập DB từ ../core/Database.js.
import { $, esc, Util, UI } from "../views/UI.js"; // Nhập $, esc, Util, UI từ ../views/UI.js.
import { SortUI } from "../views/SortView.js"; // Nhập SortUI từ ../views/SortView.js.
'use strict';
/** Quản lý đọc giả (frmQuanLyDocGia + DocGiaDAL). */
export const DocGia = (() => {
  let selected = null; // mã đọc giả đang chọn
  let f;

  // Sắp xếp: mặc định theo mã tăng dần; bấm tiêu đề cột hoặc dùng ô chọn để đổi tiêu chí / chiều
  const sortSt = { key: 'ma', dir: 'asc' };
  const COLS = {
    ma: { label: 'Mã đọc giả', type: 'text', get: (d) => d.ma },
    ten: { label: 'Họ tên', type: 'text', get: (d) => d.ten },
    sdt: { label: 'Số điện thoại', type: 'text', get: (d) => d.sdt },
    ngay: { label: 'Ngày đăng ký', type: 'date', get: (d) => d.ngay }
  };

  function init() {
    f = { ma: $('#dgMa'), ten: $('#dgTen'), sdt: $('#dgSdt'), ngay: $('#dgNgay') }; // Cập nhật f bằng giá trị bên phải.
    $('#dgThem').onclick = them; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#dgSua').onclick = sua; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#dgXoa').onclick = xoa; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#dgMoi').onclick = lamMoi; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#dgTimBtn').onclick = render; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#dgTim').addEventListener('input', render); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
    SortUI.mount({ host: $('#dgSort'), table: $('#dgTable'), cols: COLS, state: sortSt, onChange: render }); // Gắn điều khiển sắp xếp với bảng.
    $('#dgBody').addEventListener('click', (e) => {
      const tr = e.target.closest('tr[data-id]');
      if (tr) chon(tr.dataset.id);
    }); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
  } // Gắn sự kiện và chuẩn bị màn hình.

  function lamMoi() {
    selected = null; // Cập nhật selected bằng giá trị bên phải.
    f.ten.value = f.sdt.value = ''; // Cập nhật giá trị ô nhập f.ten.
    f.ma.value = DB.nextCode('docGia', 'DG', 2); // mã tự sinh theo thứ tự
    f.ma.readOnly = true; // Cập nhật f.ma.readOnly bằng giá trị bên phải.
    f.ngay.value = Util.today(); // Cập nhật giá trị ô nhập f.ngay.
    UI.highlight($('#dgBody'), null); // Đánh dấu dòng đang chọn.
    f.ten.focus(); // Gọi f.ten.focus với các đối số ở đây.
  } // Đặt lại biểu mẫu để nhập dữ liệu.

  function chon(ma) {
    const d = DB.find('docGia', ma);
    if (!d) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    selected = ma; // Cập nhật selected bằng giá trị bên phải.
    f.ma.value = d.ma; f.ten.value = d.ten; f.sdt.value = d.sdt || ''; f.ngay.value = d.ngay || ''; // Cập nhật giá trị ô nhập f.ngay.
    f.ma.readOnly = true; // không cho sửa khóa chính
    UI.highlight($('#dgBody'), ma); // Đánh dấu dòng đang chọn.
  } // Đưa bản ghi được chọn vào biểu mẫu.

  /** Kiểm tra dữ liệu nhập; trả về chuỗi lỗi hoặc null */
  function kiemTra() {
    if (Util.blank(f.ma.value)) return 'Mã đọc giả không được để trống!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    if (Util.blank(f.ten.value)) return 'Họ tên không được để trống!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    const sdt = f.sdt.value.replace(/\s/g, '');
    if (sdt && !/^\d{8,15}$/.test(sdt)) return 'Số điện thoại chỉ gồm 8–15 chữ số!'; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (Util.blank(f.ngay.value)) return 'Vui lòng chọn ngày đăng ký!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    return null; // Trả null để báo không có lỗi hoặc không có kết quả, tùy phương thức.
  } // Kiểm tra dữ liệu biểu mẫu.

  function layForm() {
    return { ma: f.ma.value.trim(), ten: f.ten.value.trim(), sdt: f.sdt.value.trim(), ngay: f.ngay.value }; // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
  } // Tạo đối tượng dữ liệu từ các ô nhập.

  function them() {
    const loi = kiemTra();
    if (loi) return UI.toast(loi, 'warn'); // Hiện lỗi kiểm tra và dừng thao tác khi có lỗi.
    const d = layForm();
    if (selected) return UI.toast('Đang chọn một đọc giả có sẵn. Bấm "Làm mới" để thêm đọc giả mới!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Đang chọn một đọc giả có sẵn. Bấm "Làm mới" để thêm đọc giả mới!” và dừng thao tác.
    const next = DB.nextCode('docGia', 'DG', 2);
    if (d.ma !== next) return UI.toast('Mã đọc giả phải theo thứ tự! Mã tiếp theo là ' + next + '.', 'warn'); // Khi điều kiện đúng, hiện thông báo “Mã đọc giả phải theo thứ tự! Mã tiếp theo là ” và dừng thao tác.
    if (DB.find('docGia', d.ma)) return UI.toast('Mã đọc giả này đã tồn tại! Vui lòng nhập mã khác.', 'error'); // Khi điều kiện đúng, hiện thông báo “Mã đọc giả này đã tồn tại! Vui lòng nhập mã khác.” và dừng thao tác.
    readerService.add(d); // Thêm hồ sơ đọc giả.
    UI.toast('Thêm thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Đọc biểu mẫu, kiểm tra và thêm bản ghi.

  function sua() {
    if (Util.blank(f.ma.value)) return UI.toast('Vui lòng chọn đọc giả cần sửa từ danh sách!', 'warn'); // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    const loi = kiemTra();
    if (loi) return UI.toast(loi, 'warn'); // Hiện lỗi kiểm tra và dừng thao tác khi có lỗi.
    const d = layForm();
    const cu = DB.find('docGia', d.ma);
    if (!cu) return UI.toast('Không tìm thấy đọc giả cần sửa!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Không tìm thấy đọc giả cần sửa!” và dừng thao tác.
    readerService.update(d); // Cập nhật hồ sơ đọc giả.
    UI.toast('Sửa thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Kiểm tra biểu mẫu rồi cập nhật bản ghi.

  async function xoa() {
    const ma = f.ma.value.trim();
    if (!ma) return UI.toast('Vui lòng chọn đọc giả cần xóa từ danh sách!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Vui lòng chọn đọc giả cần xóa từ danh sách!” và dừng thao tác.
    if (!DB.find('docGia', ma)) return UI.toast('Không tìm thấy đọc giả cần xóa!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Không tìm thấy đọc giả cần xóa!” và dừng thao tác.
    if (!(await UI.confirm('Bạn có chắc chắn muốn xóa đọc giả này không?'))) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (DB.docGiaCoPhieu(ma)) {
      return UI.toast('Không thể xóa đọc giả này vì đã có phiếu mượn!\nVui lòng xóa các phiếu mượn liên quan trước.', 'warn'); // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
    }
    readerService.remove(ma); // Yêu cầu xóa hồ sơ đọc giả.
    UI.toast('Xóa thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Xác nhận và yêu cầu xóa bản ghi.

  function render() {
    if (!f) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const kw = $('#dgTim').value.trim();
    const ds = DB.data.docGia.filter((d) =>
      !kw || Util.contains(d.ma, kw) || Util.contains(d.ten, kw) || Util.contains(d.sdt, kw));
    SortUI.sort(ds, sortSt, COLS); // Sắp xếp danh sách theo cột đang chọn.
    AdminView.readers(ds, selected); // Gọi AdminView.readers với các đối số ở đây.
  } // Lọc, sắp xếp và hiển thị dữ liệu.

  function show() {
    if (!f.ngay.value) f.ngay.value = Util.today();
    if (!selected) f.ma.value = DB.nextCode('docGia', 'DG', 2); // luôn cập nhật mã kế tiếp
    f.ma.readOnly = true; // Cập nhật f.ma.readOnly bằng giá trị bên phải.
    render(); // Gọi render với các đối số ở đây.
  } // Hiển thị trang và nạp dữ liệu cần dùng.

  return { init, render: show }; // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
})(); // Khai báo DocGia và gán giá trị bên phải để dùng trong phần xử lý tiếp theo.
