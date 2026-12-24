import { Auth } from './services/AuthService.js'; // Nhập Auth từ ./services/AuthService.js.
import { DB } from './core/Database.js'; // Nhập DB từ ./core/Database.js.
import { Staff } from './controllers/StaffController.js'; // Nhập Staff từ ./controllers/StaffController.js.
import { $ } from './views/UI.js'; // Nhập $ từ ./views/UI.js.
import { Theme } from './utils/Theme.js'; // Nhập Theme từ ./utils/Theme.js.

export const App = (() => {
  const pages = [
    ['menu', 'Menu'], ['sach', 'Sách'], ['docgia', 'Đọc giả'],
    ['theloai', 'Thể loại'], ['muontra', 'Mượn trả'],
    ['thongke', 'Thống kê']
  ];

  const navIcons = {
    "menu": "<rect x=\"3\" y=\"3\" width=\"8\" height=\"8\" rx=\"2\"/><rect x=\"13\" y=\"3\" width=\"8\" height=\"8\" rx=\"2\"/><rect x=\"3\" y=\"13\" width=\"8\" height=\"8\" rx=\"2\"/><rect x=\"13\" y=\"13\" width=\"8\" height=\"8\" rx=\"2\"/>",
    "sach": "<path d=\"M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13\"/>",
    "docgia": "<circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5v1\"/>",
    "theloai": "<path d=\"M3 11 11 3h8l2 2v8l-8 8z\"/><circle cx=\"16.5\" cy=\"7.5\" r=\"1.3\"/>",
    "muontra": "<path d=\"M4 8h15l-4-4m5 12H5l4 4M19 8l-4 4M5 16l4-4\"/>",
    "thongke": "<path d=\"M4 20h17M7 16v-5m5 5V5m5 11V8\"/>"
  };

  /** Hiển thị màn hình đăng nhập hoặc trang quản lý theo đường dẫn. */
  function route() {
    const user = Auth.nhanVien(); // Lấy phiên nhân viên để quyết định hiển thị màn hình đăng nhập hay khu quản lý.
    $('#loginPage').classList.toggle('hidden', !!user); // Gọi .classList.toggle với các đối số ở đây.
    $('#staffHeader').classList.toggle('hidden', !user); // Gọi .classList.toggle với các đối số ở đây.
    $('#staffMain').classList.toggle('hidden', !user); // Gọi .classList.toggle với các đối số ở đây.
    if (!user) {
      document.title = 'Đăng nhập – Quản lý thư viện'; // Cập nhật document.title bằng giá trị bên phải.
      return; // Kết thúc hàm tại đây.
    }
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean); // Bỏ tiền tố hash và tách đường dẫn thành các phần để chọn trang.
    const page = parts[0] === 'quanly' && pages.some(([key]) => key === parts[1]) ? parts[1] : 'menu'; // Chọn khóa trang hợp lệ trong pages, nếu không có thì dùng menu.
    $('#staffName').textContent = user.ten; // Cập nhật .textContent bằng giá trị bên phải.
    $('#staffNav').innerHTML = pages.map(([key, label]) => {
      const active = key === page;
      const icon = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + navIcons[key] + '</svg>';
      return '<a href="#/quanly/' + (key === 'menu' ? '' : key) + '" class="' + (active ? 'active' : '') +
        '"' + (active ? ' aria-current="page"' : '') + '>' + icon + '<span>' + label + '</span></a>'; // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
    }).join(''); // Cập nhật nội dung HTML của .
    Staff.show(page); // Truyền khóa trang cho Staff để đổi phần HTML đang hiển thị.
  } // Chọn màn hình theo đường dẫn và phiên hiện tại.

  function init() {
    Theme.init(); // Khởi tạo màu giao diện và nút chuyển sáng tối.
    Staff.init(); // Gắn sự kiện cho các màn hình quản lý.
    DB.onSync = () => { if (Auth.nhanVien()) Staff.refresh(); else route(); }; // Cập nhật DB.onSync bằng giá trị bên phải.
    $('#formLogin').addEventListener('submit', (event) => {
      event.preventDefault(); // Gọi event.preventDefault với các đối số ở đây.
      const result = Auth.dangNhap($('#lgTk').value, $('#lgMk').value); // Gửi giá trị hai ô nhập cho dịch vụ đăng nhập, nhận kết quả ok hoặc loi.
      $('#loginError').textContent = result.loi || ''; // Cập nhật .textContent bằng giá trị bên phải.
      if (result.loi) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
      $('#formLogin').reset(); // Gọi .reset với các đối số ở đây.
      location.hash = '#/quanly'; // Đặt đường dẫn về menu quản lý sau khi đăng nhập thành công.
      route(); // Gọi route với các đối số ở đây.
    }); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
    const logout = () => {
      Auth.logout(); // Kết thúc phiên đăng nhập.
      location.hash = '#/'; // Cập nhật location.hash bằng giá trị bên phải.
      $('#loginError').textContent = ''; // Cập nhật .textContent bằng giá trị bên phải.
      route(); // Gọi route với các đối số ở đây.
    };
    $('#logoutBtn').addEventListener('click', logout); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
    window.addEventListener('hashchange', route); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
    route(); // Gọi route với các đối số ở đây.
  } // Gắn sự kiện và chuẩn bị màn hình.
  document.addEventListener('DOMContentLoaded', init); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
  return { route }; // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
})(); // Khai báo App và gán giá trị bên phải để dùng trong phần xử lý tiếp theo.
