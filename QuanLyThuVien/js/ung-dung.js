import { Auth } from './services/DichVuDangNhap.js'; // Nhập các thành phần từ ./services/DichVuDangNhap.js.
import { DB } from './core/CoSoDuLieu.js'; // Nhập các thành phần từ ./core/CoSoDuLieu.js.
import { Staff } from './controllers/DieuKhienThuVien.js'; // Nhập các thành phần từ ./controllers/DieuKhienThuVien.js.
import { $ } from './views/GiaoDienChung.js'; // Nhập các thành phần từ ./views/GiaoDienChung.js.
import { Theme } from './utils/GiaoDienSangToi.js'; // Nhập các thành phần từ ./utils/GiaoDienSangToi.js.

export const App = (() => {
  const pages = [
    ['menu', 'Menu'], ['sach', 'Sách'], ['docgia', 'Đọc giả'],
    ['theloai', 'Thể loại'], ['muontra', 'Mượn trả'],
    ['thongke', 'Thống kê']
  ]; // Khai báo pages và gán giá trị ban đầu.

  const navIcons = {
    "menu": "<rect x=\"3\" y=\"3\" width=\"8\" height=\"8\" rx=\"2\"/><rect x=\"13\" y=\"3\" width=\"8\" height=\"8\" rx=\"2\"/><rect x=\"3\" y=\"13\" width=\"8\" height=\"8\" rx=\"2\"/><rect x=\"13\" y=\"13\" width=\"8\" height=\"8\" rx=\"2\"/>",
    "sach": "<path d=\"M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13\"/>",
    "docgia": "<circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5v1\"/>",
    "theloai": "<path d=\"M3 11 11 3h8l2 2v8l-8 8z\"/><circle cx=\"16.5\" cy=\"7.5\" r=\"1.3\"/>",
    "muontra": "<path d=\"M4 8h15l-4-4m5 12H5l4 4M19 8l-4 4M5 16l4-4\"/>",
    "thongke": "<path d=\"M4 20h17M7 16v-5m5 5V5m5 11V8\"/>"
  }; // Khai báo navIcons và gán giá trị ban đầu.

  /** Hiển thị màn hình đăng nhập hoặc trang quản lý theo đường dẫn. */
  function route() { // Mở khối lệnh của hàm.
    const user = Auth.nhanVien(); // Lấy phiên nhân viên để quyết định hiển thị màn hình đăng nhập hay khu quản lý.
    $('#loginPage').classList.toggle('hidden', !!user); // Gọi .classList.toggle để bật hoặc tắt lớp hiển thị.
    $('#staffHeader').classList.toggle('hidden', !user); // Gọi .classList.toggle để bật hoặc tắt lớp hiển thị.
    $('#staffMain').classList.toggle('hidden', !user); // Gọi .classList.toggle để bật hoặc tắt lớp hiển thị.
    if (!user) { // Mở nhánh khi điều kiện đúng.
      document.title = 'Đăng nhập – Quản lý thư viện'; // Gán giá trị bên phải cho document.title.
      return; // Kết thúc hàm tại đây.
    } // Kiểm tra điều kiện để chọn nhánh xử lý.
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean); // Bỏ tiền tố hash và tách đường dẫn thành các phần để chọn trang.
    const page = parts[0] === 'quanly' && pages.some(([key]) => key === parts[1]) ? parts[1] : 'menu'; // Chọn khóa trang hợp lệ trong pages, nếu không có thì dùng menu.
    $('#staffName').textContent = user.ten; // Gán giá trị bên phải cho .textContent.
    // Đồng bộ tên trang trên thanh công cụ với đường dẫn đang mở.
    $('#currentPageLabel').textContent = pages.find(([key]) => key === page)[1]; // Gán giá trị bên phải cho .textContent.
    // Đóng sidebar trên điện thoại khi chuyển trang.
    document.body.classList.remove('nav-open'); // Gọi document.body.classList.remove để xóa dữ liệu.
    $('#navToggle').setAttribute('aria-expanded','false'); // Gọi .setAttribute với các tham số.
    $('#staffNav').innerHTML = pages.map(([key, label]) => {
      const active = key === page; // Khai báo active và gán giá trị ban đầu.
      const icon = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + navIcons[key] + '</svg>'; // Khai báo icon và gán giá trị ban đầu.
      return '<a href="#/quanly/' + (key === 'menu' ? '' : key) + '" class="' + (active ? 'active' : '') +
        '"' + (active ? ' aria-current="page"' : '') + '>' + icon + '<span>' + label + '</span></a>'; // Trả kết quả về nơi gọi hàm.
    }).join(''); // Cập nhật nội dung HTML của .
    Staff.show(page); // Truyền khóa trang cho Staff để đổi phần HTML đang hiển thị.
  } // Chọn màn hình theo đường dẫn và phiên hiện tại.

  function init() { // Mở khối lệnh của hàm.
    Theme.init(); // Gọi Theme.init với các tham số.
    // Nút Menu mở hoặc đóng sidebar trên màn hình nhỏ.
    $('#navToggle').addEventListener('click', () => {
      const open = document.body.classList.toggle('nav-open'); // Khai báo open và gán giá trị ban đầu.
      $('#navToggle').setAttribute('aria-expanded', String(open)); // Gọi .setAttribute với các tham số.
    }); // Gọi .addEventListener để gắn hàm xử lý sự kiện.
    document.addEventListener('click', e => {
      if (document.body.classList.contains('nav-open') && (e.target.closest('#staffNav a') || !e.target.closest('#staffHeader, #navToggle'))) { // Mở nhánh khi điều kiện đúng.
        document.body.classList.remove('nav-open'); // Gọi document.body.classList.remove để xóa dữ liệu.
        $('#navToggle').setAttribute('aria-expanded','false'); // Gọi .setAttribute với các tham số.
      } // Kiểm tra điều kiện để chọn nhánh xử lý.
    }); // Gọi document.addEventListener để gắn hàm xử lý sự kiện.
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { // Mở nhánh khi điều kiện đúng.
        document.body.classList.remove('nav-open'); // Gọi document.body.classList.remove để xóa dữ liệu.
        $('#navToggle').setAttribute('aria-expanded','false'); // Gọi .setAttribute với các tham số.
      } // Kiểm tra điều kiện để chọn nhánh xử lý.
    }); // Khởi tạo màu giao diện và nút chuyển sáng tối.
    Staff.init(); // Gắn sự kiện cho các màn hình quản lý.
    DB.onSync = () => { if (Auth.nhanVien()) Staff.refresh(); else route(); }; // Gán giá trị bên phải cho DB.onSync.
    $('#formLogin').addEventListener('submit', (event) => {
      event.preventDefault(); // Gọi event.preventDefault với các tham số.
      const result = Auth.dangNhap($('#lgTk').value, $('#lgMk').value); // Gửi giá trị hai ô nhập cho dịch vụ đăng nhập, nhận kết quả ok hoặc loi.
      $('#loginError').textContent = result.loi || ''; // Gán giá trị bên phải cho .textContent.
      if (result.loi) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
      $('#formLogin').reset(); // Gọi .reset với các tham số.
      location.hash = '#/quanly'; // Đặt đường dẫn về menu quản lý sau khi đăng nhập thành công.
      route(); // Gọi route với các tham số.
    }); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
    const logout = () => {
      Auth.logout(); // Kết thúc phiên đăng nhập.
      location.hash = '#/'; // Gán giá trị bên phải cho location.hash.
      $('#loginError').textContent = ''; // Gán giá trị bên phải cho .textContent.
      route(); // Gọi route với các tham số.
    }; // Khai báo logout và gán giá trị ban đầu.
    $('#logoutBtn').addEventListener('click', logout); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
    window.addEventListener('hashchange', route); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
    route(); // Gọi route với các tham số.
  } // Gắn sự kiện và chuẩn bị màn hình.
  document.addEventListener('DOMContentLoaded', init); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
  return { route }; // Trả kết quả về nơi gọi hàm.
})(); // Khai báo App và gán giá trị ban đầu.
