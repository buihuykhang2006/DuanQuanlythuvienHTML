import { DB } from '../core/Database.js'; // Nhập DB từ ../core/Database.js.
import { Util } from '../views/UI.js'; // Nhập Util từ ../views/UI.js.
export class StatisticsService {
  /** Nhận loại, từ khóa và khoảng ngày, tổng hợp các dòng thống kê phù hợp. */
  rows(loai, kw, tu, den) {
    const d = DB.data, rows = [];
    const khop = (s) => !kw || Util.contains(s, kw);

    if (loai === 'Tất cả' || loai === 'Sách') {
      d.sach.filter((s) => khop(s.ten)).forEach((s) =>
        rows.push({ loai: 'Sách', ten: s.ten, giaTri: String(s.sl), ngay: Util.today() })); // Duyệt các phần tử và chạy hàm được truyền cho từng phần tử.
    }
    if (loai === 'Tất cả' || loai === 'Đọc giả') {
      d.docGia.filter((g) => khop(g.ten)).forEach((g) =>
        rows.push({ loai: 'Đọc giả', ten: g.ten, giaTri: String(d.phieuMuon.filter((p) => p.dg === g.ma).length), ngay: g.ngay })); // Duyệt các phần tử và chạy hàm được truyền cho từng phần tử.
    }
    if (loai === 'Tất cả' || loai === 'Mượn trả') {
      d.phieuMuon.forEach((p) => {
        const g = DB.find('docGia', p.dg);
        const ten = g ? g.ten : '';
        if (!(khop(ten) || khop(p.ma))) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
        if (tu && p.ngayMuon < tu) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
        if (den && p.ngayMuon > den) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
        rows.push({ loai: 'Mượn trả', ten, giaTri: p.tt, ngay: p.ngayMuon }); // Gọi rows.push với các đối số ở đây.
      }); // Duyệt các phần tử và chạy hàm được truyền cho từng phần tử.
    }
    return rows; // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
  } // Tổng hợp các dòng thống kê.


  /** Tổng hợp số bản sách, đọc giả, phiếu mượn thành các số liệu tổng quan. */
  summary() {
    const d = DB.data, today = Util.today();
    return {
      books: d.sach.reduce((n,s) => n + (s.sl || 0), 0),
      readers: d.docGia.length,
      borrowing: d.phieuMuon.filter(p => p.tt === 'Đang mượn').length,
      overdue: d.phieuMuon.filter(p => p.tt !== 'Đã trả' && p.han < today).length,
      staff: d.nhanVien.length,
      loans: d.phieuMuon.length
    }; // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
  } // Tính số liệu tổng quan.
} // Khai báo lớp StatisticsService.
export const statisticsService = new StatisticsService();
