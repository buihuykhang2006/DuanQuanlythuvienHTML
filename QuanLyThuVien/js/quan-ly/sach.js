// Sách
import { DB } from '../du-lieu/db.js';
import { AdminView, $, esc, Util, UI } from '../giao-dien/giao-dien.js';
import { SortUI } from '../giao-dien/sap-xep.js';

// Quản lý sách — JavaScript thuần.

// Quản lý sách
const bookService = { // Tạo nhóm giá trị bookService.
  /** Nhận dữ liệu sách và lưu vào danh mục. */
  add(data) {
    const book = Object.assign({}, data); // Sao chép dữ liệu sách thành bản ghi.
    DB.data.sach.push(book); // Gọi DB.data.sach.push để thêm vào cuối danh sách.
    DB.save(); // Gọi DB.save để lưu dữ liệu.
  }, // Thêm sách và lưu dữ liệu.
  /** Nhận dữ liệu có mã sách, cập nhật và lưu. Trả false nếu không tìm thấy. */
  update(data) {
    const book = DB.find('sach', data.ma); // Tìm bản ghi theo mã; lưu vào book.
    if (!book) return false; // Không tìm thấy sách thì trả false.
    Object.assign(book, data); // Gọi Object.assign để gán thuộc tính.
    DB.save(); // Gọi DB.save để lưu dữ liệu.
    return true; // Trả về true.
  }, // Tìm sách theo data.ma, dừng nếu không có, gán trường mới rồi lưu.
  /** Nhận mã sách, kiểm tra phiếu liên quan rồi xóa sách và dữ liệu đọc. Trả kết quả dạng boolean. */
  remove(id) {
    if (!DB.find('sach', id) || DB.sachCoPhieu(id)) return false; // Từ chối khi không tìm thấy sách hoặc sách đã có phiếu tham chiếu.
    DB.data.sach = DB.data.sach.filter(function (b) { return b.ma !== id; }); // Thay mảng sách bằng các bản ghi có mã khác id.
    DB.save(); return true; // Lưu mảng đã thay đổi và trả true cho nơi gọi.
  }, // Kết thúc thao tác và trả kết quả.
};

