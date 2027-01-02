// Chế độ sáng tối


// Sáng và tối — JavaScript thuần.

// Sáng và tối
const THEME_KEY = 'qltv_theme'; // Gán giá trị ban đầu cho THEME_KEY.
const sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>'; // Gán giá trị ban đầu cho sun.
const moon = '<path d="M20.5 14.5A8.7 8.7 0 0 1 9.5 3.5a8.8 8.8 0 1 0 11 11z"/>'; // Gán giá trị ban đầu cho moon.

const Theme = (function () {
  let current = 'light'; // Gán giá trị ban đầu cho current.
  const media = function () { return typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null; }; // Khai báo hàm media.
  function saved() { // Đọc chế độ màu đã lưu.
    try { return localStorage.getItem(THEME_KEY); } catch (_) { return null; } // Thử thực hiện khối lệnh.
  } // Đọc lựa chọn màu đã lưu.
  function apply(theme) { // Áp dụng chế độ màu.
    current = theme === 'dark' ? 'dark' : 'light'; // Cập nhật chế độ hiện tại.
    document.documentElement.dataset.theme = current; // Cập nhật theme của dataset của documentElement của document.
    const button = document.querySelector('#themeToggle'); // Tìm phần tử giao diện; lưu vào button.
    const next = current === 'dark' ? 'sáng' : 'tối'; // Gán giá trị ban đầu cho next.
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      (current === 'dark' ? sun : moon) + '</svg><span>' + (current === 'dark' ? 'Sáng' : 'Tối') + '</span>'; // Cập nhật nội dung HTML của button.
    button.setAttribute('aria-label', 'Chuyển sang giao diện ' + next); // Đặt thuộc tính của button.
    button.title = 'Chuyển sang giao diện ' + next; // Cập nhật title của nút.
  } // Áp dụng chế độ màu.
  function init() { // Gắn sự kiện và chuẩn bị màn hình.
    const preference = saved(); // Gọi saved; lưu vào preference.
    const system = media(); // Gọi media; lưu vào system.
    apply(preference === 'dark' || preference === 'light' ? preference : system && system.matches ? 'dark' : 'light'); // Áp dụng chế độ màu đã chọn.
    document.querySelector('#themeToggle').addEventListener('click', function () {
      const next = current === 'dark' ? 'light' : 'dark'; // Gán giá trị ban đầu cho next.
      apply(next); // Áp dụng chế độ màu đã chọn.
      try { localStorage.setItem(THEME_KEY, next); } catch (_) {} // Thử thực hiện khối lệnh.
    });
    if (system && system.addEventListener) {
      system.addEventListener('change', function (e) { if (!saved()) apply(e.matches ? 'dark' : 'light'); });
    } // Thực hiện câu lệnh.
    window.addEventListener('storage', function (e) {
      if (e.key === THEME_KEY) {
        const system = media(); // Đọc chế độ màu của thiết bị.
        apply(saved() || (system && system.matches ? 'dark' : 'light'));
      }
    }); // Gắn hàm xử lý sự kiện.
  } // Gắn sự kiện và chuẩn bị màn hình.
  return { init }; // Trả về kết quả xử lý.
})();

export { Theme };
