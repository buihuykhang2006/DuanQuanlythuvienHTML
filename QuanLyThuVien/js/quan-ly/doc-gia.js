// Đọc giả
import { DB } from '../du-lieu/db.js';
import { AdminView, $, esc, Util, UI } from '../giao-dien/giao-dien.js';
import { SortUI } from '../giao-dien/sap-xep.js';

// Quản lý đọc giả — JavaScript thuần.

// Quản lý đọc giả
const readerService = { // Tạo nhóm giá trị readerService.
  /** Nhận hồ sơ đọc giả và lưu vào danh sách. */
  add(data) {
    DB.data.docGia.push(Object.assign({}, data)); // Thêm bản sao hồ sơ vào danh sách đọc giả.
    DB.save(); // Gọi DB.save để lưu dữ liệu.
  }, // Thêm hồ sơ và lưu dữ liệu.
  /** Nhận hồ sơ có mã, cập nhật bản ghi và trả kết quả dạng boolean. */
  update(data) {
    const reader = DB.find('docGia', data.ma); // Tìm bản ghi theo mã; lưu vào reader.
    if (!reader) return false; // Nếu không có đọc giả, kết thúc nhánh này.
    Object.assign(reader, data); // Gọi Object.assign để gán thuộc tính.
    DB.save(); // Gọi DB.save để lưu dữ liệu.
    return true; // Trả về true.
  }, // Tìm hồ sơ theo mã, trả false nếu thiếu, gán dữ liệu mới và lưu.
  /** Nhận mã đọc giả, kiểm tra phiếu liên quan trước khi xóa và trả kết quả dạng boolean. */
  remove(id) {
    if (DB.docGiaCoPhieu(id)) return false; // Nếu Gọi DB.docGiaCoPhieu, kết thúc nhánh này.
    DB.data.docGia = DB.data.docGia.filter(function (r) { return r.ma !== id; }); // Cập nhật docGia của dữ liệu của DB.
    DB.save(); // Gọi DB.save để lưu dữ liệu.
    return true; // Trả về true.
  }, // Nếu còn phiếu tham chiếu thì trả false. Nếu không, lọc bỏ hồ sơ, lưu và trả true.
};

