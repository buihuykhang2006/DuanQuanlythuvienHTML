// Thống kê
import { DB, phieuDangMuon, phieuQuaHan } from '../du-lieu/db.js';
import { Util, $, esc, UI } from '../giao-dien/giao-dien.js';
import { SortUI } from '../giao-dien/sap-xep.js';

// Thống kê — JavaScript thuần.

// Thống kê
const statisticsService = { // Tạo nhóm giá trị statisticsService.
  rows(loai, kw, tu, den) {
    const d = DB.data, rows = []; // Gom các dòng phù hợp.
    const khop = s => !kw || Util.contains(s, kw); // So khớp từ khóa.
    const them = row => {
      if (tu && (!row.ngay || row.ngay < tu)) return; // Bỏ dòng trước mốc đầu.
      if (den && (!row.ngay || row.ngay > den)) return; // Bỏ dòng sau mốc cuối.
      rows.push(row); // Thêm dòng hợp lệ.
    };
    if (loai === 'Tất cả' || loai === 'Sách') { // Nếu loai bằng giá trị văn bản hoặc loai bằng giá trị văn bản thì xử lý nhánh này.
      d.sach.filter(s => khop(s.ten)).forEach(s => {
        const ngay = s.ngayThem ? new Date(s.ngayThem) : null; // Đọc ngày thêm nếu có.
        const date = ngay && !Number.isNaN(ngay.getTime()) ? [ngay.getFullYear(), String(ngay.getMonth()+1).padStart(2,'0'), String(ngay.getDate()).padStart(2,'0')].join('-') : ''; // Gán giá trị ban đầu cho date.
        them({ loai:'Sách', ten:s.ten, giaTri:String(s.sl), ngay:date }); // Ghi số bản còn kho.
      });
    }
    if (loai === 'Tất cả' || loai === 'Đọc giả') { // Nếu loai bằng giá trị văn bản hoặc loai bằng giá trị văn bản thì xử lý nhánh này.
      d.docGia.filter(g => khop(g.ten)).forEach(g =>
        them({ loai:'Đọc giả', ten:g.ten, giaTri:String(d.phieuMuon.filter(p => p.dg === g.ma).length), ngay:g.ngay || '' })); // Đếm lượt mượn của đọc giả.
    }
    if (loai === 'Tất cả' || loai === 'Mượn trả') { // Nếu loai bằng giá trị văn bản hoặc loai bằng giá trị văn bản thì xử lý nhánh này.
      d.phieuMuon.forEach(p => {
        const ten = DB.find('docGia', p.dg)?.ten || ''; // Tìm tên theo mã đọc giả.
        if (!khop(ten) && !khop(p.ma)) return; // Lọc theo tên hoặc mã phiếu.
        them({ loai:'Mượn trả', ten, giaTri:p.tt, ngay:p.ngayMuon || '' }); // Ghi ngày mượn.
      });
    }
    return rows; // Trả danh sách đã lọc.
  },
  csv(rows) {
    const cell = v => '"' + String(v ?? '').replace(/"/g, '""') + '"'; // Đặt ngoặc kép cho ô CSV.
    return '\uFEFF' + [['Loại','Tên','Giá trị','Ngày'], ...rows.map(r => [r.loai,r.ten,r.giaTri,r.ngay])].map(row => row.map(cell).join(',')).join('\r\n'); // Ghép các dòng báo cáo.
  },
  summary() {
    const d = DB.data, today = Util.today(); // Lấy dữ liệu và ngày hiện tại.
    const open = d.phieuMuon.filter(p => phieuDangMuon(p)); // Lấy phiếu chưa trả.
    const available = d.sach.reduce((n,s) => n + (Number(s.sl) || 0), 0); // Cộng số bản còn kho.
    return {
      titles:d.sach.length, // Đếm đầu sách.
      books:available, available, // Giữ tên cũ cho nơi còn dùng.
      totalCopies:available + open.length, // Mỗi phiếu mở giữ một bản.
      borrowedCopies:open.length, borrowing:open.length, // Đếm bản và phiếu đang mượn.
      readers:d.docGia.length, // Đếm đọc giả.
      overdue:open.filter(p => phieuQuaHan(p, today)).length, // Đếm phiếu quá hạn.
      staff:d.nhanVien.length, loans:d.phieuMuon.length // Đếm nhân viên và lượt mượn.
    };
  },
};

// Trang thống kê
const ThongKe = (() => {
  const state = { key:'loai', dir:'asc' }; // Chọn thứ tự ban đầu.
  const cols = { // Tạo nhóm giá trị cols.
    loai:{ label:'Loại thống kê', type:'text', get:r => r.loai },
    ten:{ label:'Tên đối tượng', type:'text', get:r => r.ten },
    giaTri:{ label:'Giá trị', type:'auto', get:r => r.giaTri },
    ngay:{ label:'Ngày', type:'date', get:r => r.ngay }
  };
  function rows() { // Khai báo hàm rows.
    const data = statisticsService.rows($('#tkLoai').value, $('#tkTim').value.trim(), $('#tkTu').value, $('#tkDen').value); // Đọc bộ lọc.
    return SortUI.sort(data, state, cols); // Dùng cùng thứ tự khi xuất CSV.
  }
  function hopLeKhoangNgay() { // Khai báo hàm hopLeKhoangNgay.
    const tu = $('#tkTu').value, den = $('#tkDen').value; // Đọc hai mốc ngày.
    if (tu && den && tu > den) { UI.toast('Từ ngày phải trước hoặc bằng đến ngày.', 'warn'); return false; } // Nếu tu và den và tu lớn hơn den thì xử lý nhánh này.
    return true; // Trả về true.
  }
  function renderBang() { // Khai báo hàm renderBang.
    if (!hopLeKhoangNgay()) return; // Nếu không có Gọi hopLeKhoangNgay, kết thúc nhánh này.
    UI.fillTable($('#tkBody'), rows().map(r => '<tr><td>' + esc(r.loai) + '</td><td>' + esc(r.ten) + '</td><td>' + esc(r.giaTri) + '</td><td>' + (r.ngay ? Util.fmtDate(r.ngay) : '—') + '</td></tr>'), 4, 'Không có dữ liệu phù hợp.'); // Gọi UI.fillTable.
  }
  function render() { // Lọc và hiển thị danh sách.
    const s = statisticsService.summary(); // Tính số liệu hiện tại.
    for (const [id, value] of Object.entries({tkSach:s.titles, tkKho:s.available, tkBanMuon:s.borrowedCopies, tkTongBan:s.totalCopies, tkDocGia:s.readers, tkDangMuon:s.borrowing, tkQuaHan:s.overdue, tkNhanVien:s.staff})) { // Duyệt từng phần tử trong danh sách.
      const el = $('#' + id); if (el) el.textContent = Util.fmtNum(value); // Hiển thị từng chỉ số.
    }
    renderBang(); // Gọi renderBang.
  }
  function download(name, text, type) { // Khai báo hàm download.
    const url = URL.createObjectURL(new Blob([text], {type})); // Tạo tệp tải xuống.
    const a = document.createElement('a'); a.href = url; a.download = name; a.click(); // Tải tệp về máy.
    setTimeout(() => URL.revokeObjectURL(url), 1000); // Giải phóng đường dẫn tạm.
  }
  function init() { // Gắn sự kiện và chuẩn bị màn hình.
    SortUI.mount({host:$('#tkSort'), table:$('#tkTable'), cols, state, onChange:renderBang}); // Gọi SortUI.mount.
    $('#tkLoc').onclick = renderBang; // Áp dụng bộ lọc.
    $('#tkLoai').addEventListener('change', renderBang); // Gắn hàm xử lý sự kiện.
    $('#tkTim').addEventListener('keydown', e => { if (e.key === 'Enter') renderBang(); }); // Gắn hàm xử lý sự kiện.
    $('#tkBoLoc').onclick = () => { $('#tkLoai').value = 'Tất cả'; $('#tkTim').value = $('#tkTu').value = $('#tkDen').value = ''; renderBang(); }; // Cập nhật hàm khi bấm của Gọi $.
    $('#tkCsv').onclick = () => { if (hopLeKhoangNgay()) download('thong-ke.csv', statisticsService.csv(rows()), 'text/csv;charset=utf-8'); }; // Xuất các dòng đang lọc.

  }
  return { init, render }; // Trả về kết quả xử lý.
})();

export { statisticsService, ThongKe };
