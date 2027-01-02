// Mượn trả
import { DB, phieuDangMuon } from '../du-lieu/db.js';
import { AdminView, $, esc, Util, UI } from '../giao-dien/giao-dien.js';
import { SortUI } from '../giao-dien/sap-xep.js';

// Mượn trả — JavaScript thuần.

// Mượn trả
const borrowService = { // Tạo nhóm giá trị borrowService.
  /** Nhận phiếu và trả kết quả kiểm tra mã đọc giả, nhân viên, sách. */
  validReferences(p) { return !!(DB.find('docGia', p.dg) && DB.find('nhanVien', p.nv) && DB.find('sach', p.sach)); }, // Trả true khi cả ba mã trong p tìm được bản ghi đọc giả, nhân viên và sách. Dấu !! chuyển kết quả thành boolean.
  /** Nhận phiếu, kiểm tra mã và liên kết, trừ tồn kho nếu đang giữ sách. Trả lỗi hoặc null khi lưu thành công. */
  add(p) {
    if (DB.find('phieuMuon', p.ma)) return 'Mã phiếu này đã tồn tại!'; // Tìm mã phiếu trùng. Nếu đã có, trả lỗi ngay để không thêm bản ghi thứ hai.
    if (!this.validReferences(p)) return 'Mã đọc giả, nhân viên hoặc sách không tồn tại!'; // Dừng nếu thiếu mã đọc giả, nhân viên hoặc sách.
    const loan = Object.assign({}, p); // Sao chép dữ liệu phiếu để lưu.
    if (phieuDangMuon(loan) && !DB.capNhatSoLuong(p.sach, -1)) return 'Sách đã hết trong kho!'; // Nếu phiếu giữ sách, trừ một đơn vị tồn. Nếu trừ thất bại, trả lỗi trước khi thêm phiếu.
    DB.data.phieuMuon.push(loan); DB.save(); return null; // Đưa loan vào mảng phiếu, gọi DB.save rồi trả null cho controller.
  }, // Kết thúc thao tác và trả kết quả.
  /** Nhận phiếu sửa, so sánh trạng thái và sách cũ với mới để điều chỉnh kho. Trả lỗi hoặc null. */
  update(p) {
    const old = DB.find('phieuMuon', p.ma); // Lấy bản ghi cũ để kiểm tra và đối chiếu. Trong update dùng p.ma, trong remove dùng id.
    if (!old) return 'Không tìm thấy phiếu mượn!'; // Khi không có phiếu cũ, dừng trước khi điều chỉnh tồn. Kiểu kết quả lỗi phụ thuộc phương thức đang chạy.
    if (!this.validReferences(p)) return 'Mã đọc giả, nhân viên hoặc sách không tồn tại!'; // Dừng nếu thiếu mã đọc giả, nhân viên hoặc sách.
    const wasOpen = phieuDangMuon(old), isOpen = phieuDangMuon(p); // Kiểm tra phiếu cũ và mới còn giữ sách hay không.
    const changed = old.sach !== p.sach; // So sánh mã sách cũ và mới. changed cho biết cần chuyển tồn giữa hai sách.
    if (isOpen && (changed || !wasOpen) && !DB.capNhatSoLuong(p.sach, -1)) return 'Sách đã hết trong kho!'; // Trừ sách mới nếu phiếu mới giữ sách và trước đó chưa giữ sách hoặc đã đổi sách. Nếu không đủ tồn, dừng.
    if (wasOpen && (changed || !isOpen)) DB.capNhatSoLuong(old.sach, 1); // Hoàn một cuốn sách cũ nếu trước đó đang giữ và nay trả hoặc đổi sách.
    Object.assign(old, p); DB.save(); return null; // Gán các trường mới vào phiếu cũ, lưu cả phiếu và tồn rồi trả null.
  }, // Kết thúc thao tác và trả kết quả.
  /** Nhận mã phiếu, hoàn kho nếu đang giữ sách và xóa phiếu. Trả kết quả dạng boolean. */
  remove(id) {
    const old = DB.find('phieuMuon', id); // Lấy bản ghi cũ để kiểm tra và đối chiếu. Trong update dùng p.ma, trong remove dùng id.
    if (!old) return false; // Khi không có phiếu cũ, dừng trước khi điều chỉnh tồn. Kiểu kết quả lỗi phụ thuộc phương thức đang chạy.
    if (phieuDangMuon(old)) DB.capNhatSoLuong(old.sach, 1); // Khi xóa phiếu đang giữ sách, hoàn một cuốn trước khi xóa phiếu.
    DB.data.phieuMuon = DB.data.phieuMuon.filter(function (p) { return p.ma !== id; }); DB.save(); return true; // Lọc bỏ phiếu có mã id, lưu mảng còn lại và trả true.
  }, // Xóa bản ghi khi điều kiện cho phép.
};

