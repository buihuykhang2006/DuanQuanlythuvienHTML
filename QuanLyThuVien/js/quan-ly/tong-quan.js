// Tổng quan
import { DB } from '../du-lieu/db.js';
import { statisticsService } from './thong-ke.js';
import { esc, Util } from '../giao-dien/giao-dien.js';

// Tổng quan — JavaScript thuần.

// Tổng quan
/** Đường vẽ SVG dùng chung cho các biểu tượng chức năng và thẻ tổng quan. */
const paths = { // Tạo nhóm giá trị paths.
  sach:'<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13"/>',
  docgia:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  muontra:'<path d="M4 8h15l-4-4m4 4-4 4M20 16H5l4-4m-4 4 4 4"/>',
  late:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  stock:'<path d="M4 5h16v4H4zM5 9v11h14V9M9 13h6"/>',
  theloai:'<path d="M3 11 11 3h8l2 2v8l-8 8z"/><circle cx="16.5" cy="7.5" r="1.3"/>',
  thongke:'<path d="M4 20h17M7 16v-5m5 5V5m5 11V8"/>'
};
/** Tạo biểu tượng theo mã chức năng; biểu tượng trang trí được ẩn với trình đọc màn hình. */
function icon(key) { // Khai báo hàm icon.
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (paths[key] || '') + '</svg>'; // Trả về giá trị văn bản + phần tử khóa của paths hoặc giá trị văn bản + giá trị văn bản.
} // Khai báo hàm icon.
/** Đọc số liệu hiện có và dựng lại tổng quan khi mở trang hoặc đồng bộ dữ liệu. */
function renderDashboard() { // Hiển thị số liệu tổng quan.
  const host = document.querySelector('#dashboardContent'); // Tìm phần tử giao diện; lưu vào host.
  if (!host) return; // Nếu không có host, kết thúc nhánh này.
  // Dùng cùng số liệu tổng hợp với màn hình thống kê.
  const s = statisticsService.summary(); // Gọi statisticsService.summary; lưu vào s.
  const items = [
    ['sach','Đầu sách',s.titles], ['stock','Bản còn kho',s.available], ['docgia','Đọc giả',s.readers],
    ['muontra','Lượt mượn',s.loans], ['stock','Phiếu đang mượn',s.borrowing],
    ['late','Phiếu quá hạn',s.overdue]
  ];
  // Định dạng số theo tiếng Việt trước khi đưa vào thẻ.
  const stats = items.map(function (item) {
    const key = item[0], label = item[1], value = item[2]; // Đọc thông tin thẻ.
    return '<div class="dashboard-stat ' + (key === 'late' ? 'alert' : '') + '"><div class="stat-icon">' + icon(key) +
    '</div><span>' + label + '</span><strong>' + Number(value).toLocaleString('vi-VN') + '</strong></div>'; }).join('');
  // Gom phiếu theo tháng mượn trong sáu tháng gần nhất.
  const now = new Date(); // Gán giá trị ban đầu cho now.
  const months = Array.from({length:6}, function (_, i) {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1); // Gán giá trị ban đầu cho d.
    const prefix = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0'); // Gán giá trị ban đầu cho prefix.
    return {label:(d.getMonth()+1) + '/' + String(d.getFullYear()).slice(-2), count:DB.data.phieuMuon.filter(function (p) { return String(p.ngayMuon).startsWith(prefix); }).length}; // Trả về kết quả xử lý.
  });
  // Chuẩn hóa chiều cao cột theo tháng có nhiều lượt nhất.
  let max = 1; // Đặt mức tối thiểu cho biểu đồ.
  months.forEach(function (m) { if (m.count > max) max = m.count; }); // Lấy giá trị lớn nhất; lưu vào max.
  const bars = months.map(function (m) { return '<div class="chart-col"><b>' + m.count + '</b><div class="chart-track"><div class="chart-bar" style="height:' + (m.count/max*100) + '%"></div></div><span>' + m.label + '</span></div>'; }).join(''); // Ghép kết quả và lưu vào bars.
  // Sao chép trước khi sắp xếp để giữ nguyên thứ tự dữ liệu trong DB.
  const recent = Array.from(DB.data.phieuMuon).sort(function (a, b) { return String(b.ngayMuon).localeCompare(String(a.ngayMuon)) || String(b.ma).localeCompare(String(a.ma), 'vi',{numeric:true}); }).slice(0,5); // Gọi .slice; lưu vào recent.
  const list = recent.length ? recent.map(function (p) { return '<li><div><b>' + esc(p.ma) + '</b><small>' + esc(Util.fmtDate(p.ngayMuon)) + '</small></div><span class="badge ' + (p.tt === 'Đã trả' ? 'ok' : p.han < Util.today() ? 'bad' : 'info') + '">' + esc(p.tt !== 'Đã trả' && p.han < Util.today() ? 'Trễ hạn' : p.tt) + '</span></li>'; }).join('') : '<li>Chưa có phiếu mượn.</li>'; // Gán giá trị ban đầu cho list.
  const chart = months.some(function (m) { return m.count; }) ? '<div class="chart" role="img" aria-label="Số lượt mượn từng tháng">' + bars + '</div>' : '<p class="chart-empty">Chưa có lượt mượn trong sáu tháng gần đây.</p>'; // Hiện trạng thái trống khi chưa có dữ liệu.
  // Gắn các thẻ và danh sách vào vùng tổng quan.
  host.innerHTML = '<div class="dashboard-stats">' + stats + '</div><div class="dashboard-panels"><section class="card"><h3>Lượt mượn theo tháng</h3><p class="muted">Sáu tháng gần đây</p>'+ chart + '</section><section class="card"><h3>Phiếu mượn gần đây</h3><ul class="recent-list">' + list + '</ul></section></div>'; // Cập nhật nội dung HTML của host.
} // Hiển thị số liệu tổng quan.

export { icon, renderDashboard };
