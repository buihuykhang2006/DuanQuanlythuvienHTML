// Thể loại
import { DB } from '../du-lieu/db.js';
import { AdminView, $, esc, Util, UI } from '../giao-dien/giao-dien.js';
import { SortUI } from '../giao-dien/sap-xep.js';

// Quản lý thể loại — JavaScript thuần.

// Quản lý thể loại
const categoryService = { // Tạo nhóm giá trị categoryService.
  /** Nhận thông tin thể loại và lưu. */
  add(data) {
    DB.data.theLoai.push(Object.assign({}, data)); // Thêm bản sao thể loại vào danh sách.
    DB.save(); // Gọi DB.save để lưu dữ liệu.
  }, // Thêm thể loại và lưu dữ liệu.
  /** Nhận mã và tên mới, cập nhật thể loại nếu tồn tại. */
  update(id, name) {
    const category = DB.find('theLoai', id); // Tìm bản ghi theo mã; lưu vào category.
    if (!category) return false; // Nếu không có category, kết thúc nhánh này.
    category.ten = name; // Cập nhật ten của category.
    DB.save(); // Gọi DB.save để lưu dữ liệu.
    return true; // Trả về true.
  }, // Tìm thể loại theo id và đổi tên nếu tồn tại, sau đó lưu.
  /** Nhận mã thể loại, chỉ xóa khi không còn sách tham chiếu. */
  remove(id) {
    if (DB.theLoaiCoSach(id)) return false; // Nếu Gọi DB.theLoaiCoSach, kết thúc nhánh này.
    DB.data.theLoai = DB.data.theLoai.filter(function (c) { return c.ma !== id; }); // Cập nhật theLoai của dữ liệu của DB.
    DB.save(); // Gọi DB.save để lưu dữ liệu.
    return true; // Trả về true.
  }, // Chặn xóa khi còn sách thuộc thể loại. Khi được phép, lọc bỏ mã và lưu.
};

