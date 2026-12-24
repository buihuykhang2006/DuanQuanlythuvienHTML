import { statisticsService } from '../services/StatisticsService.js'; // Nhập statisticsService từ ../services/StatisticsService.js.
import { $, esc, Util, UI } from '../views/UI.js'; // Nhập $, esc, Util, UI từ ../views/UI.js.
import { SortUI } from '../views/SortView.js'; // Nhập SortUI từ ../views/SortView.js.

export const ThongKe = (() => {
  const state = { key: 'loai', dir: 'asc' };
  const cols = {
    loai: { label: 'Loại thống kê', type: 'text', get: r => r.loai },
    ten: { label: 'Tên đối tượng', type: 'text', get: r => r.ten },
    giaTri: { label: 'Giá trị', type: 'auto', get: r => r.giaTri },
    ngay: { label: 'Ngày', type: 'date', get: r => r.ngay }
  };
  function renderBang() {
    const rows = statisticsService.rows($('#tkLoai').value, $('#tkTim').value.trim(), $('#tkTu').value, $('#tkDen').value);
    SortUI.sort(rows, state, cols); // Sắp xếp danh sách theo cột đang chọn.
    UI.fillTable($('#tkBody'), rows.map(r => '<tr><td>' + esc(r.loai) + '</td><td>' + esc(r.ten) + '</td><td>' + esc(r.giaTri) + '</td><td>' + Util.fmtDate(r.ngay) + '</td></tr>'), 4); // Đưa các dòng dữ liệu vào bảng.
  } // Tổng hợp và hiển thị bảng thống kê.
  function render() {
    const s = statisticsService.summary();
    for (const [id, value] of Object.entries({ tkSach: s.books, tkDocGia: s.readers, tkDangMuon: s.borrowing, tkQuaHan: s.overdue, tkNhanVien: s.staff })) {
      $('#' + id).textContent = Util.fmtNum(value); // Cập nhật .textContent bằng giá trị bên phải.
    } // Lặp qua dữ liệu để xử lý từng phần tử theo điều kiện của vòng lặp.
    renderBang(); // Gọi renderBang với các đối số ở đây.
  } // Lọc, sắp xếp và hiển thị dữ liệu.
  function init() {
    SortUI.mount({ host: $('#tkSort'), table: $('#tkTable'), cols, state, onChange: renderBang }); // Gắn điều khiển sắp xếp với bảng.
    $('#tkLoc').onclick = renderBang; // Gắn hàm xử lý khi bấm vào phần tử.
    $('#tkLoai').addEventListener('change', renderBang); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
    $('#tkTim').addEventListener('keydown', e => { if (e.key === 'Enter') renderBang(); }); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
  } // Gắn sự kiện và chuẩn bị màn hình.
  return { init, render }; // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
})(); // Khai báo ThongKe và gán giá trị bên phải để dùng trong phần xử lý tiếp theo.
