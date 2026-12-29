import { AdminView } from '../views/HienThiQuanLy.js'; // Nhập các thành phần từ ../views/HienThiQuanLy.js.
import { bookService } from '../services/DichVuSach.js'; // Nhập các thành phần từ ../services/DichVuSach.js.
import { DB } from "../core/CoSoDuLieu.js"; // Nhập các thành phần từ ../core/CoSoDuLieu.js.
import { $, esc, Util, UI } from "../views/GiaoDienChung.js"; // Nhập các thành phần từ ../views/GiaoDienChung.js.
import { SortUI } from "../views/HienThiSapXep.js"; // Nhập các thành phần từ ../views/HienThiSapXep.js.
'use strict'; // Thực hiện câu lệnh.
/** Quản lý sách (frmQuanLySach + SachDAL). */
export const Sach = (() => {
  let selected = null;
  let f; // Khai báo f.

  // Sắp xếp: mặc định theo tên sách A → Z; bấm tiêu đề cột hoặc dùng ô chọn để đổi tiêu chí / chiều
  const sortSt = { key: 'ma', dir: 'asc' }; // Khai báo sortSt và gán giá trị ban đầu.
  const COLS = {
    ten: { label: 'Tên sách', type: 'text', get: (s) => s.ten },
    ma: { label: 'Mã sách', type: 'code', get: (s) => s.ma },
    tacGia: { label: 'Tác giả', type: 'text', get: (s) => s.tacGia },
    nam: { label: 'Năm xuất bản', type: 'num', get: (s) => s.nam || null },
    sl: { label: 'Số lượng', type: 'num', get: (s) => s.sl },
    tl: { label: 'Thể loại', type: 'text', get: (s) => DB.tenTheLoai(s.tl) }
  }; // Khai báo COLS và gán giá trị ban đầu.

  function capNhatLuaChon() {
    for (const id of ['sSua','sXoa']) {
      const button = $('#' + id); if (button) button.disabled = !selected; // Chỉ sửa, xóa khi đã chọn.
    }
  }
  function init() {
    capNhatLuaChon(); // Đặt trạng thái nút ban đầu.
    f = { ma: $('#sMa'), ten: $('#sTen'), tg: $('#sTg'), nam: $('#sNam'), sl: $('#sSl'), tl: $('#sTl'), moTa: $('#sMoTa') }; // Gán giá trị bên phải cho f.
    $('#sThem').onclick = them; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#sSua').onclick = sua; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#sXoa').onclick = xoa; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#sMoi').onclick = lamMoi; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#sTim').addEventListener('input', render); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
    SortUI.mount({ host: $('#sSort'), table: $('#sTable'), cols: COLS, state: sortSt, onChange: render }); // Gắn điều khiển sắp xếp với bảng.
    $('#sBody').addEventListener('click', (e) => {
      const tr = e.target.closest('tr[data-id]'); // Khai báo tr và gán giá trị ban đầu.
      if (tr) chon(tr.dataset.id); // Kiểm tra điều kiện để chọn nhánh xử lý.
    }); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
  } // Gắn sự kiện và chuẩn bị màn hình.

  /** Nạp lại danh sách thể loại cho ô chọn */
  function loadTheLoai() {
    const cur = f.tl.value; // Khai báo cur và gán giá trị ban đầu.
    f.tl.innerHTML = DB.data.theLoai
      .map((t) => `<option value="${esc(t.ma)}">${esc(t.ma)} – ${esc(t.ten)}</option>`).join(''); // Cập nhật nội dung HTML của f.tl.
    if (cur && DB.find('theLoai', cur)) f.tl.value = cur; // Giữ lựa chọn còn tồn tại.
  } // Nạp lựa chọn thể loại.

  function lamMoi() {
    selected = null;
    capNhatLuaChon(); // Xóa trạng thái lựa chọn.
    f.ten.value = f.tg.value = f.nam.value = f.moTa.value = ''; // Cập nhật giá trị ô nhập f.ten.
    f.ma.value = DB.nextCode('sach', 'S', 3); // mã tự sinh theo thứ tự
    f.sl.value = 0; // Cập nhật giá trị ô nhập f.sl.
    f.ma.readOnly = true; // Gán giá trị bên phải cho f.ma.readOnly.
    if (f.tl.options.length) f.tl.selectedIndex = 0; // Chọn mục đầu danh sách khi làm mới.
    UI.highlight($('#sBody'), null); // Đánh dấu dòng đang chọn.
    f.ten.focus(); // Gọi f.ten.focus với các tham số.
  } // Đặt lại biểu mẫu để nhập dữ liệu.

  function chon(ma) {
    const s = DB.find('sach', ma); // Khai báo s và gán giá trị ban đầu.
    if (!s) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    selected = ma;
    capNhatLuaChon(); // Hiện dòng vừa chọn.
    f.ma.value = s.ma; f.ten.value = s.ten; f.tg.value = s.tacGia || ''; // Cập nhật giá trị ô nhập f.tg.
    f.nam.value = s.nam || ''; f.sl.value = s.sl ?? 0; f.tl.value = s.tl; f.moTa.value = s.moTa || ''; // năm = 0 nghĩa là chưa nhập
    f.ma.readOnly = true; // Gán giá trị bên phải cho f.ma.readOnly.
    UI.highlight($('#sBody'), ma); // Đánh dấu dòng đang chọn.
  } // Đưa bản ghi được chọn vào biểu mẫu.

  function kiemTra() {
    if (Util.blank(f.ma.value)) return 'Mã sách không được để trống!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    if (Util.blank(f.ten.value)) return 'Tên sách không được để trống!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    if (!f.tl.value) return 'Vui lòng chọn Mã thể loại trước khi lưu!'; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const sl = Number(f.sl.value); // Khai báo sl và gán giá trị ban đầu.
    if (f.sl.value === '' || !Number.isInteger(sl) || sl < 0) return 'Số lượng phải là số nguyên không âm!'; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (f.nam.value !== '') { // Mở nhánh khi điều kiện đúng.
      const nam = Number(f.nam.value); // Khai báo nam và gán giá trị ban đầu.
      if (!Number.isInteger(nam) || nam < 1000 || nam > 2100) return 'Năm xuất bản không hợp lệ!'; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    } // Kiểm tra điều kiện để chọn nhánh xử lý.
    return null; // Trả null để báo không có lỗi hoặc không có kết quả, tùy phương thức.
  } // Kiểm tra dữ liệu biểu mẫu.

  function layForm() {
    return {
      ma: f.ma.value.trim(), ten: f.ten.value.trim(), tacGia: f.tg.value.trim(),
      nam: f.nam.value === '' ? 0 : Number(f.nam.value), sl: Number(f.sl.value), tl: f.tl.value, moTa: f.moTa.value.trim()
    }; // Trả kết quả về nơi gọi hàm.
  } // Tạo đối tượng dữ liệu từ các ô nhập.

  /** Nhận biểu mẫu, kiểm tra mã kế tiếp rồi thêm sách và vẽ lại bảng. */
  function them() {
    const loi = kiemTra(); // Khai báo loi và gán giá trị ban đầu.
    if (loi) return UI.toast(loi, 'warn'); // Hiện lỗi kiểm tra và dừng thao tác khi có lỗi.
    const s = layForm(); // Khai báo s và gán giá trị ban đầu.
    if (selected) return UI.toast('Đang chọn một sách có sẵn. Bấm "Làm mới" để thêm sách mới!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Đang chọn một sách có sẵn. Bấm "Làm mới" để thêm sách mới!” và dừng thao tác.
    const next = DB.nextCode('sach', 'S', 3); // Khai báo next và gán giá trị ban đầu.
    if (s.ma !== next) return UI.toast('Mã sách phải theo thứ tự! Mã tiếp theo là ' + next + '.', 'warn'); // Khi điều kiện đúng, hiện thông báo “Mã sách phải theo thứ tự! Mã tiếp theo là ” và dừng thao tác.
    if (DB.find('sach', s.ma)) return UI.toast('Mã sách này đã tồn tại!', 'error'); // Khi điều kiện đúng, hiện thông báo “Mã sách này đã tồn tại!” và dừng thao tác.
    s.ngayThem = Date.now(); // Gán giá trị bên phải cho s.ngayThem.
    bookService.add(s); // Gửi sách mới cho dịch vụ lưu trữ.
    UI.toast('Thêm sách thành công!', 'success'); // Hiện thông báo cho người dùng.
    $('#sTim').value = ''; // Bỏ từ khóa để thấy sách hoặc đọc giả vừa thêm.
    $('#sBody')._page = 0; // Quay về trang đầu khi vẽ lại.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Đọc biểu mẫu, kiểm tra và thêm bản ghi.

  /** Kiểm tra biểu mẫu và lưu thay đổi của sách đang chọn. */
  function sua() {
    if (Util.blank(f.ma.value)) return UI.toast('Vui lòng chọn sách cần sửa!', 'warn'); // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    const loi = kiemTra(); // Khai báo loi và gán giá trị ban đầu.
    if (loi) return UI.toast(loi, 'warn'); // Hiện lỗi kiểm tra và dừng thao tác khi có lỗi.
    const s = layForm(); // Khai báo s và gán giá trị ban đầu.
    const cu = DB.find('sach', s.ma); // Khai báo cu và gán giá trị ban đầu.
    if (!cu) return UI.toast('Không tìm thấy sách cần sửa!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Không tìm thấy sách cần sửa!” và dừng thao tác.
    bookService.update(s); // Gửi thông tin sách đã sửa.
    UI.toast('Cập nhật thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Kiểm tra biểu mẫu rồi cập nhật bản ghi.

  async function xoa() {
    const ma = f.ma.value.trim(); // Khai báo ma và gán giá trị ban đầu.
    if (!ma) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (!DB.find('sach', ma)) return UI.toast('Không tìm thấy sách cần xóa!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Không tìm thấy sách cần xóa!” và dừng thao tác.
    if (!(await UI.confirm('Bạn có chắc muốn xóa cuốn sách này?'))) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (DB.sachCoPhieu(ma)) { // Mở nhánh khi điều kiện đúng.
      return UI.toast('Không thể xóa cuốn sách này vì nó đã có dữ liệu trong Phiếu Mượn!\nVui lòng xóa các phiếu mượn liên quan trước.', 'warn'); // Trả kết quả về nơi gọi hàm.
    } // Kiểm tra điều kiện để chọn nhánh xử lý.
    bookService.remove(ma); // Yêu cầu xóa sách theo mã.
    UI.toast('Xóa thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Xác nhận và yêu cầu xóa bản ghi.

  /** Lọc và sắp xếp danh sách trước khi truyền cho bảng. */
  function render() {
    if (!f) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const kw = Util.fold($('#sTim').value.trim()); // Khai báo kw và gán giá trị ban đầu.
    const ds = DB.data.sach.filter((s) =>
      !kw || Util.fold(s.ma).includes(kw) || Util.fold(s.ten).includes(kw) || Util.fold(s.tacGia).includes(kw)); // Khai báo ds và gán giá trị ban đầu.
    SortUI.sort(ds, sortSt, COLS); // Sắp xếp danh sách theo cột đang chọn.
    AdminView.books(ds, selected, id => DB.tenTheLoai(id)); // Gọi AdminView.books với các tham số.
    // giống lblTongSo: số dòng đang hiển thị
    $('#sTong').textContent = '— Tổng số sách: ' + ds.length; // Gán giá trị bên phải cho .textContent.
  } // Lọc, sắp xếp và hiển thị dữ liệu.

  function show() {
    loadTheLoai(); // Gọi loadTheLoai với các tham số.
    if (f.sl.value === '') f.sl.value = 0; // Kiểm tra điều kiện để chọn nhánh xử lý.
    if (!selected) f.ma.value = DB.nextCode('sach', 'S', 3); // luôn cập nhật mã kế tiếp
    f.ma.readOnly = true; // Gán giá trị bên phải cho f.ma.readOnly.
    render(); // Gọi render để vẽ lại giao diện.
  } // Hiển thị trang và nạp dữ liệu cần dùng.

  return { init, render: show }; // Trả kết quả về nơi gọi hàm.
})(); // Khai báo Sach và gán giá trị ban đầu.
