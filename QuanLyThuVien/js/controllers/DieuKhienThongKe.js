import { statisticsService } from '../services/DichVuThongKe.js'; // Đọc số liệu thống kê.
import { $, esc, Util, UI } from '../views/GiaoDienChung.js'; // Dùng tiện ích giao diện.
import { SortUI } from '../views/HienThiSapXep.js'; // Sắp xếp bảng.

export const ThongKe = (() => {
  const state = { key:'loai', dir:'asc' }; // Chọn thứ tự ban đầu.
  const cols = {
    loai:{ label:'Loại thống kê', type:'text', get:r => r.loai },
    ten:{ label:'Tên đối tượng', type:'text', get:r => r.ten },
    giaTri:{ label:'Giá trị', type:'auto', get:r => r.giaTri },
    ngay:{ label:'Ngày', type:'date', get:r => r.ngay }
  };
  function rows() {
    const data = statisticsService.rows($('#tkLoai').value, $('#tkTim').value.trim(), $('#tkTu').value, $('#tkDen').value); // Đọc bộ lọc.
    return SortUI.sort(data, state, cols); // Dùng cùng thứ tự khi xuất CSV.
  }
  function hopLeKhoangNgay() {
    const tu = $('#tkTu').value, den = $('#tkDen').value; // Đọc hai mốc ngày.
    if (tu && den && tu > den) { UI.toast('Từ ngày phải trước hoặc bằng đến ngày.', 'warn'); return false; }
    return true;
  }
  function renderBang() {
    if (!hopLeKhoangNgay()) return;
    UI.fillTable($('#tkBody'), rows().map(r => '<tr><td>' + esc(r.loai) + '</td><td>' + esc(r.ten) + '</td><td>' + esc(r.giaTri) + '</td><td>' + (r.ngay ? Util.fmtDate(r.ngay) : '—') + '</td></tr>'), 4, 'Không có dữ liệu phù hợp.');
  }
  function render() {
    const s = statisticsService.summary(); // Tính số liệu hiện tại.
    for (const [id, value] of Object.entries({tkSach:s.titles, tkKho:s.available, tkBanMuon:s.borrowedCopies, tkTongBan:s.totalCopies, tkDocGia:s.readers, tkDangMuon:s.borrowing, tkQuaHan:s.overdue, tkNhanVien:s.staff})) {
      const el = $('#' + id); if (el) el.textContent = Util.fmtNum(value); // Hiển thị từng chỉ số.
    }
    renderBang();
  }
  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], {type})); // Tạo tệp tải xuống.
    const a = document.createElement('a'); a.href = url; a.download = name; a.click(); // Tải tệp về máy.
    setTimeout(() => URL.revokeObjectURL(url), 1000); // Giải phóng đường dẫn tạm.
  }
  function init() {
    SortUI.mount({host:$('#tkSort'), table:$('#tkTable'), cols, state, onChange:renderBang});
    $('#tkLoc').onclick = renderBang; // Áp dụng bộ lọc.
    $('#tkLoai').addEventListener('change', renderBang);
    $('#tkTim').addEventListener('keydown', e => { if (e.key === 'Enter') renderBang(); });
    $('#tkBoLoc').onclick = () => { $('#tkLoai').value = 'Tất cả'; $('#tkTim').value = $('#tkTu').value = $('#tkDen').value = ''; renderBang(); };
    $('#tkCsv').onclick = () => { if (hopLeKhoangNgay()) download('thong-ke.csv', statisticsService.csv(rows()), 'text/csv;charset=utf-8'); }; // Xuất các dòng đang lọc.

  }
  return { init, render };
})();
