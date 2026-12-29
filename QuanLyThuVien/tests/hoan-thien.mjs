import assert from 'node:assert/strict'; // Kiểm tra kết quả mong đợi.
class Store {
  constructor() { this.data = new Map(); } // Lưu dữ liệu trong bộ nhớ thử.
  getItem(k) { return this.data.get(k) ?? null; } // Đọc theo khóa.
  setItem(k,v) { this.data.set(k,String(v)); } // Ghi theo khóa.
  removeItem(k) { this.data.delete(k); } // Xóa theo khóa.
}
globalThis.localStorage = new Store(); // Tạo kho dữ liệu thử.
globalThis.sessionStorage = new Store(); // Tạo kho phiên thử.
globalThis.window = { addEventListener() {} }; // Mô phỏng sự kiện cửa sổ.
globalThis.document = { addEventListener() {} }; // Mô phỏng tài liệu.
const { DB } = await import('../js/core/CoSoDuLieu.js'); // Nạp kho dữ liệu.
const { borrowService } = await import('../js/services/DichVuMuonTra.js'); // Nạp nghiệp vụ mượn trả.
const { statisticsService } = await import('../js/services/DichVuThongKe.js'); // Nạp thống kê.
const day = offset => {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}; // Tạo ngày cho tình huống kiểm thử.
DB.data.theLoai = [{ma:'IT',ten:'Công nghệ thông tin'}]; // Gán thể loại thử.
DB.data.sach = [{ma:'S001',ten:'Sách 1',sl:2,tl:'IT'},{ma:'S002',ten:'Sách 2',sl:3,tl:'IT'}]; // Gán số bản thử.
DB.data.docGia = [{ma:'DG01',ten:'Đọc giả 1'},{ma:'DG02',ten:'Đọc giả 2'}]; // Gán đọc giả thử.
const staff = DB.data.nhanVien[0].ma; // Dùng mã nhân viên hiện có.
DB.data.phieuMuon = [
  {ma:'PM001',dg:'DG01',nv:staff,sach:'S001',ngayMuon:day(-2),han:day(5),tt:'Đang mượn'},
  {ma:'PM002',dg:'DG02',nv:staff,sach:'S002',ngayMuon:day(-12),han:day(-5),tt:'Trễ hạn'},
  {ma:'PM003',dg:'DG01',nv:staff,sach:'S002',ngayMuon:day(-15),han:day(-8),ngayTra:day(-9),tt:'Đã trả'}
]; // Gán các phiếu chỉ trong bộ kiểm thử.
let s = statisticsService.summary(); // Đọc các chỉ số.
assert.equal(s.titles, 2); // Có hai đầu sách.
assert.equal(s.available, 5); // Có năm bản trong kho.
assert.equal(s.borrowedCopies, 2); // Có hai phiếu chưa trả.
assert.equal(s.totalCopies, 7); // Tổng bản gồm kho và đang mượn.
assert.equal(s.overdue, 1); // Có một phiếu quá hạn.
const p = { ...DB.find('phieuMuon','PM001') }; // Sao chép phiếu đang mượn.
assert.ok(borrowService.add({...p,ma:'PM001'})); // Từ chối mã trùng.
assert.equal(borrowService.update({...p,sach:'S002'}), null); // Đổi sách đang mượn.
assert.equal(DB.find('sach','S001').sl, 3); // Hoàn bản cũ.
assert.equal(DB.find('sach','S002').sl, 2); // Trừ bản mới.
const returned = { ...p, sach:'S002', tt:'Đã trả', ngayTra:p.ngayMuon }; // Tạo phiếu trả.
assert.equal(borrowService.update(returned), null); // Trả sách.
assert.equal(borrowService.update(returned), null); // Sửa lại phiếu đã trả.
assert.equal(DB.find('sach','S002').sl, 3); // Không hoàn hai lần.
DB.find('sach','S001').sl = 0; // Mô phỏng hết sách.
assert.ok(borrowService.add({...p,ma:'PMTEST'})); // Từ chối khi hết kho.
assert.equal(DB.find('phieuMuon','PMTEST'), null); // Không tạo phiếu lỗi.
const rows = statisticsService.rows('Mượn trả','','2000-01-01','2000-12-31'); // Lọc khoảng ngày không có phiếu.
assert.equal(rows.length, 0); // Không có dòng phù hợp.
assert.ok(statisticsService.csv([{loai:'Sách',ten:'Tên "A"',giaTri:'2',ngay:''}]).includes('""A""')); // Kiểm tra dấu ngoặc CSV.
console.log('Kiểm thử thống kê và mượn trả đạt.'); // Báo kết quả.