// Biểu mẫu sách
'use strict'; // Thực hiện câu lệnh.
/** Điều khiển biểu mẫu và danh sách sách. */
const Sach = (function () {
  let selected = null; // Gán giá trị ban đầu cho selected.
  let f; // Khai báo f.

  // Sắp xếp: mặc định theo tên sách A → Z; bấm tiêu đề cột hoặc dùng ô chọn để đổi tiêu chí / chiều
  const sortSt = { key: 'ma', dir: 'asc' }; // Tạo nhóm giá trị sortSt.
  const COLS = { // Khai báo các cột được phép sắp xếp.
    ten: { label: 'Tên sách', type: 'text', get: function (s) { return s.ten; } },
    ma: { label: 'Mã sách', type: 'code', get: function (s) { return s.ma; } },
    tacGia: { label: 'Tác giả', type: 'text', get: function (s) { return s.tacGia; } },
    nam: { label: 'Năm xuất bản', type: 'num', get: function (s) { return s.nam || null; } },
    sl: { label: 'Số lượng', type: 'num', get: function (s) { return s.sl; } },
    tl: { label: 'Thể loại', type: 'text', get: function (s) { return DB.tenTheLoai(s.tl); } }
  };

  function capNhatLuaChon() { // Bật nút sửa, xóa theo dòng đã chọn.
    for (const id of ['sSua','sXoa']) { // Duyệt từng phần tử trong danh sách.
      const button = $('#' + id); if (button) button.disabled = !selected; // Chỉ sửa, xóa khi đã chọn.
    }
  }
  function init() { // Gắn sự kiện và chuẩn bị màn hình.
    capNhatLuaChon(); // Đặt trạng thái nút ban đầu.
    f = { ma: $('#sMa'), ten: $('#sTen'), tg: $('#sTg'), nam: $('#sNam'), sl: $('#sSl'), tl: $('#sTl'), moTa: $('#sMoTa') }; // Cập nhật các ô nhập.
    $('#sThem').onclick = them; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#sSua').onclick = sua; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#sXoa').onclick = xoa; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#sMoi').onclick = lamMoi; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#sTim').addEventListener('input', render); // Gắn hàm xử lý sự kiện.
    SortUI.mount({ host: $('#sSort'), table: $('#sTable'), cols: COLS, state: sortSt, onChange: render }); // Gắn điều khiển sắp xếp với bảng.
    $('#sBody').addEventListener('click', function (e) {
      const tr = e.target.closest('tr[data-id]'); // Gọi e.target.closest; lưu vào tr.
      if (tr) chon(tr.dataset.id); // Chọn dòng nếu tìm thấy dòng được bấm.
    });
  } // Gắn sự kiện và chuẩn bị màn hình.

  /** Nạp lại danh sách thể loại cho ô chọn */
  function loadTheLoai() { // Nạp thể loại vào ô chọn.
    const cur = f.tl.value; // Gán giá trị ban đầu cho cur.
    f.tl.innerHTML = DB.data.theLoai
      .map(function (t) { return `<option value="${esc(t.ma)}">${esc(t.ma)} – ${esc(t.ten)}</option>`; }).join(''); // Cập nhật nội dung HTML của f.tl.
    if (cur && DB.find('theLoai', cur)) f.tl.value = cur; // Giữ lựa chọn còn tồn tại.
  } // Nạp lựa chọn thể loại.

  function lamMoi() { // Xóa lựa chọn và đặt lại biểu mẫu.
    selected = null; // Cập nhật dòng đã chọn.
    capNhatLuaChon(); // Xóa trạng thái lựa chọn.
    f.ten.value = f.tg.value = f.nam.value = f.moTa.value = ''; // Cập nhật giá trị ô nhập f.ten.
    f.ma.value = DB.nextCode('sach', 'S', 3); // mã tự sinh theo thứ tự
    f.sl.value = 0; // Cập nhật giá trị ô nhập f.sl.
    f.ma.readOnly = true; // Cập nhật readOnly của mã của các ô nhập.
    if (f.tl.options.length) f.tl.selectedIndex = 0; // Chọn mục đầu danh sách khi làm mới.
    UI.highlight($('#sBody'), null); // Đánh dấu dòng đang chọn.
    f.ten.focus(); // Đưa con trỏ vào ô của f.
  } // Đặt lại biểu mẫu để nhập dữ liệu.

  function chon(ma) { // Đưa dòng đã chọn vào biểu mẫu.
    const s = DB.find('sach', ma); // Tìm bản ghi theo mã; lưu vào s.
    if (!s) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    selected = ma; // Cập nhật dòng đã chọn.
    capNhatLuaChon(); // Hiện dòng vừa chọn.
    f.ma.value = s.ma; f.ten.value = s.ten; f.tg.value = s.tacGia || ''; // Cập nhật giá trị ô nhập f.tg.
    f.nam.value = s.nam || ''; f.sl.value = (s.sl == null ? 0 : s.sl); f.tl.value = s.tl; f.moTa.value = s.moTa || ''; // năm = 0 nghĩa là chưa nhập
    f.ma.readOnly = true; // Cập nhật readOnly của mã của các ô nhập.
    UI.highlight($('#sBody'), ma); // Đánh dấu dòng đang chọn.
  } // Đưa bản ghi được chọn vào biểu mẫu.

  function kiemTra() { // Kiểm tra dữ liệu nhập.
    if (Util.blank(f.ma.value)) return 'Mã sách không được để trống!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    if (Util.blank(f.ten.value)) return 'Tên sách không được để trống!'; // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    if (!f.tl.value) return 'Vui lòng chọn Mã thể loại trước khi lưu!'; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const sl = Number(f.sl.value); // Chuyển sang số; lưu vào sl.
    if (f.sl.value === '' || !Number.isInteger(sl) || sl < 0) return 'Số lượng phải là số nguyên không âm!'; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (f.nam.value !== '') { // Mở nhánh khi điều kiện đúng.
      const nam = Number(f.nam.value); // Chuyển sang số; lưu vào nam.
      if (!Number.isInteger(nam) || nam < 1000 || nam > 2100) return 'Năm xuất bản không hợp lệ!'; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    }
    return null; // Trả null để báo không có lỗi hoặc không có kết quả, tùy phương thức.
  } // Kiểm tra dữ liệu biểu mẫu.

  function layForm() { // Đọc dữ liệu từ các ô nhập.
    return {
      ma: f.ma.value.trim(), ten: f.ten.value.trim(), tacGia: f.tg.value.trim(),
      nam: f.nam.value === '' ? 0 : Number(f.nam.value), sl: Number(f.sl.value), tl: f.tl.value, moTa: f.moTa.value.trim()
    };
  } // Tạo đối tượng dữ liệu từ các ô nhập.

  /** Nhận biểu mẫu, kiểm tra mã kế tiếp rồi thêm sách và vẽ lại bảng. */
  function them() { // Thêm bản ghi mới.
    const loi = kiemTra(); // Kiểm tra dữ liệu của dữ liệu; lưu vào loi.
    if (loi) return UI.toast(loi, 'warn'); // Hiện lỗi kiểm tra và dừng thao tác khi có lỗi.
    const s = layForm(); // Đọc biểu mẫu của dữ liệu; lưu vào s.
    if (selected) return UI.toast('Đang chọn một sách có sẵn. Bấm "Làm mới" để thêm sách mới!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Đang chọn một sách có sẵn. Bấm "Làm mới" để thêm sách mới!” và dừng thao tác.
    const next = DB.nextCode('sach', 'S', 3); // Gọi DB.nextCode; lưu vào next.
    if (s.ma !== next) return UI.toast('Mã sách phải theo thứ tự! Mã tiếp theo là ' + next + '.', 'warn'); // Khi điều kiện đúng, hiện thông báo “Mã sách phải theo thứ tự! Mã tiếp theo là ” và dừng thao tác.
    if (DB.find('sach', s.ma)) return UI.toast('Mã sách này đã tồn tại!', 'error'); // Khi điều kiện đúng, hiện thông báo “Mã sách này đã tồn tại!” và dừng thao tác.
    s.ngayThem = Date.now(); // Cập nhật ngayThem của sách hoặc số liệu đang xét.
    bookService.add(s); // Gửi sách mới cho dịch vụ lưu trữ.
    UI.toast('Thêm sách thành công!', 'success'); // Hiện thông báo cho người dùng.
    $('#sTim').value = ''; // Bỏ từ khóa để thấy sách hoặc đọc giả vừa thêm.
    $('#sBody')._page = 0; // Quay về trang đầu khi vẽ lại.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Đọc biểu mẫu, kiểm tra và thêm bản ghi.

  /** Kiểm tra biểu mẫu và lưu thay đổi của sách đang chọn. */
  function sua() { // Lưu thay đổi của bản ghi.
    if (Util.blank(f.ma.value)) return UI.toast('Vui lòng chọn sách cần sửa!', 'warn'); // Dừng khi ô nhập còn trống và trả thông báo cho người dùng.
    const loi = kiemTra(); // Kiểm tra dữ liệu của dữ liệu; lưu vào loi.
    if (loi) return UI.toast(loi, 'warn'); // Hiện lỗi kiểm tra và dừng thao tác khi có lỗi.
    const s = layForm(); // Đọc biểu mẫu của dữ liệu; lưu vào s.
    const cu = DB.find('sach', s.ma); // Tìm bản ghi theo mã; lưu vào cu.
    if (!cu) return UI.toast('Không tìm thấy sách cần sửa!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Không tìm thấy sách cần sửa!” và dừng thao tác.
    bookService.update(s); // Gửi thông tin sách đã sửa.
    UI.toast('Cập nhật thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Kiểm tra biểu mẫu rồi cập nhật bản ghi.

  async function xoa() { // Xác nhận và xóa bản ghi.
    const ma = f.ma.value.trim(); // Bỏ khoảng trắng đầu cuối của f; lưu vào ma.
    if (!ma) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (!DB.find('sach', ma)) return UI.toast('Không tìm thấy sách cần xóa!', 'warn'); // Khi điều kiện đúng, hiện thông báo “Không tìm thấy sách cần xóa!” và dừng thao tác.
    if (!(await UI.confirm('Bạn có chắc muốn xóa cuốn sách này?'))) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (DB.sachCoPhieu(ma)) { // Mở nhánh khi điều kiện đúng.
      return UI.toast('Không thể xóa cuốn sách này vì nó đã có dữ liệu trong Phiếu Mượn!\nVui lòng xóa các phiếu mượn liên quan trước.', 'warn'); // Trả về Hiện thông báo.
    }
    bookService.remove(ma); // Yêu cầu xóa sách theo mã.
    UI.toast('Xóa thành công!', 'success'); // Hiện thông báo cho người dùng.
    lamMoi(); render(); // Đặt lại biểu mẫu rồi vẽ lại bảng.
  } // Xác nhận và yêu cầu xóa bản ghi.

  /** Lọc và sắp xếp danh sách trước khi truyền cho bảng. */
  function render() { // Lọc và hiển thị danh sách.
    if (!f) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const kw = Util.fold($('#sTim').value.trim()); // Gọi Util.fold; lưu vào kw.
    const ds = DB.data.sach.filter(function (s) { return !kw || Util.fold(s.ma).includes(kw) || Util.fold(s.ten).includes(kw) || Util.fold(s.tacGia).includes(kw); });
    SortUI.sort(ds, sortSt, COLS); // Sắp xếp danh sách theo cột đang chọn.
    AdminView.books(ds, selected, function (id) { return DB.tenTheLoai(id); }); // Danh sách sách của AdminView.
    // giống lblTongSo: số dòng đang hiển thị
    $('#sTong').textContent = '— Tổng số sách: ' + ds.length; // Cập nhật văn bản của phần tử.
  } // Lọc, sắp xếp và hiển thị dữ liệu.

  function show() { // Nạp dữ liệu và hiển thị trang.
    loadTheLoai(); // Gọi loadTheLoai.
    if (f.sl.value === '') f.sl.value = 0; // Nếu giá trị ô nhập của sl của các ô nhập bằng giá trị văn bản thì xử lý nhánh này.
    if (!selected) f.ma.value = DB.nextCode('sach', 'S', 3); // luôn cập nhật mã kế tiếp
    f.ma.readOnly = true; // Cập nhật readOnly của mã của các ô nhập.
    render(); // Gọi render để vẽ lại giao diện.
  } // Hiển thị trang và nạp dữ liệu cần dùng.

  return { init, render: show }; // Trả về kết quả xử lý.
})();

export { bookService, Sach };
