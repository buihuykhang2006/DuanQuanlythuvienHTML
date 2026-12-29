import { AdminView } from '../views/HienThiQuanLy.js'; // Nhập các thành phần từ ../views/HienThiQuanLy.js.
import { borrowService } from '../services/DichVuMuonTra.js'; // Nhập các thành phần từ ../services/DichVuMuonTra.js.
import { DB } from "../core/CoSoDuLieu.js"; // Nhập các thành phần từ ../core/CoSoDuLieu.js.
import { $, esc, Util, UI } from "../views/GiaoDienChung.js"; // Nhập các thành phần từ ../views/GiaoDienChung.js.
import { SortUI } from "../views/HienThiSapXep.js"; // Nhập các thành phần từ ../views/HienThiSapXep.js.
'use strict'; // Thực hiện câu lệnh.
/**
 * Quản lý mượn trả (frmMuonTra + PhieuMuonDAL).
 * Quy tắc tồn kho giống bản C#:
 *  - Phiếu "đang giữ sách" = mọi trạng thái khác "Đã trả" (Đang mượn, Trễ hạn).
 *  - Thêm phiếu đang giữ sách  -> trừ 1 vào kho (phải còn hàng).
 *  - Sửa: đổi sách / từ Đã trả -> đang giữ => trừ sách mới;
 *         đổi sách / từ đang giữ -> Đã trả => hoàn sách cũ.
 *  - Xóa phiếu đang giữ sách -> hoàn 1 vào kho.
 */
