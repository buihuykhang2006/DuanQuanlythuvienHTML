import { AdminView } from '../views/HienThiQuanLy.js'; // Nhập các thành phần từ ../views/HienThiQuanLy.js.
import { readerService } from '../services/DichVuDocGia.js'; // Nhập các thành phần từ ../services/DichVuDocGia.js.
import { DB } from "../core/CoSoDuLieu.js"; // Nhập các thành phần từ ../core/CoSoDuLieu.js.
import { $, esc, Util, UI } from "../views/GiaoDienChung.js"; // Nhập các thành phần từ ../views/GiaoDienChung.js.
import { SortUI } from "../views/HienThiSapXep.js"; // Nhập các thành phần từ ../views/HienThiSapXep.js.
'use strict'; // Thực hiện câu lệnh.
/** Quản lý đọc giả (frmQuanLyDocGia + DocGiaDAL). */
export const DocGia = (() => {
  let selected = null; // mã đọc giả đang chọn
  let f; // Khai báo f.

  // Sắp xếp: mặc định theo mã tăng dần; bấm tiêu đề cột hoặc dùng ô chọn để đổi tiêu chí / chiều
  const sortSt = { key: 'ma', dir: 'asc' }; // Khai báo sortSt và gán giá trị ban đầu.
  const COLS = {
    ma: { label: 'Mã đọc giả', type: 'text', get: (d) => d.ma },
    ten: { label: 'Họ tên', type: 'text', get: (d) => d.ten },
    sdt: { label: 'Số điện thoại', type: 'text', get: (d) => d.sdt },
    ngay: { label: 'Ngày đăng ký', type: 'date', get: (d) => d.ngay }
  }; // Khai báo COLS và gán giá trị ban đầu.

  function capNhatLuaChon() {
    for (const id of ['dgSua','dgXoa']) {
      const button = $('#' + id); if (button) button.disabled = !selected; // Chỉ sửa, xóa khi đã chọn.
    }
  }
  function init() {
    capNhatLuaChon(); // Đặt trạng thái nút ban đầu.
    f = { ma: $('#dgMa'), ten: $('#dgTen'), sdt: $('#dgSdt'), ngay: $('#dgNgay') }; // Gán giá trị bên phải cho f.
    $('#dgThem').onclick = them; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#dgSua').onclick = sua; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#dgXoa').onclick = xoa; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#dgMoi').onclick = lamMoi; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#dgTimBtn').onclick = render; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#dgTim').addEventListener('input', render); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
    SortUI.mount({ host: $('#dgSort'), table: $('#dgTable'), cols: COLS, state: sortSt, onChange: render }); // Gắn điều khiển sắp xếp với bảng.
    $('#dgBody').addEventListener('click', (e) => {
      const tr = e.target.closest('tr[data-id]'); // Khai báo tr và gán giá trị ban đầu.
      if (tr) chon(tr.dataset.id); // Kiểm tra điều kiện để chọn nhánh xử lý.
    }); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
  } // Gắn sự kiện và chuẩn bị màn hình.

  function lamMoi() {
    selected = null;
    capNhatLuaChon(); // Xóa trạng thái lựa chọn.
    f.ten.value = f.sdt.value = ''; // Cập nhật giá trị ô nhập f.ten.
    f.ma.value = DB.nextCode('docGia', 'DG', 2); // mã tự sinh theo thứ tự
    f.ma.readOnly = true; // Gán giá trị bên phải cho f.ma.readOnly.
    f.ngay.value = Util.today(); // Cập nhật giá trị ô nhập f.ngay.
    UI.highlight($('#dgBody'), null); // Đánh dấu dòng đang chọn.
    f.ten.focus(); // Gọi f.ten.focus với các tham số.
  } // Đặt lại biểu mẫu để nhập dữ liệu.

  function chon(ma) {
    const d = DB.find('docGia', ma); // Khai báo d và gán giá trị ban đầu.
    if (!d) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    selected = ma;
    capNhatLuaChon(); // Hiện dòng vừa chọn.
    f.ma.value = d.ma; f.ten.value = d.ten; f.sdt.value = d.sdt || ''; f.ngay.value = d.ngay || ''; // Cập nhật giá trị ô nhập f.ngay.
    f.ma.readOnly = true; // không cho sửa khóa chính
    UI.highlight($('#dgBody'), ma); // Đánh dấu dòng đang chọn.
  } // Đưa bản ghi được chọn vào biểu mẫu.

  /** Kiểm tra dữ liệu nhập; trả về chuỗi lỗi hoặc null */
  function kiemTra() {
    if (Util.blank(f.ma.value)) return 'Mã đọc giả không được để trống!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    if (Util.blank(f.ten.value)) return 'Họ tên không được để trống!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    const sdt = f.sdt.value.replace(/\s/g, ''); // Khai báo sdt và gán giá trị ban đầu.
    if (sdt && !/^\d{8,15}$/.test(sdt)) return 'Số điện thoại chỉ gồm 8–15 chữ số!'; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (Util.blank(f.ngay.value)) return 'Vui lòng chọn ngày đăng ký!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    return null; // Trả null để báo không có lỗi hoặc không có kết quả, tùy phương thức.
  } // Kiểm tra dữ liệu biểu mẫu.

  function layForm() {
    return { ma: f.ma.value.trim(), ten: f.ten.value.trim(), sdt: f.sdt.value.trim(), ngay: f.ngay.value }; // Trả kết quả về nơi gọi hàm.
  } // Tạo đối tượng dữ liệu từ các ô nhập.

  function them() {
    const loi = kiemTra(); // Khai báo loi và gán giá trị ban đầu.
    if (loi) return UI.toast(loi, 'warn'); // Hiện lỗi kiểm tra và dừng thao tác khi có lỗi.
    const d = layForm(); // Khai báo d và gán giá trị ban đầu.
    if (selected) return UI.toast('Đang chọn một đọc giả có sẵn. Bấm "Làm mới" để thêm đọc giả mới!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Đang chọn một đọc giả có sẵn. Bấm "Làm mới" để thêm đọc giả mới!” và dừng thao tác.
    if (DB.find('docGia', d.ma)) return UI.toast('Mã đọc giả này đã tồn tại! Vui lòng nhập mã khác.', 'error'); // Khi điều kiện đúng, hiện thông báo “Mã đọc giả này đã tồn tại! Vui lòng nhập mã khác.” và dừng thao tác.
    const next = DB.nextCode('docGia', 'DG', 2); // Khai báo next và gán giá trị ban đầu.
    if (d.ma !== next) return UI.toast('Mã đọc giả phải theo thứ tự! Mã tiếp theo là ' + next + '.', 'warn'); // Khi điều kiện đúng, hiện thông báo “Mã đọc giả phải theo thứ tự! Mã tiếp theo là ” và dừng thao tác.
    readerService.add(d); // Thêm hồ sơ đọc giả.
    UI.toast('Thêm thành công!', 'success'); // Hiện thông báo cho người dùng.
    $('#dgTim').value = ''; // Bỏ từ khóa để thấy sách hoặc đọc giả vừa thêm.
    $('#dgBody')._page = 0; // Quay về trang đầu khi vẽ lại.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Đọc biểu mẫu, kiểm tra và thêm bản ghi.

  function sua() {
    if (Util.blank(f.ma.value)) return UI.toast('Vui lòng chọn đọc giả cần sửa từ danh sách!', 'warn'); // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    const loi = kiemTra(); // Khai báo loi và gán giá trị ban đầu.
    if (loi) return UI.toast(loi, 'warn'); // Hiện lỗi kiểm tra và dừng thao tác khi có lỗi.
    const d = layForm(); // Khai báo d và gán giá trị ban đầu.
    const cu = DB.find('docGia', d.ma); // Khai báo cu và gán giá trị ban đầu.
    if (!cu) return UI.toast('Không tìm thấy đọc giả cần sửa!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Không tìm thấy đọc giả cần sửa!” và dừng thao tác.
    readerService.update(d); // Cập nhật hồ sơ đọc giả.
    UI.toast('Sửa thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Kiểm tra biểu mẫu rồi cập nhật bản ghi.

  async function xoa() {
    const ma = f.ma.value.trim(); // Khai báo ma và gán giá trị ban đầu.
    if (!ma) return UI.toast('Vui lòng chọn đọc giả cần xóa từ danh sách!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Vui lòng chọn đọc giả cần xóa từ danh sách!” và dừng thao tác.
    if (!DB.find('docGia', ma)) return UI.toast('Không tìm thấy đọc giả cần xóa!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Không tìm thấy đọc giả cần xóa!” và dừng thao tác.
    if (!(await UI.confirm('Bạn có chắc chắn muốn xóa đọc giả này không?'))) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (DB.docGiaCoPhieu(ma)) { // Mở nhánh khi điều kiện đúng.
      return UI.toast('Không thể xóa đọc giả này vì đã có phiếu mượn!\nVui lòng xóa các phiếu mượn liên quan trước.', 'warn'); // Trả kết quả về nơi gọi hàm.
    } // Kiểm tra điều kiện để chọn nhánh xử lý.
    readerService.remove(ma); // Yêu cầu xóa hồ sơ đọc giả.
    UI.toast('Xóa thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Xác nhận và yêu cầu xóa bản ghi.

  function render() {
    if (!f) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const kw = $('#dgTim').value.trim(); // Khai báo kw và gán giá trị ban đầu.
    const ds = DB.data.docGia.filter((d) =>
      !kw || Util.contains(d.ma, kw) || Util.contains(d.ten, kw) || Util.contains(d.sdt, kw)); // Khai báo ds và gán giá trị ban đầu.
    SortUI.sort(ds, sortSt, COLS); // Sắp xếp danh sách theo cột đang chọn.
    AdminView.readers(ds, selected); // Gọi AdminView.readers với các tham số.
  } // Lọc, sắp xếp và hiển thị dữ liệu.

  function show() {
    if (!f.ngay.value) f.ngay.value = Util.today(); // Kiểm tra điều kiện để chọn nhánh xử lý.
    if (!selected) f.ma.value = DB.nextCode('docGia', 'DG', 2); // luôn cập nhật mã kế tiếp
    f.ma.readOnly = true; // Gán giá trị bên phải cho f.ma.readOnly.
    render(); // Gọi render để vẽ lại giao diện.
  } // Hiển thị trang và nạp dữ liệu cần dùng.

  return { init, render: show }; // Trả kết quả về nơi gọi hàm.
})(); // Khai báo DocGia và gán giá trị ban đầu.
