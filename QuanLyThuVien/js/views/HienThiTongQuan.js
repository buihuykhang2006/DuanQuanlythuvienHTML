
import { DB } from '../core/CoSoDuLieu.js'; // Nhập các thành phần từ ../core/CoSoDuLieu.js.
import { statisticsService } from '../services/DichVuThongKe.js'; // Nhập các thành phần từ ../services/DichVuThongKe.js.
import { esc, Util } from './GiaoDienChung.js'; // Nhập các thành phần từ ./GiaoDienChung.js.

/** Đường vẽ SVG dùng chung cho các biểu tượng chức năng và thẻ tổng quan. */
const paths = {
  sach:'<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13"/>',
  docgia:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  muontra:'<path d="M4 8h15l-4-4m4 4-4 4M20 16H5l4-4m-4 4 4 4"/>',
  late:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  stock:'<path d="M4 5h16v4H4zM5 9v11h14V9M9 13h6"/>',
  theloai:'<path d="M3 11 11 3h8l2 2v8l-8 8z"/><circle cx="16.5" cy="7.5" r="1.3"/>',
  thongke:'<path d="M4 20h17M7 16v-5m5 5V5m5 11V8"/>'
}; // Khai báo paths và gán giá trị ban đầu.
/** Tạo biểu tượng theo mã chức năng; biểu tượng trang trí được ẩn với trình đọc màn hình. */
export function icon(key) { // Mở khối lệnh của hàm.
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (paths[key] || '') + '</svg>'; // Trả kết quả về nơi gọi hàm.
} // Khai báo hàm icon.
/** Đọc số liệu hiện có và dựng lại tổng quan khi mở trang hoặc đồng bộ dữ liệu. */
export function renderDashboard() { // Mở khối lệnh của hàm.
  const host = document.querySelector('#dashboardContent'); // Khai báo host và gán giá trị ban đầu.
  if (!host) return; // Kiểm tra điều kiện để chọn nhánh xử lý.
  // Dùng cùng số liệu tổng hợp với màn hình thống kê.
  const s = statisticsService.summary(); // Khai báo s và gán giá trị ban đầu.
  const items = [
    ['sach','Đầu sách',s.titles], ['stock','Bản còn kho',s.available], ['docgia','Đọc giả',s.readers],
    ['muontra','Lượt mượn',s.loans], ['stock','Phiếu đang mượn',s.borrowing],
    ['late','Phiếu quá hạn',s.overdue]
  ]; // Khai báo items và gán giá trị ban đầu.
  // Định dạng số theo tiếng Việt trước khi đưa vào thẻ.
  const stats = items.map(([key,label,value]) =>
    '<div class="dashboard-stat ' + (key === 'late' ? 'alert' : '') + '"><div class="stat-icon">' + icon(key) +
    '</div><span>' + label + '</span><strong>' + Number(value).toLocaleString('vi-VN') + '</strong></div>').join(''); // Khai báo stats và gán giá trị ban đầu.
  // Gom phiếu theo tháng mượn trong sáu tháng gần nhất.
  const now = new Date(); // Khai báo now và gán giá trị ban đầu.
  const months = Array.from({length:6}, (_,i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1); // Khai báo d và gán giá trị ban đầu.
    const prefix = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0'); // Khai báo prefix và gán giá trị ban đầu.
    return {label:(d.getMonth()+1) + '/' + String(d.getFullYear()).slice(-2), count:DB.data.phieuMuon.filter(p => String(p.ngayMuon).startsWith(prefix)).length}; // Trả kết quả về nơi gọi hàm.
  }); // Khai báo months và gán giá trị ban đầu.
  // Chuẩn hóa chiều cao cột theo tháng có nhiều lượt nhất.
  const max = Math.max(1,...months.map(m => m.count)); // Khai báo max và gán giá trị ban đầu.
  const bars = months.map(m => '<div class="chart-col"><b>' + m.count + '</b><div class="chart-track"><div class="chart-bar" style="height:' + (m.count/max*100) + '%"></div></div><span>' + m.label + '</span></div>').join(''); // Khai báo bars và gán giá trị ban đầu.
  // Sao chép trước khi sắp xếp để giữ nguyên thứ tự dữ liệu trong DB.
  const recent = [...DB.data.phieuMuon].sort((a,b) => String(b.ngayMuon).localeCompare(String(a.ngayMuon)) || String(b.ma).localeCompare(String(a.ma), 'vi',{numeric:true})).slice(0,5); // Khai báo recent và gán giá trị ban đầu.
  const list = recent.length ? recent.map(p => '<li><div><b>' + esc(p.ma) + '</b><small>' + esc(Util.fmtDate(p.ngayMuon)) + '</small></div><span class="badge ' + (p.tt === 'Đã trả' ? 'ok' : p.han < Util.today() ? 'bad' : 'info') + '">' + esc(p.tt !== 'Đã trả' && p.han < Util.today() ? 'Trễ hạn' : p.tt) + '</span></li>').join('') : '<li>Chưa có phiếu mượn.</li>';
  const chart = months.some(m => m.count) ? '<div class="chart" role="img" aria-label="Số lượt mượn từng tháng">' + bars + '</div>' : '<p class="chart-empty">Chưa có lượt mượn trong sáu tháng gần đây.</p>'; // Hiện trạng thái trống khi chưa có dữ liệu.
  // Gắn các thẻ và danh sách vào vùng tổng quan.
  host.innerHTML = '<div class="dashboard-stats">' + stats + '</div><div class="dashboard-panels"><section class="card"><h3>Lượt mượn theo tháng</h3><p class="muted">Sáu tháng gần đây</p>'+ chart + '</section><section class="card"><h3>Phiếu mượn gần đây</h3><ul class="recent-list">' + list + '</ul></section></div>';
} // Khai báo hàm renderDashboard.