export const MuonTra = (() => {
  const DA_TRA = 'Đã trả'; // Khai báo DA_TRA và gán giá trị ban đầu.
  const MSG_FK = 'Dữ liệu không hợp lệ: Mã đọc giả, Mã nhân viên hoặc Mã sách không tồn tại!'; // Khai báo MSG_FK và gán giá trị ban đầu.
  let selected = null; // Khai báo selected và gán giá trị ban đầu.
  let f; // Khai báo f.
  let loc = { kw: '', tu: '', den: '' }; // Khai báo loc và gán giá trị ban đầu.

  // Sắp xếp: mặc định theo mã phiếu tăng dần. Ngày trả còn trống luôn nằm cuối.
  const sortSt = { key: 'ma', dir: 'asc' }; // Khai báo sortSt và gán giá trị ban đầu.
  const COLS = {
    ma: { label: 'Mã phiếu', type: 'text', get: (p) => p.ma },
    dg: { label: 'Mã ĐG', type: 'text', get: (p) => p.dg },
    nv: { label: 'Mã NV', type: 'text', get: (p) => p.nv },
    sach: { label: 'Mã sách', type: 'text', get: (p) => p.sach },
    ngayMuon: { label: 'Ngày mượn', type: 'date', get: (p) => p.ngayMuon },
    han: { label: 'Hạn trả', type: 'date', get: (p) => p.han },
    ngayTra: { label: 'Ngày trả TT', type: 'date', get: (p) => p.ngayTra },
    tt: { label: 'Trạng thái', type: 'text', get: (p) => p.tt }
  }; // Khai báo COLS và gán giá trị ban đầu.

  const dangGiu = (tt) => tt !== DA_TRA && tt !== 'Da tra'; // Nhận diện phiếu chưa trả.

  function capNhatLuaChon() {
    for (const id of ['mpSua','mpXoa']) {
      const button = $('#' + id); if (button) button.disabled = !selected; // Chỉ sửa, xóa khi đã chọn.
    }
  }
  function init() {
    capNhatLuaChon(); // Đặt trạng thái nút ban đầu.
    f = {
      ma: $('#mpMa'), dg: $('#mpDg'), nv: $('#mpNv'), sach: $('#mpSach'),
      ngayMuon: $('#mpNgayMuon'), han: $('#mpHan'), tt: $('#mpTt'),
      ngayTra: $('#mpNgayTra'), ghiChu: $('#mpGhiChu')
    }; // Gán giá trị bên phải cho f.
    $('#mpThem').onclick = () => { const l = kiemTra(); if (l) return UI.toast(l, 'warn'); thucHienThem(); }; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#mpSua').onclick = btnSua; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#mpXoa').onclick = xoa; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#mpLuu').onclick = luu; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#mpHuy').onclick = lamMoi; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#mpLoc').onclick = apDungLoc; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#mpBoLoc').onclick = () => { $('#mpTim').value = $('#mpTu').value = $('#mpDen').value = ''; apDungLoc(); }; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#mpTim').addEventListener('keydown', (e) => { if (e.key === 'Enter') apDungLoc(); }); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
    SortUI.mount({ host: $('#mpSort'), table: $('#mpTable'), cols: COLS, state: sortSt, onChange: render }); // Gắn điều khiển sắp xếp với bảng.
    f.tt.addEventListener('change', capNhatNgayTra); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
    f.ngayMuon.addEventListener('change', () => {
      // Hạn trả không được nhỏ hơn ngày mượn
      if (!f.ngayMuon.value) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
      f.han.min = f.ngayMuon.value; // Gán giá trị bên phải cho f.han.min.
      if (f.han.value < f.ngayMuon.value) f.han.value = Util.addDays(f.ngayMuon.value, 7); // Kiểm tra điều kiện để chọn nhánh xử lý.
    }); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
    $('#mpBody').addEventListener('click', (e) => {
      const tr = e.target.closest('tr[data-id]'); // Khai báo tr và gán giá trị ban đầu.
      if (tr) chon(tr.dataset.id); // Kiểm tra điều kiện để chọn nhánh xử lý.
    }); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
  } // Gắn sự kiện và chuẩn bị màn hình.

  function capNhatNgayTra() {
    const daTra = f.tt.value === DA_TRA; // Khai báo daTra và gán giá trị ban đầu.
    f.ngayTra.disabled = !daTra; // Gán giá trị bên phải cho f.ngayTra.disabled.
    if (daTra && !f.ngayTra.value) f.ngayTra.value = Util.today(); // Kiểm tra điều kiện để chọn nhánh xử lý.
  } // Bật hoặc tắt ô ngày trả theo trạng thái.

  function lamMoi() {
    selected = null;
    capNhatLuaChon(); // Xóa trạng thái lựa chọn.
    f.ma.value = f.dg.value = f.nv.value = f.sach.value = f.ghiChu.value = ''; // Cập nhật giá trị ô nhập f.ma.
    f.ma.readOnly = false; // Gán giá trị bên phải cho f.ma.readOnly.
    f.ngayMuon.value = Util.today(); // Cập nhật giá trị ô nhập f.ngayMuon.
    f.han.min = f.ngayMuon.value; // Gán giá trị bên phải cho f.han.min.
    f.han.value = Util.addDays(f.ngayMuon.value, 7); // Cập nhật giá trị ô nhập f.han.
    f.ngayTra.value = Util.today(); // Cập nhật giá trị ô nhập f.ngayTra.
    f.tt.selectedIndex = 0; // Gán giá trị bên phải cho f.tt.selectedIndex.
    capNhatNgayTra(); // Gọi capNhatNgayTra với các tham số.
    UI.highlight($('#mpBody'), null); // Đánh dấu dòng đang chọn.
    f.ma.focus(); // Gọi f.ma.focus với các tham số.
  } // Đặt lại biểu mẫu để nhập dữ liệu.

  function chon(ma) {
    const p = DB.find('phieuMuon', ma); // Khai báo p và gán giá trị ban đầu.
    if (!p) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    selected = ma;
    capNhatLuaChon(); // Hiện dòng vừa chọn.
    f.ma.value = p.ma; f.dg.value = p.dg; f.nv.value = p.nv; f.sach.value = p.sach; // Cập nhật giá trị ô nhập f.sach.
    f.ngayMuon.value = p.ngayMuon; f.han.min = p.ngayMuon; f.han.value = p.han; // Cập nhật giá trị ô nhập f.han.
    f.tt.value = p.tt; f.ghiChu.value = p.ghiChu || ''; // Cập nhật giá trị ô nhập f.ghiChu.
    f.ngayTra.value = p.ngayTra || Util.today(); // Cập nhật giá trị ô nhập f.ngayTra.
    f.ma.readOnly = true; // Gán giá trị bên phải cho f.ma.readOnly.
    capNhatNgayTra(); // Gọi capNhatNgayTra với các tham số.
    UI.highlight($('#mpBody'), ma); // Đánh dấu dòng đang chọn.
  } // Đưa bản ghi được chọn vào biểu mẫu.

  /** Giống ValidateInput(): trả về thông báo lỗi hoặc null */
  /** Kiểm tra các trường và thứ tự ngày trước khi gửi phiếu. */
  function kiemTra() {
    if (Util.blank(f.ma.value)) return 'Vui lòng nhập Mã phiếu!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    if (Util.blank(f.dg.value)) return 'Vui lòng nhập Mã đọc giả!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    if (Util.blank(f.nv.value)) return 'Vui lòng nhập Mã nhân viên!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    if (Util.blank(f.sach.value)) return 'Vui lòng nhập Mã sách!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    if (Util.blank(f.tt.value)) return 'Vui lòng chọn Trạng thái!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    if (Util.blank(f.ngayMuon.value)) return 'Vui lòng chọn Ngày mượn!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    if (Util.blank(f.han.value)) return 'Vui lòng chọn Hạn trả!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    if (f.han.value < f.ngayMuon.value) return 'Hạn trả phải sau hoặc bằng Ngày mượn!'; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (f.tt.value === DA_TRA) { // Mở nhánh khi điều kiện đúng.
      if (Util.blank(f.ngayTra.value)) return 'Vui lòng chọn Ngày trả thực tế!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
      if (f.ngayTra.value < f.ngayMuon.value) return 'Ngày trả thực tế không được trước Ngày mượn!'; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    } // Kiểm tra điều kiện để chọn nhánh xử lý.
    return null; // Trả null để báo không có lỗi hoặc không có kết quả, tùy phương thức.
  } // Kiểm tra dữ liệu biểu mẫu.

  function layForm() {
    const tt = f.tt.value; // Khai báo tt và gán giá trị ban đầu.
    return {
      ma: f.ma.value.trim(), dg: f.dg.value.trim(), nv: f.nv.value.trim(), sach: f.sach.value.trim(),
      ngayMuon: f.ngayMuon.value, han: f.han.value,
      ngayTra: tt === DA_TRA ? f.ngayTra.value : null, // chỉ có giá trị khi đã trả
      tt, ghiChu: f.ghiChu.value.trim()
    }; // Trả kết quả về nơi gọi hàm.
  } // Tạo đối tượng dữ liệu từ các ô nhập.

  /** Mã đọc giả / nhân viên / sách phải tồn tại (khóa ngoại) */
  const khoaNgoaiHopLe = (p) =>
    DB.find('docGia', p.dg) && DB.find('nhanVien', p.nv) && DB.find('sach', p.sach); // Khai báo khoaNgoaiHopLe và gán giá trị ban đầu.

  /** Gửi phiếu từ biểu mẫu cho dịch vụ, báo kết quả rồi làm mới bảng. */
  function thucHienThem() {
    const error = borrowService.add(layForm()); // Khai báo error và gán giá trị ban đầu.
    if (error) return UI.toast(error, 'warn'); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    UI.toast('Tạo phiếu mượn thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Gửi phiếu mới và cập nhật bảng.

  function btnSua() {
    if (Util.blank(f.ma.value)) return UI.toast('Vui lòng chọn phiếu mượn cần sửa từ danh sách!', 'warn'); // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    const l = kiemTra(); if (l) return UI.toast(l, 'warn'); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    thucHienSua(); // Gọi thucHienSua với các tham số.
  } // Xử lý phần btnSua.

  /** Gửi phiếu đã sửa cho dịch vụ để cập nhật phiếu và tồn kho. */
  function thucHienSua() {
    const error = borrowService.update(layForm()); // Khai báo error và gán giá trị ban đầu.
    if (error) return UI.toast(error, 'warn'); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    UI.toast('Cập nhật phiếu mượn thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Gửi phiếu sửa và cập nhật bảng.

  async function xoa() {
    const ma = f.ma.value.trim(); // Khai báo ma và gán giá trị ban đầu.
    if (!ma) return UI.toast('Vui lòng chọn phiếu mượn cần xóa từ danh sách!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Vui lòng chọn phiếu mượn cần xóa từ danh sách!” và dừng thao tác.
    if (!(await UI.confirm('Bạn có chắc muốn xóa phiếu mượn này?'))) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const cu = DB.find('phieuMuon', ma); // Khai báo cu và gán giá trị ban đầu.
    if (!cu) return UI.toast('Không tìm thấy phiếu mượn cần xóa!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Không tìm thấy phiếu mượn cần xóa!” và dừng thao tác.
    borrowService.remove(ma); // Yêu cầu xóa phiếu và hoàn tồn nếu cần.
    UI.toast('Xóa thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Xác nhận và yêu cầu xóa bản ghi.

  /** Nút Lưu: tự nhận biết Thêm mới hay Cập nhật */
  function luu() {
    const l = kiemTra(); if (l) return UI.toast(l, 'warn'); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (DB.find('phieuMuon', f.ma.value.trim())) thucHienSua(); else thucHienThem(); // Kiểm tra điều kiện để chọn nhánh xử lý.
  } // Chọn thêm hoặc sửa phiếu theo mã.

  function apDungLoc() {
    loc = { kw: $('#mpTim').value.trim(), tu: $('#mpTu').value, den: $('#mpDen').value }; // Gán giá trị bên phải cho loc.
    render(); // Gọi render để vẽ lại giao diện.
  } // Cập nhật điều kiện lọc.

  const quaHan = (p) => dangGiu(p.tt) && p.han < Util.today(); // Khai báo quaHan và gán giá trị ban đầu.

  function badge(p) {
    const tt = quaHan(p) ? 'Trễ hạn' : p.tt; // Hiện trạng thái theo hạn trả.
    const cls = tt === DA_TRA ? 'ok' : tt === 'Trễ hạn' ? 'bad' : 'info'; // Khai báo cls và gán giá trị ban đầu.
    return `<span class="badge ${cls}">${esc(tt)}</span>`; // Trả kết quả về nơi gọi hàm.
  } // Xử lý phần badge.

  function render() {
    if (!f) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const ds = DB.data.phieuMuon.filter((p) => {
      if (loc.kw && !(Util.contains(p.ma, loc.kw) || Util.contains(p.dg, loc.kw) ||
                      Util.contains(p.nv, loc.kw) || Util.contains(quaHan(p) ? 'Trễ hạn' : p.tt, loc.kw))) return false; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
      if (loc.tu && p.ngayMuon < loc.tu) return false; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
      if (loc.den && p.ngayMuon > loc.den) return false; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
      return true; // Trả kết quả về nơi gọi hàm.
    }); // Khai báo ds và gán giá trị ban đầu.
    SortUI.sort(ds, sortSt, COLS); // Sắp xếp danh sách theo cột đang chọn.
    AdminView.borrows(ds, selected, quaHan, badge); // Gọi AdminView.borrows với các tham số.
  } // Lọc, sắp xếp và hiển thị dữ liệu.

  /** Gợi ý mã đọc giả / nhân viên / sách trong các ô nhập */
  function loadGoiY() {
    $('#dlDocGia').innerHTML = DB.data.docGia.map((d) => `<option value="${esc(d.ma)}">${esc(d.ten)}</option>`).join(''); // Cập nhật nội dung HTML của .
    $('#dlNhanVien').innerHTML = DB.data.nhanVien.map((n) => `<option value="${esc(n.ma)}">${esc(n.ten)}</option>`).join(''); // Cập nhật nội dung HTML của .
    $('#dlSach').innerHTML = DB.data.sach.map((s) => `<option value="${esc(s.ma)}">${esc(s.ten)} (còn ${s.sl})</option>`).join(''); // Cập nhật nội dung HTML của .
  } // Nạp gợi ý mã cho phiếu mượn.

  function show() {
    loadGoiY(); // Gọi loadGoiY với các tham số.
    if (!f.ngayMuon.value) lamMoi(); // Kiểm tra điều kiện để chọn nhánh xử lý.
    render(); // Gọi render để vẽ lại giao diện.
  } // Hiển thị trang và nạp dữ liệu cần dùng.

  return { init, render: show, quaHan }; // Trả kết quả về nơi gọi hàm.
})(); // Khai báo MuonTra và gán giá trị ban đầu.