// Biểu mẫu thể loại
'use strict'; // Thực hiện câu lệnh.
/** Điều khiển biểu mẫu và danh sách thể loại. */
const TheLoai = (function () {
  let selected = null; // Gán giá trị ban đầu cho selected.
  let f; // Khai báo f.

  // Sắp xếp: mặc định theo tên thể loại A → Z
  const sortSt = { key: 'ten', dir: 'asc' }; // Tạo nhóm giá trị sortSt.
  const COLS = { // Khai báo các cột được phép sắp xếp.
    ten: { label: 'Tên thể loại', type: 'text', get: function (t) { return t.ten; } },
    ma: { label: 'Mã thể loại', type: 'text', get: function (t) { return t.ma; } },
    soSach: { label: 'Số đầu sách', type: 'num', get: function (t) { return t.soSach; } }
  };

  function capNhatLuaChon() { // Bật nút sửa, xóa theo dòng đã chọn.
    for (const id of ['tlSua','tlXoa']) { // Duyệt từng phần tử trong danh sách.
      const button = $('#' + id); if (button) button.disabled = !selected; // Chỉ sửa, xóa khi đã chọn.
    }
  }
  function init() { // Gắn sự kiện và chuẩn bị màn hình.
    capNhatLuaChon(); // Đặt trạng thái nút ban đầu.
    f = { ma: $('#tlMa'), ten: $('#tlTen') }; // Cập nhật các ô nhập.
    SortUI.mount({ host: $('#tlSort'), table: $('#tlTable'), cols: COLS, state: sortSt, onChange: render }); // Gắn điều khiển sắp xếp với bảng.
    $('#tlThem').onclick = them; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#tlSua').onclick = sua; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#tlXoa').onclick = xoa; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#tlMoi').onclick = lamMoi; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#tlBody').addEventListener('click', function (e) {
      const tr = e.target.closest('tr[data-id]'); // Gọi e.target.closest; lưu vào tr.
      if (tr) chon(tr.dataset.id); // Chọn dòng nếu tìm thấy dòng được bấm.
    });
  } // Gắn sự kiện và chuẩn bị màn hình.

  function lamMoi() { // Xóa lựa chọn và đặt lại biểu mẫu.
    selected = null; // Cập nhật dòng đã chọn.
    capNhatLuaChon(); // Xóa trạng thái lựa chọn.
    f.ma.value = f.ten.value = ''; // Cập nhật giá trị ô nhập f.ma.
    f.ma.readOnly = false; // Cập nhật readOnly của mã của các ô nhập.
    UI.highlight($('#tlBody'), null); // Đánh dấu dòng đang chọn.
    f.ma.focus(); // Đưa con trỏ vào ô của f.
  } // Đặt lại biểu mẫu để nhập dữ liệu.

  function chon(ma) { // Đưa dòng đã chọn vào biểu mẫu.
    const t = DB.find('theLoai', ma); // Tìm bản ghi theo mã; lưu vào t.
    if (!t) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    selected = ma; // Cập nhật dòng đã chọn.
    capNhatLuaChon(); // Hiện dòng vừa chọn.
    f.ma.value = t.ma; f.ten.value = t.ten; // Cập nhật giá trị ô nhập f.ten.
    f.ma.readOnly = true; // Cập nhật readOnly của mã của các ô nhập.
    UI.highlight($('#tlBody'), ma); // Đánh dấu dòng đang chọn.
  } // Đưa bản ghi được chọn vào biểu mẫu.

  function them() { // Thêm bản ghi mới.
    if (Util.blank(f.ma.value)) return UI.toast('Mã thể loại không được để trống!', 'warn'); // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    if (Util.blank(f.ten.value)) return UI.toast('Tên thể loại không được để trống!', 'warn'); // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    const t = { ma: f.ma.value.trim(), ten: f.ten.value.trim() }; // Tạo nhóm giá trị t.
    if (DB.find('theLoai', t.ma)) return UI.toast('Mã thể loại này đã tồn tại! Vui lòng nhập mã khác.', 'error'); // Khi điều kiện đúng, hiện thông báo “Mã thể loại này đã tồn tại! Vui lòng nhập mã khác.” và dừng thao tác.
    categoryService.add(t); // Thêm thể loại.
    UI.toast('Thêm thể loại thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Đọc biểu mẫu, kiểm tra và thêm bản ghi.

  function sua() { // Lưu thay đổi của bản ghi.
    if (Util.blank(f.ma.value)) return UI.toast('Vui lòng chọn một thể loại từ danh sách để sửa!', 'warn'); // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    if (Util.blank(f.ten.value)) return UI.toast('Tên thể loại không được để trống!', 'warn'); // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    const cu = DB.find('theLoai', f.ma.value.trim()); // Tìm bản ghi theo mã; lưu vào cu.
    if (!cu) return UI.toast('Không tìm thấy thể loại cần sửa!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Không tìm thấy thể loại cần sửa!” và dừng thao tác.
    categoryService.update(cu.ma, f.ten.value.trim()); // Cập nhật thể loại.
    UI.toast('Cập nhật thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Kiểm tra biểu mẫu rồi cập nhật bản ghi.

  async function xoa() { // Xác nhận và xóa bản ghi.
    const ma = f.ma.value.trim(); // Bỏ khoảng trắng đầu cuối của f; lưu vào ma.
    if (!ma) return UI.toast('Vui lòng chọn thể loại cần xóa!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Vui lòng chọn thể loại cần xóa!” và dừng thao tác.
    if (!DB.find('theLoai', ma)) return UI.toast('Không tìm thấy thể loại cần xóa!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Không tìm thấy thể loại cần xóa!” và dừng thao tác.
    if (!(await UI.confirm('Bạn có chắc chắn muốn xóa thể loại này không?', 'Xác nhận xóa'))) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (DB.theLoaiCoSach(ma)) return UI.toast('Không thể xóa vì đang có sách thuộc thể loại này!', 'error'); // Khi điều kiện đúng, hiện thông báo “Không thể xóa vì đang có sách thuộc thể loại này!” và dừng thao tác.
    categoryService.remove(ma); // Yêu cầu xóa thể loại.
    UI.toast('Xóa thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Xác nhận và yêu cầu xóa bản ghi.

  function render() { // Lọc và hiển thị danh sách.
    if (!f) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const ds = SortUI.sort(DB.data.theLoai.map(function (t) { return Object.assign({}, t, { soSach: DB.data.sach.filter(function (s) { return s.tl === t.ma; }).length }); }), sortSt, COLS);
    AdminView.categories(ds, selected); // Gọi AdminView.categories.
  } // Lọc, sắp xếp và hiển thị dữ liệu.

  return { init, render }; // Trả về kết quả xử lý.
})();

export { categoryService, TheLoai };
