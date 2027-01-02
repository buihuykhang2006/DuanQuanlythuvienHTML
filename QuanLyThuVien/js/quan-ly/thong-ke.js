// Thống kê
import { DB, phieuDangMuon, phieuQuaHan } from '../du-lieu/db.js';
import { Util, $, esc, UI } from '../giao-dien/giao-dien.js';
import { SortUI } from '../giao-dien/sap-xep.js';

// Thống kê — JavaScript thuần.

// Thống kê
const statisticsService = { // Tạo nhóm giá trị statisticsService.
  rows(loai, kw, tu, den) {
    const d = DB.data, rows = []; // Gom các dòng phù hợp.
    const khop = function (s) { return !kw || Util.contains(s, kw); }; // So khớp từ khóa.
    const them = function (row) {
      if (tu && (!row.ngay || row.ngay < tu)) return; // Bỏ dòng trước mốc đầu.
      if (den && (!row.ngay || row.ngay > den)) return; // Bỏ dòng sau mốc cuối.
      rows.push(row); // Thêm dòng hợp lệ.
    };
    if (loai === 'Tất cả' || loai === 'Sách') { // Kiểm tra loại thống kê được chọn.
      d.sach.filter(function (s) { return khop(s.ten); }).forEach(function (s) {
        const ngay = s.ngayThem ? new Date(s.ngayThem) : null; // Đọc ngày thêm nếu có.
        const date = ngay && !Number.isNaN(ngay.getTime()) ? [ngay.getFullYear(), String(ngay.getMonth()+1).padStart(2,'0'), String(ngay.getDate()).padStart(2,'0')].join('-') : ''; // Gán giá trị ban đầu cho date.
        them({ loai:'Sách', ten:s.ten, giaTri:String(s.sl), ngay:date }); // Ghi số bản còn kho.
      });
    }
    if (loai === 'Tất cả' || loai === 'Đọc giả') { // Kiểm tra loại thống kê được chọn.
      d.docGia.filter(function (g) { return khop(g.ten); }).forEach(function (g) { return them({ loai:'Đọc giả', ten:g.ten, giaTri:String(d.phieuMuon.filter(function (p) { return p.dg === g.ma; }).length), ngay:g.ngay || '' }); }); // Đếm lượt mượn của đọc giả.
    }
    if (loai === 'Tất cả' || loai === 'Mượn trả') { // Kiểm tra loại thống kê được chọn.
      d.phieuMuon.forEach(function (p) {
        const docGia = DB.find('docGia', p.dg);
        const ten = docGia ? docGia.ten || '' : ''; // Tìm tên theo mã đọc giả.
        if (!khop(ten) && !khop(p.ma)) return; // Lọc theo tên hoặc mã phiếu.
        them({ loai:'Mượn trả', ten, giaTri:p.tt, ngay:p.ngayMuon || '' }); // Ghi ngày mượn.
      });
    }
    return rows; // Trả danh sách đã lọc.
  },
  csv(rows) {
    const cell = function (v) { return '"' + String((v == null ? '' : v)).replace(/"/g, '""') + '"'; }; // Đặt ngoặc kép cho ô CSV.
    const table = [['Loại','Tên','Giá trị','Ngày']]; // Tạo dòng tiêu đề.
    rows.forEach(function (r) { table.push([r.loai,r.ten,r.giaTri,r.ngay]); }); // Thêm từng dòng.
    return '\uFEFF' + table.map(function (row) { return row.map(cell).join(','); }).join('\r\n'); // Ghép CSV.
  },
  summary() {
    const d = DB.data, today = Util.today(); // Lấy dữ liệu và ngày hiện tại.
    const open = d.phieuMuon.filter(function (p) { return phieuDangMuon(p); }); // Lấy phiếu chưa trả.
    const available = d.sach.reduce(function (n, s) { return n + (Number(s.sl) || 0); }, 0); // Cộng số bản còn kho.
    return {
      titles:d.sach.length, // Đếm đầu sách.
      books:available, available, // Giữ tên cũ cho nơi còn dùng.
      totalCopies:available + open.length, // Mỗi phiếu mở giữ một bản.
      borrowedCopies:open.length, borrowing:open.length, // Đếm bản và phiếu đang mượn.
      readers:d.docGia.length, // Đếm đọc giả.
      overdue:open.filter(function (p) { return phieuQuaHan(p, today); }).length, // Đếm phiếu quá hạn.
      staff:d.nhanVien.length, loans:d.phieuMuon.length // Đếm nhân viên và lượt mượn.
    };
  },
};

// Trang thống kê
const ThongKe = (function () {
  const state = { key:'loai', dir:'asc' }; // Chọn thứ tự ban đầu.
  const cols = { // Tạo nhóm giá trị cols.
    loai:{ label:'Loại thống kê', type:'text', get:function (r) { return r.loai; } },
    ten:{ label:'Tên đối tượng', type:'text', get:function (r) { return r.ten; } },
    giaTri:{ label:'Giá trị', type:'auto', get:function (r) { return r.giaTri; } },
    ngay:{ label:'Ngày', type:'date', get:function (r) { return r.ngay; } }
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
    UI.fillTable($('#tkBody'), rows().map(function (r) { return '<tr><td>' + esc(r.loai) + '</td><td>' + esc(r.ten) + '</td><td>' + esc(r.giaTri) + '</td><td>' + (r.ngay ? Util.fmtDate(r.ngay) : '—') + '</td></tr>'; }), 4, 'Không có dữ liệu phù hợp.'); // Gọi UI.fillTable.
  }
  function render() { // Lọc và hiển thị danh sách.
    const s = statisticsService.summary(); // Tính số liệu hiện tại.
    const entries = Object.entries({tkSach:s.titles, tkKho:s.available, tkBanMuon:s.borrowedCopies, tkTongBan:s.totalCopies, tkDocGia:s.readers, tkDangMuon:s.borrowing, tkQuaHan:s.overdue, tkNhanVien:s.staff});
    for (let i = 0; i < entries.length; i++) {
      const id = entries[i][0], value = entries[i][1]; // Lấy mã và số liệu.
      const el = $('#' + id); if (el) el.textContent = Util.fmtNum(value); // Hiển thị từng chỉ số.
    }
    renderBang(); // Gọi renderBang.
  }
  function download(name, text, type) { // Khai báo hàm download.
    const url = URL.createObjectURL(new Blob([text], {type})); // Tạo tệp tải xuống.
    const a = document.createElement('a'); a.href = url; a.download = name; a.click(); // Tải tệp về máy.
    setTimeout(function () { return URL.revokeObjectURL(url); }, 1000); // Giải phóng đường dẫn tạm.
  }
  function init() { // Gắn sự kiện và chuẩn bị màn hình.
    SortUI.mount({host:$('#tkSort'), table:$('#tkTable'), cols, state, onChange:renderBang}); // Gọi SortUI.mount.
    $('#tkLoc').onclick = renderBang; // Áp dụng bộ lọc.
    $('#tkLoai').addEventListener('change', renderBang); // Gắn hàm xử lý sự kiện.
    $('#tkTim').addEventListener('keydown', function (e) { if (e.key === 'Enter') renderBang(); }); // Gắn hàm xử lý sự kiện.
    $('#tkBoLoc').onclick = function () { $('#tkLoai').value = 'Tất cả'; $('#tkTim').value = $('#tkTu').value = $('#tkDen').value = ''; renderBang(); }; // Cập nhật hàm khi bấm của Gọi $.
    $('#tkCsv').onclick = function () { if (hopLeKhoangNgay()) download('thong-ke.csv', statisticsService.csv(rows()), 'text/csv;charset=utf-8'); }; // Xuất các dòng đang lọc.

  }
  return { init, render }; // Trả về kết quả xử lý.
})();

export { statisticsService, ThongKe };