// Biểu mẫu mượn trả
'use strict'; // Thực hiện câu lệnh.
/**
 * Điều khiển biểu mẫu và danh sách mượn trả.
 * Quy tắc tồn kho giống bản C#:
 *  - Phiếu "đang giữ sách" = mọi trạng thái khác "Đã trả" (Đang mượn, Trễ hạn).
 *  - Thêm phiếu đang giữ sách  -> trừ 1 vào kho (phải còn hàng).
 *  - Sửa: đổi sách / từ Đã trả -> đang giữ => trừ sách mới;
 *         đổi sách / từ đang giữ -> Đã trả => hoàn sách cũ.
 *  - Xóa phiếu đang giữ sách -> hoàn 1 vào kho.
 */
const MuonTra = (function () {
  const DA_TRA = 'Đã trả'; // Gán giá trị ban đầu cho DA_TRA.
  const MSG_FK = 'Dữ liệu không hợp lệ: Mã đọc giả, Mã nhân viên hoặc Mã sách không tồn tại!'; // Gán giá trị ban đầu cho MSG_FK.
  let selected = null; // Gán giá trị ban đầu cho selected.
  let f; // Khai báo f.
  let loc = { kw: '', tu: '', den: '' }; // Tạo nhóm giá trị loc.

  // Sắp xếp: mặc định theo mã phiếu tăng dần. Ngày trả còn trống luôn nằm cuối.
  const sortSt = { key: 'ma', dir: 'asc' }; // Tạo nhóm giá trị sortSt.
  const COLS = { // Khai báo các cột được phép sắp xếp.
    ma: { label: 'Mã phiếu', type: 'text', get: function (p) { return p.ma; } },
    dg: { label: 'Mã ĐG', type: 'text', get: function (p) { return p.dg; } },
    nv: { label: 'Mã NV', type: 'text', get: function (p) { return p.nv; } },
    sach: { label: 'Mã sách', type: 'text', get: function (p) { return p.sach; } },
    ngayMuon: { label: 'Ngày mượn', type: 'date', get: function (p) { return p.ngayMuon; } },
    han: { label: 'Hạn trả', type: 'date', get: function (p) { return p.han; } },
    ngayTra: { label: 'Ngày trả TT', type: 'date', get: function (p) { return p.ngayTra; } },
    tt: { label: 'Trạng thái', type: 'text', get: function (p) { return p.tt; } }
  };

  const dangGiu = function (tt) { return tt !== DA_TRA && tt !== 'Da tra'; }; // Nhận diện phiếu chưa trả.

  function capNhatLuaChon() { // Bật nút sửa, xóa theo dòng đã chọn.
    for (const id of ['mpSua','mpXoa']) { // Duyệt từng phần tử trong danh sách.
      const button = $('#' + id); if (button) button.disabled = !selected; // Chỉ sửa, xóa khi đã chọn.
    }
  }
  function init() { // Gắn sự kiện và chuẩn bị màn hình.
    capNhatLuaChon(); // Đặt trạng thái nút ban đầu.
    f = {
      ma: $('#mpMa'), dg: $('#mpDg'), nv: $('#mpNv'), sach: $('#mpSach'),
      ngayMuon: $('#mpNgayMuon'), han: $('#mpHan'), tt: $('#mpTt'),
      ngayTra: $('#mpNgayTra'), ghiChu: $('#mpGhiChu')
    };
    $('#mpThem').onclick = function () { const l = kiemTra(); if (l) return UI.toast(l, 'warn'); thucHienThem(); }; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#mpSua').onclick = btnSua; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#mpXoa').onclick = xoa; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#mpLuu').onclick = luu; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#mpHuy').onclick = lamMoi; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#mpLoc').onclick = apDungLoc; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#mpBoLoc').onclick = function () { $('#mpTim').value = $('#mpTu').value = $('#mpDen').value = ''; apDungLoc(); }; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#mpTim').addEventListener('keydown', function (e) { if (e.key === 'Enter') apDungLoc(); }); // Gắn hàm xử lý sự kiện.
    SortUI.mount({ host: $('#mpSort'), table: $('#mpTable'), cols: COLS, state: sortSt, onChange: render }); // Gắn điều khiển sắp xếp với bảng.
    f.tt.addEventListener('change', capNhatNgayTra); // Gắn hàm xử lý sự kiện.
    f.ngayMuon.addEventListener('change', function () {
      // Hạn trả không được nhỏ hơn ngày mượn
      if (!f.ngayMuon.value) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
      f.han.min = f.ngayMuon.value; // Cập nhật min của han của các ô nhập.
      if (f.han.value < f.ngayMuon.value) f.han.value = Util.addDays(f.ngayMuon.value, 7); // Nếu giá trị ô nhập của han của các ô nhập nhỏ hơn giá trị ô nhập của ngayMuon của các ô nhập thì xử lý nhánh này.
    });
    $('#mpBody').addEventListener('click', function (e) {
      const tr = e.target.closest('tr[data-id]'); // Gọi e.target.closest; lưu vào tr.
      if (tr) chon(tr.dataset.id); // Chọn dòng nếu tìm thấy dòng được bấm.
    });
  } // Gắn sự kiện và chuẩn bị màn hình.

  function capNhatNgayTra() { // Bật ô ngày trả theo trạng thái phiếu.
    const daTra = f.tt.value === DA_TRA; // Gán giá trị ban đầu cho daTra.
    f.ngayTra.disabled = !daTra; // Cập nhật trạng thái vô hiệu hóa của ngayTra của các ô nhập.
    if (daTra && !f.ngayTra.value) f.ngayTra.value = Util.today(); // Nếu daTra và không có giá trị ô nhập của ngayTra của các ô nhập thì xử lý nhánh này.
  } // Bật hoặc tắt ô ngày trả theo trạng thái.

  function lamMoi() { // Xóa lựa chọn và đặt lại biểu mẫu.
    selected = null; // Cập nhật dòng đã chọn.
    capNhatLuaChon(); // Xóa trạng thái lựa chọn.
    f.ma.value = f.dg.value = f.nv.value = f.sach.value = f.ghiChu.value = ''; // Cập nhật giá trị ô nhập f.ma.
    f.ma.readOnly = false; // Cập nhật readOnly của mã của các ô nhập.
    f.ngayMuon.value = Util.today(); // Cập nhật giá trị ô nhập f.ngayMuon.
    f.han.min = f.ngayMuon.value; // Cập nhật min của han của các ô nhập.
    f.han.value = Util.addDays(f.ngayMuon.value, 7); // Cập nhật giá trị ô nhập f.han.
    f.ngayTra.value = Util.today(); // Cập nhật giá trị ô nhập f.ngayTra.
    f.tt.selectedIndex = 0; // Cập nhật selectedIndex của tt của các ô nhập.
    capNhatNgayTra(); // Gọi capNhatNgayTra.
    UI.highlight($('#mpBody'), null); // Đánh dấu dòng đang chọn.
    f.ma.focus(); // Đưa con trỏ vào ô của f.
  } // Đặt lại biểu mẫu để nhập dữ liệu.

  function chon(ma) { // Đưa dòng đã chọn vào biểu mẫu.
    const p = DB.find('phieuMuon', ma); // Tìm bản ghi theo mã; lưu vào p.
    if (!p) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    selected = ma; // Cập nhật dòng đã chọn.
    capNhatLuaChon(); // Hiện dòng vừa chọn.
    f.ma.value = p.ma; f.dg.value = p.dg; f.nv.value = p.nv; f.sach.value = p.sach; // Cập nhật giá trị ô nhập f.sach.
    f.ngayMuon.value = p.ngayMuon; f.han.min = p.ngayMuon; f.han.value = p.han; // Cập nhật giá trị ô nhập f.han.
    f.tt.value = p.tt; f.ghiChu.value = p.ghiChu || ''; // Cập nhật giá trị ô nhập f.ghiChu.
    f.ngayTra.value = p.ngayTra || Util.today(); // Cập nhật giá trị ô nhập f.ngayTra.
    f.ma.readOnly = true; // Cập nhật readOnly của mã của các ô nhập.
    capNhatNgayTra(); // Gọi capNhatNgayTra.
    UI.highlight($('#mpBody'), ma); // Đánh dấu dòng đang chọn.
  } // Đưa bản ghi được chọn vào biểu mẫu.

  /** Giống ValidateInput(): trả về thông báo lỗi hoặc null */
  /** Kiểm tra các trường và thứ tự ngày trước khi gửi phiếu. */
  function kiemTra() { // Kiểm tra dữ liệu nhập.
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
    }
    return null; // Trả null để báo không có lỗi hoặc không có kết quả, tùy phương thức.
  } // Kiểm tra dữ liệu biểu mẫu.

  function layForm() { // Đọc dữ liệu từ các ô nhập.
    const tt = f.tt.value; // Gán giá trị ban đầu cho tt.
    return {
      ma: f.ma.value.trim(), dg: f.dg.value.trim(), nv: f.nv.value.trim(), sach: f.sach.value.trim(),
      ngayMuon: f.ngayMuon.value, han: f.han.value,
      ngayTra: tt === DA_TRA ? f.ngayTra.value : null, // chỉ có giá trị khi đã trả
      tt, ghiChu: f.ghiChu.value.trim()
    };
  } // Tạo đối tượng dữ liệu từ các ô nhập.

  /** Mã đọc giả / nhân viên / sách phải tồn tại (khóa ngoại) */
  const khoaNgoaiHopLe = function (p) { return DB.find('docGia', p.dg) && DB.find('nhanVien', p.nv) && DB.find('sach', p.sach); };

  /** Gửi phiếu từ biểu mẫu cho dịch vụ, báo kết quả rồi làm mới bảng. */
  function thucHienThem() { // Khai báo hàm thucHienThem.
    const error = borrowService.add(layForm()); // Gọi borrowService.add; lưu vào error.
    if (error) return UI.toast(error, 'warn'); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    UI.toast('Tạo phiếu mượn thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Gửi phiếu mới và cập nhật bảng.

  function btnSua() { // Khai báo hàm btnSua.
    if (Util.blank(f.ma.value)) return UI.toast('Vui lòng chọn phiếu mượn cần sửa từ danh sách!', 'warn'); // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    const l = kiemTra(); if (l) return UI.toast(l, 'warn'); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    thucHienSua(); // Gọi thucHienSua.
  }

  /** Gửi phiếu đã sửa cho dịch vụ để cập nhật phiếu và tồn kho. */
  function thucHienSua() { // Khai báo hàm thucHienSua.
    const error = borrowService.update(layForm()); // Gọi borrowService.update; lưu vào error.
    if (error) return UI.toast(error, 'warn'); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    UI.toast('Cập nhật phiếu mượn thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Gửi phiếu sửa và cập nhật bảng.

  async function xoa() { // Xác nhận và xóa bản ghi.
    const ma = f.ma.value.trim(); // Bỏ khoảng trắng đầu cuối của f; lưu vào ma.
    if (!ma) return UI.toast('Vui lòng chọn phiếu mượn cần xóa từ danh sách!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Vui lòng chọn phiếu mượn cần xóa từ danh sách!” và dừng thao tác.
    if (!(await UI.confirm('Bạn có chắc muốn xóa phiếu mượn này?'))) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const cu = DB.find('phieuMuon', ma); // Tìm bản ghi theo mã; lưu vào cu.
    if (!cu) return UI.toast('Không tìm thấy phiếu mượn cần xóa!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Không tìm thấy phiếu mượn cần xóa!” và dừng thao tác.
    borrowService.remove(ma); // Yêu cầu xóa phiếu và hoàn tồn nếu cần.
    UI.toast('Xóa thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Xác nhận và yêu cầu xóa bản ghi.

  /** Nút Lưu: tự nhận biết Thêm mới hay Cập nhật */
  function luu() { // Chọn thao tác thêm hoặc sửa.
    const l = kiemTra(); if (l) return UI.toast(l, 'warn'); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (DB.find('phieuMuon', f.ma.value.trim())) thucHienSua(); else thucHienThem(); // Nếu Tìm bản ghi theo mã thì xử lý nhánh này.
  } // Chọn thêm hoặc sửa phiếu theo mã.

  function apDungLoc() { // Đọc điều kiện lọc và vẽ lại bảng.
    loc = { kw: $('#mpTim').value.trim(), tu: $('#mpTu').value, den: $('#mpDen').value }; // Cập nhật loc.
    render(); // Gọi render để vẽ lại giao diện.
  } // Cập nhật điều kiện lọc.

  const quaHan = function (p) { return dangGiu(p.tt) && p.han < Util.today(); }; // Khai báo hàm quaHan.

  function badge(p) { // Khai báo hàm badge.
    const tt = quaHan(p) ? 'Trễ hạn' : p.tt; // Hiện trạng thái theo hạn trả.
    const cls = tt === DA_TRA ? 'ok' : tt === 'Trễ hạn' ? 'bad' : 'info'; // Gán giá trị ban đầu cho cls.
    return `<span class="badge ${cls}">${esc(tt)}</span>`; // Trả về kết quả xử lý.
  }

  function render() { // Lọc và hiển thị danh sách.
    if (!f) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const ds = DB.data.phieuMuon.filter(function (p) {
      if (loc.kw && !(Util.contains(p.ma, loc.kw) || Util.contains(p.dg, loc.kw) ||
                      Util.contains(p.nv, loc.kw) || Util.contains(quaHan(p) ? 'Trễ hạn' : p.tt, loc.kw))) return false; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
      if (loc.tu && p.ngayMuon < loc.tu) return false; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
      if (loc.den && p.ngayMuon > loc.den) return false; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
      return true; // Trả về true.
    });
    SortUI.sort(ds, sortSt, COLS); // Sắp xếp danh sách theo cột đang chọn.
    AdminView.borrows(ds, selected, quaHan, badge); // Gọi AdminView.borrows.
  } // Lọc, sắp xếp và hiển thị dữ liệu.

  /** Gợi ý mã đọc giả / nhân viên / sách trong các ô nhập */
  function loadGoiY() { // Nạp gợi ý mã cho phiếu mượn.
    $('#dlDocGia').innerHTML = DB.data.docGia.map(function (d) { return `<option value="${esc(d.ma)}">${esc(d.ten)}</option>`; }).join(''); // Cập nhật nội dung HTML của .
    $('#dlNhanVien').innerHTML = DB.data.nhanVien.map(function (n) { return `<option value="${esc(n.ma)}">${esc(n.ten)}</option>`; }).join(''); // Cập nhật nội dung HTML của .
    $('#dlSach').innerHTML = DB.data.sach.map(function (s) { return `<option value="${esc(s.ma)}">${esc(s.ten)} (còn ${s.sl})</option>`; }).join(''); // Cập nhật nội dung HTML của .
  } // Nạp gợi ý mã cho phiếu mượn.

  function show() { // Nạp dữ liệu và hiển thị trang.
    loadGoiY(); // Gọi loadGoiY.
    if (!f.ngayMuon.value) lamMoi(); // Nếu không có giá trị ô nhập của ngayMuon của các ô nhập thì xử lý nhánh này.
    render(); // Gọi render để vẽ lại giao diện.
  } // Hiển thị trang và nạp dữ liệu cần dùng.

  return { init, render: show, quaHan }; // Trả về kết quả xử lý.
})();

export { borrowService, MuonTra };