// Biểu mẫu đọc giả
'use strict'; // Thực hiện câu lệnh.
/** Điều khiển biểu mẫu và danh sách đọc giả. */
const DocGia = (function () {
  let selected = null; // mã đọc giả đang chọn
  let f; // Khai báo f.

  // Sắp xếp: mặc định theo mã tăng dần; bấm tiêu đề cột hoặc dùng ô chọn để đổi tiêu chí / chiều
  const sortSt = { key: 'ma', dir: 'asc' }; // Tạo nhóm giá trị sortSt.
  const COLS = { // Khai báo các cột được phép sắp xếp.
    ma: { label: 'Mã đọc giả', type: 'text', get: function (d) { return d.ma; } },
    ten: { label: 'Họ tên', type: 'text', get: function (d) { return d.ten; } },
    sdt: { label: 'Số điện thoại', type: 'text', get: function (d) { return d.sdt; } },
    ngay: { label: 'Ngày đăng ký', type: 'date', get: function (d) { return d.ngay; } }
  };

  function capNhatLuaChon() { // Bật nút sửa, xóa theo dòng đã chọn.
    for (const id of ['dgSua','dgXoa']) { // Duyệt từng phần tử trong danh sách.
      const button = $('#' + id); if (button) button.disabled = !selected; // Chỉ sửa, xóa khi đã chọn.
    }
  }
  function init() { // Gắn sự kiện và chuẩn bị màn hình.
    capNhatLuaChon(); // Đặt trạng thái nút ban đầu.
    f = { ma: $('#dgMa'), ten: $('#dgTen'), sdt: $('#dgSdt'), ngay: $('#dgNgay') }; // Cập nhật các ô nhập.
    $('#dgThem').onclick = them; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#dgSua').onclick = sua; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#dgXoa').onclick = xoa; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#dgMoi').onclick = lamMoi; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#dgTimBtn').onclick = render; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#dgTim').addEventListener('input', render); // Gắn hàm xử lý sự kiện.
    SortUI.mount({ host: $('#dgSort'), table: $('#dgTable'), cols: COLS, state: sortSt, onChange: render }); // Gắn điều khiển sắp xếp với bảng.
    $('#dgBody').addEventListener('click', function (e) {
      const tr = e.target.closest('tr[data-id]'); // Gọi e.target.closest; lưu vào tr.
      if (tr) chon(tr.dataset.id); // Chọn dòng nếu tìm thấy dòng được bấm.
    });
  } // Gắn sự kiện và chuẩn bị màn hình.

  function lamMoi() { // Xóa lựa chọn và đặt lại biểu mẫu.
    selected = null; // Cập nhật dòng đã chọn.
    capNhatLuaChon(); // Xóa trạng thái lựa chọn.
    f.ten.value = f.sdt.value = ''; // Cập nhật giá trị ô nhập f.ten.
    f.ma.value = DB.nextCode('docGia', 'DG', 2); // mã tự sinh theo thứ tự
    f.ma.readOnly = true; // Cập nhật readOnly của mã của các ô nhập.
    f.ngay.value = Util.today(); // Cập nhật giá trị ô nhập f.ngay.
    UI.highlight($('#dgBody'), null); // Đánh dấu dòng đang chọn.
    f.ten.focus(); // Đưa con trỏ vào ô của f.
  } // Đặt lại biểu mẫu để nhập dữ liệu.

  function chon(ma) { // Đưa dòng đã chọn vào biểu mẫu.
    const d = DB.find('docGia', ma); // Tìm bản ghi theo mã; lưu vào d.
    if (!d) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    selected = ma; // Cập nhật dòng đã chọn.
    capNhatLuaChon(); // Hiện dòng vừa chọn.
    f.ma.value = d.ma; f.ten.value = d.ten; f.sdt.value = d.sdt || ''; f.ngay.value = d.ngay || ''; // Cập nhật giá trị ô nhập f.ngay.
    f.ma.readOnly = true; // không cho sửa khóa chính
    UI.highlight($('#dgBody'), ma); // Đánh dấu dòng đang chọn.
  } // Đưa bản ghi được chọn vào biểu mẫu.

  /** Kiểm tra dữ liệu nhập; trả về chuỗi lỗi hoặc null */
  function kiemTra() { // Kiểm tra dữ liệu nhập.
    if (Util.blank(f.ma.value)) return 'Mã đọc giả không được để trống!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    if (Util.blank(f.ten.value)) return 'Họ tên không được để trống!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    const sdt = f.sdt.value.replace(/\s/g, ''); // Gọi f.sdt.value.replace; lưu vào sdt.
    if (sdt && !/^\d{8,15}$/.test(sdt)) return 'Số điện thoại chỉ gồm 8–15 chữ số!'; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (Util.blank(f.ngay.value)) return 'Vui lòng chọn ngày đăng ký!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    return null; // Trả null để báo không có lỗi hoặc không có kết quả, tùy phương thức.
  } // Kiểm tra dữ liệu biểu mẫu.

  function layForm() { // Đọc dữ liệu từ các ô nhập.
    return { ma: f.ma.value.trim(), ten: f.ten.value.trim(), sdt: f.sdt.value.trim(), ngay: f.ngay.value }; // Trả về kết quả xử lý.
  } // Tạo đối tượng dữ liệu từ các ô nhập.

  function them() { // Thêm bản ghi mới.
    const loi = kiemTra(); // Kiểm tra dữ liệu của dữ liệu; lưu vào loi.
    if (loi) return UI.toast(loi, 'warn'); // Hiện lỗi kiểm tra và dừng thao tác khi có lỗi.
    const d = layForm(); // Đọc biểu mẫu của dữ liệu; lưu vào d.
    if (selected) return UI.toast('Đang chọn một đọc giả có sẵn. Bấm "Làm mới" để thêm đọc giả mới!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Đang chọn một đọc giả có sẵn. Bấm "Làm mới" để thêm đọc giả mới!” và dừng thao tác.
    if (DB.find('docGia', d.ma)) return UI.toast('Mã đọc giả này đã tồn tại! Vui lòng nhập mã khác.', 'error'); // Khi điều kiện đúng, hiện thông báo “Mã đọc giả này đã tồn tại! Vui lòng nhập mã khác.” và dừng thao tác.
    const next = DB.nextCode('docGia', 'DG', 2); // Gọi DB.nextCode; lưu vào next.
    if (d.ma !== next) return UI.toast('Mã đọc giả phải theo thứ tự! Mã tiếp theo là ' + next + '.', 'warn'); // Khi điều kiện đúng, hiện thông báo “Mã đọc giả phải theo thứ tự! Mã tiếp theo là ” và dừng thao tác.
    readerService.add(d); // Thêm hồ sơ đọc giả.
    UI.toast('Thêm thành công!', 'success'); // Hiện thông báo cho người dùng.
    $('#dgTim').value = ''; // Bỏ từ khóa để thấy sách hoặc đọc giả vừa thêm.
    $('#dgBody')._page = 0; // Quay về trang đầu khi vẽ lại.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Đọc biểu mẫu, kiểm tra và thêm bản ghi.

  function sua() { // Lưu thay đổi của bản ghi.
    if (Util.blank(f.ma.value)) return UI.toast('Vui lòng chọn đọc giả cần sửa từ danh sách!', 'warn'); // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    const loi = kiemTra(); // Kiểm tra dữ liệu của dữ liệu; lưu vào loi.
    if (loi) return UI.toast(loi, 'warn'); // Hiện lỗi kiểm tra và dừng thao tác khi có lỗi.
    const d = layForm(); // Đọc biểu mẫu của dữ liệu; lưu vào d.
    const cu = DB.find('docGia', d.ma); // Tìm bản ghi theo mã; lưu vào cu.
    if (!cu) return UI.toast('Không tìm thấy đọc giả cần sửa!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Không tìm thấy đọc giả cần sửa!” và dừng thao tác.
    readerService.update(d); // Cập nhật hồ sơ đọc giả.
    UI.toast('Sửa thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Kiểm tra biểu mẫu rồi cập nhật bản ghi.

  async function xoa() { // Xác nhận và xóa bản ghi.
    const ma = f.ma.value.trim(); // Bỏ khoảng trắng đầu cuối của f; lưu vào ma.
    if (!ma) return UI.toast('Vui lòng chọn đọc giả cần xóa từ danh sách!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Vui lòng chọn đọc giả cần xóa từ danh sách!” và dừng thao tác.
    if (!DB.find('docGia', ma)) return UI.toast('Không tìm thấy đọc giả cần xóa!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Không tìm thấy đọc giả cần xóa!” và dừng thao tác.
    if (!(await UI.confirm('Bạn có chắc chắn muốn xóa đọc giả này không?'))) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (DB.docGiaCoPhieu(ma)) { // Mở nhánh khi điều kiện đúng.
      return UI.toast('Không thể xóa đọc giả này vì đã có phiếu mượn!\nVui lòng xóa các phiếu mượn liên quan trước.', 'warn'); // Trả về Hiện thông báo.
    }
    readerService.remove(ma); // Yêu cầu xóa hồ sơ đọc giả.
    UI.toast('Xóa thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Xác nhận và yêu cầu xóa bản ghi.

  function render() { // Lọc và hiển thị danh sách.
    if (!f) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const kw = $('#dgTim').value.trim(); // Bỏ khoảng trắng đầu cuối của ; lưu vào kw.
    const ds = DB.data.docGia.filter(function (d) { return !kw || Util.contains(d.ma, kw) || Util.contains(d.ten, kw) || Util.contains(d.sdt, kw); });
    SortUI.sort(ds, sortSt, COLS); // Sắp xếp danh sách theo cột đang chọn.
    AdminView.readers(ds, selected); // Danh sách đọc giả của AdminView.
  } // Lọc, sắp xếp và hiển thị dữ liệu.

  function show() { // Nạp dữ liệu và hiển thị trang.
    if (!f.ngay.value) f.ngay.value = Util.today(); // Nếu không có giá trị ô nhập của ngay của các ô nhập thì xử lý nhánh này.
    if (!selected) f.ma.value = DB.nextCode('docGia', 'DG', 2); // luôn cập nhật mã kế tiếp
    f.ma.readOnly = true; // Cập nhật readOnly của mã của các ô nhập.
    render(); // Gọi render để vẽ lại giao diện.
  } // Hiển thị trang và nạp dữ liệu cần dùng.

  return { init, render: show }; // Trả về kết quả xử lý.
})();

export { readerService, DocGia };
