import { $, esc, Util, UI } from './GiaoDienChung.js'; // Nhập các thành phần từ ./GiaoDienChung.js.
export const AdminView = {
  books(ds, selected, categoryName) { // Mở khối lệnh của hàm.
    UI.fillTable($('#sBody'), ds.map((s) =>
      `<tr tabindex="0" data-id="${esc(s.ma)}" class="${s.ma === selected ? 'selected' : ''}">
        <td>${esc(s.ma)}</td><td>${esc(s.ten)}</td><td>${esc(s.tacGia)}</td><td>${s.nam || ''}</td>
        <td>${s.sl}</td><td>${esc(categoryName(s.tl))}</td></tr>`),
      6, 'Không tìm thấy sách nào'); // Đưa các dòng dữ liệu vào bảng.
  },
  readers(ds, selected) { // Mở khối lệnh của hàm.
    UI.fillTable($('#dgBody'), ds.map((d) =>
      `<tr tabindex="0" data-id="${esc(d.ma)}" class="${d.ma === selected ? 'selected' : ''}">
        <td>${esc(d.ma)}</td><td>${esc(d.ten)}</td><td>${esc(d.sdt)}</td><td>${Util.fmtDate(d.ngay)}</td></tr>`),
      4, 'Không tìm thấy đọc giả nào'); // Đưa các dòng dữ liệu vào bảng.
  },
  categories(ds, selected) { // Mở khối lệnh của hàm.
    UI.fillTable($('#tlBody'), ds.map((t) =>
      `<tr tabindex="0" data-id="${esc(t.ma)}" class="${t.ma === selected ? 'selected' : ''}">
        <td>${esc(t.ma)}</td><td>${esc(t.ten)}</td>
        <td>${t.soSach}</td></tr>`),
      3, 'Chưa có thể loại nào'); // Đưa các dòng dữ liệu vào bảng.
  },
  borrows(ds, selected, quaHan, badge) { // Mở khối lệnh của hàm.
    UI.fillTable($('#mpBody'), ds.map((p) =>
      `<tr tabindex="0" data-id="${esc(p.ma)}" class="${p.ma === selected ? 'selected' : ''} ${quaHan(p) ? 'late' : ''}">
        <td>${esc(p.ma)}</td><td>${esc(p.dg)}</td><td>${esc(p.nv)}</td><td>${esc(p.sach)}</td>
        <td>${Util.fmtDate(p.ngayMuon)}</td><td>${Util.fmtDate(p.han)}</td><td>${Util.fmtDate(p.ngayTra)}</td>
        <td>${badge(p)}</td><td>${esc(p.ghiChu)}</td></tr>`),
      9, 'Không có phiếu mượn nào'); // Đưa các dòng dữ liệu vào bảng.
  }
}; // Tạo đối tượng AdminView chứa các trường được dùng ở các bước sau.
