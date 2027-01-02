// Khởi động ứng dụng — JavaScript thuần.
import { Auth } from './dang-nhap/auth.js';
import { DB } from './du-lieu/db.js';
import { Staff } from './quan-ly/dieu-huong.js';
import { $ } from './giao-dien/giao-dien.js';
import { Theme } from './giao-dien/sang-toi.js';

// Khởi động ứng dụng
const App = (function () {
  const pages = [
    ['menu', 'Menu'], ['sach', 'Sách'], ['docgia', 'Đọc giả'],
    ['theloai', 'Thể loại'], ['muontra', 'Mượn trả'],
    ['thongke', 'Thống kê']
  ];

  const navIcons = { // Tạo nhóm giá trị navIcons.
    "menu": "<rect x=\"3\" y=\"3\" width=\"8\" height=\"8\" rx=\"2\"/><rect x=\"13\" y=\"3\" width=\"8\" height=\"8\" rx=\"2\"/><rect x=\"3\" y=\"13\" width=\"8\" height=\"8\" rx=\"2\"/><rect x=\"13\" y=\"13\" width=\"8\" height=\"8\" rx=\"2\"/>",
    "sach": "<path d=\"M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13\"/>",
    "docgia": "<circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5v1\"/>",
    "theloai": "<path d=\"M3 11 11 3h8l2 2v8l-8 8z\"/><circle cx=\"16.5\" cy=\"7.5\" r=\"1.3\"/>",
    "muontra": "<path d=\"M4 8h15l-4-4m5 12H5l4 4M19 8l-4 4M5 16l4-4\"/>",
    "thongke": "<path d=\"M4 20h17M7 16v-5m5 5V5m5 11V8\"/>"
  };

  /** Hiển thị màn hình đăng nhập hoặc trang quản lý theo đường dẫn. */
  function route() { // Chọn màn hình theo đường dẫn.
    const user = Auth.nhanVien(); // Lấy phiên nhân viên để quyết định hiển thị màn hình đăng nhập hay khu quản lý.
    $('#loginPage').classList.toggle('hidden', !!user); // Gọi .classList.toggle để bật hoặc tắt lớp hiển thị.
    $('#staffHeader').classList.toggle('hidden', !user); // Gọi .classList.toggle để bật hoặc tắt lớp hiển thị.
    $('#staffMain').classList.toggle('hidden', !user); // Gọi .classList.toggle để bật hoặc tắt lớp hiển thị.
    if (!user) { // Mở nhánh khi điều kiện đúng.
      document.title = 'Đăng nhập – Quản lý thư viện'; // Cập nhật title của document.
      return; // Kết thúc hàm tại đây.
    }
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean); // Bỏ tiền tố hash và tách đường dẫn thành các phần để chọn trang.
    const page = parts[0] === 'quanly' && pages.some(function (item) { return item[0] === parts[1]; }) ? parts[1] : 'menu'; // Chọn khóa trang hợp lệ trong pages, nếu không có thì dùng menu.
    $('#staffName').textContent = user.ten; // Cập nhật văn bản của phần tử.
    // Đồng bộ tên trang trên thanh công cụ với đường dẫn đang mở.
    $('#currentPageLabel').textContent = pages.find(function (item) { return item[0] === page; })[1]; // Cập nhật văn bản của phần tử.
    // Đóng sidebar trên điện thoại khi chuyển trang.
    document.body.classList.remove('nav-open'); // Gọi document.body.classList.remove để xóa dữ liệu.
    $('#navToggle').setAttribute('aria-expanded','false'); // Đặt thuộc tính cho phần tử.
    $('#staffNav').innerHTML = pages.map(function (item) {
      const key = item[0]; // Mã trang.
      const label = item[1]; // Tên hiển thị.
      const active = key === page; // Gán giá trị ban đầu cho active.
      const icon = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + navIcons[key] + '</svg>'; // Gán giá trị ban đầu cho icon.
      return '<a href="#/quanly/' + (key === 'menu' ? '' : key) + '" class="' + (active ? 'active' : '') +
        '"' + (active ? ' aria-current="page"' : '') + '>' + icon + '<span>' + label + '</span></a>';
    }).join(''); // Cập nhật nội dung HTML của .
    Staff.show(page); // Truyền khóa trang cho Staff để đổi phần HTML đang hiển thị.
  } // Chọn màn hình theo đường dẫn và phiên hiện tại.

  function init() { // Gắn sự kiện và chuẩn bị màn hình.
    Theme.init(); // Khởi tạo của Theme.
    // Nút Menu mở hoặc đóng sidebar trên màn hình nhỏ.
    $('#navToggle').addEventListener('click', function () {
      const open = document.body.classList.toggle('nav-open'); // Bật hoặc tắt trạng thái của document; lưu vào open.
      $('#navToggle').setAttribute('aria-expanded', String(open)); // Đặt thuộc tính cho phần tử.
    }); // Gọi .addEventListener để gắn hàm xử lý sự kiện.
    document.addEventListener('click', function (e) {
      if (document.body.classList.contains('nav-open') && (e.target.closest('#staffNav a') || !e.target.closest('#staffHeader, #navToggle'))) { // Mở nhánh khi điều kiện đúng.
        document.body.classList.remove('nav-open'); // Gọi document.body.classList.remove để xóa dữ liệu.
        $('#navToggle').setAttribute('aria-expanded','false'); // Đặt thuộc tính cho phần tử.
      }
    }); // Gọi document.addEventListener để gắn hàm xử lý sự kiện.
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { // Mở nhánh khi điều kiện đúng.
        document.body.classList.remove('nav-open'); // Gọi document.body.classList.remove để xóa dữ liệu.
        $('#navToggle').setAttribute('aria-expanded','false'); // Đặt thuộc tính cho phần tử.
      }
    }); // Khởi tạo màu giao diện và nút chuyển sáng tối.
    Staff.init(); // Gắn sự kiện cho các màn hình quản lý.
    DB.onSync = function () { if (Auth.nhanVien()) Staff.refresh(); else route(); }; // Cập nhật onSync của DB.
    $('#formLogin').addEventListener('submit', function (event) {
      event.preventDefault(); // Gọi event.preventDefault.
      const result = Auth.dangNhap($('#lgTk').value, $('#lgMk').value); // Gửi giá trị hai ô nhập cho dịch vụ đăng nhập, nhận kết quả ok hoặc loi.
      $('#loginError').textContent = result.loi || ''; // Cập nhật văn bản của phần tử.
      if (result.loi) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
      $('#formLogin').reset(); // Gọi .reset.
      location.hash = '#/quanly'; // Đặt đường dẫn về menu quản lý sau khi đăng nhập thành công.
      route(); // Chuyển trang của dữ liệu.
    });
    const logout = function () {
      Auth.logout(); // Kết thúc phiên đăng nhập.
      location.hash = '#/'; // Cập nhật hash của location.
      $('#loginError').textContent = ''; // Cập nhật văn bản của phần tử.
      route(); // Chuyển trang của dữ liệu.
    };
    $('#logoutBtn').addEventListener('click', logout); // Gắn hàm xử lý sự kiện.
    window.addEventListener('hashchange', route); // Gắn hàm xử lý sự kiện.
    route(); // Chuyển trang của dữ liệu.
  } // Gắn sự kiện và chuẩn bị màn hình.
  document.addEventListener('DOMContentLoaded', init); // Gắn hàm xử lý sự kiện.
  return { route }; // Trả về kết quả xử lý.
})();

export { App };
