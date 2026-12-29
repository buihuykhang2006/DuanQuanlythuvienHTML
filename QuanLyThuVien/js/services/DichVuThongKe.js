import { DB } from '../core/CoSoDuLieu.js'; // Đọc dữ liệu thư viện.
import { Borrow } from '../models/PhieuMuon.js'; // Dùng quy tắc phiếu còn mở.
import { Util } from '../views/GiaoDienChung.js'; // Dùng hàm ngày tháng.

export class StatisticsService {
  rows(loai, kw, tu, den) {
    const d = DB.data, rows = []; // Gom các dòng phù hợp.
    const khop = s => !kw || Util.contains(s, kw); // So khớp từ khóa.
    const them = row => {
      if (tu && (!row.ngay || row.ngay < tu)) return; // Bỏ dòng trước mốc đầu.
      if (den && (!row.ngay || row.ngay > den)) return; // Bỏ dòng sau mốc cuối.
      rows.push(row); // Thêm dòng hợp lệ.
    };
    if (loai === 'Tất cả' || loai === 'Sách') {
      d.sach.filter(s => khop(s.ten)).forEach(s => {
        const ngay = s.ngayThem ? new Date(s.ngayThem) : null; // Đọc ngày thêm nếu có.
        const date = ngay && !Number.isNaN(ngay.getTime()) ? [ngay.getFullYear(), String(ngay.getMonth()+1).padStart(2,'0'), String(ngay.getDate()).padStart(2,'0')].join('-') : '';
        them({ loai:'Sách', ten:s.ten, giaTri:String(s.sl), ngay:date }); // Ghi số bản còn kho.
      });
    }
    if (loai === 'Tất cả' || loai === 'Đọc giả') {
      d.docGia.filter(g => khop(g.ten)).forEach(g =>
        them({ loai:'Đọc giả', ten:g.ten, giaTri:String(d.phieuMuon.filter(p => p.dg === g.ma).length), ngay:g.ngay || '' })); // Đếm lượt mượn của đọc giả.
    }
    if (loai === 'Tất cả' || loai === 'Mượn trả') {
      d.phieuMuon.forEach(p => {
        const ten = DB.find('docGia', p.dg)?.ten || ''; // Tìm tên theo mã đọc giả.
        if (!khop(ten) && !khop(p.ma)) return; // Lọc theo tên hoặc mã phiếu.
        them({ loai:'Mượn trả', ten, giaTri:p.tt, ngay:p.ngayMuon || '' }); // Ghi ngày mượn.
      });
    }
    return rows; // Trả danh sách đã lọc.
  }
  csv(rows) {
    const cell = v => '"' + String(v ?? '').replace(/"/g, '""') + '"'; // Đặt ngoặc kép cho ô CSV.
    return '\uFEFF' + [['Loại','Tên','Giá trị','Ngày'], ...rows.map(r => [r.loai,r.ten,r.giaTri,r.ngay])].map(row => row.map(cell).join(',')).join('\r\n'); // Ghép các dòng báo cáo.
  }
  summary() {
    const d = DB.data, today = Util.today(); // Lấy dữ liệu và ngày hiện tại.
    const open = d.phieuMuon.filter(p => new Borrow(p).isOpen()); // Lấy phiếu chưa trả.
    const available = d.sach.reduce((n,s) => n + (Number(s.sl) || 0), 0); // Cộng số bản còn kho.
    return {
      titles:d.sach.length, // Đếm đầu sách.
      books:available, available, // Giữ tên cũ cho nơi còn dùng.
      totalCopies:available + open.length, // Mỗi phiếu mở giữ một bản.
      borrowedCopies:open.length, borrowing:open.length, // Đếm bản và phiếu đang mượn.
      readers:d.docGia.length, // Đếm đọc giả.
      overdue:open.filter(p => new Borrow(p).isOverdue(today)).length, // Đếm phiếu quá hạn.
      staff:d.nhanVien.length, loans:d.phieuMuon.length // Đếm nhân viên và lượt mượn.
    };
  }
}
export const statisticsService = new StatisticsService(); // Tạo dịch vụ thống kê.
