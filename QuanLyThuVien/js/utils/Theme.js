const KEY = 'qltv_theme';
const sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>';
const moon = '<path d="M20.5 14.5A8.7 8.7 0 0 1 9.5 3.5a8.8 8.8 0 1 0 11 11z"/>';

export const Theme = (() => {
  let current = 'light';
  const media = () => typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function saved() {
    try { return localStorage.getItem(KEY); } catch (_) { return null; }
  } // Đọc lựa chọn màu đã lưu.
  function apply(theme) {
    current = theme === 'dark' ? 'dark' : 'light'; // Cập nhật current bằng giá trị bên phải.
    document.documentElement.dataset.theme = current; // Cập nhật document.documentElement.dataset.theme bằng giá trị bên phải.
    const button = document.querySelector('#themeToggle');
    const next = current === 'dark' ? 'sáng' : 'tối';
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      (current === 'dark' ? sun : moon) + '</svg><span>' + (current === 'dark' ? 'Sáng' : 'Tối') + '</span>'; // Cập nhật nội dung HTML của button.
    button.setAttribute('aria-label', 'Chuyển sang giao diện ' + next); // Gọi button.setAttribute với các đối số ở đây.
    button.title = 'Chuyển sang giao diện ' + next; // Cập nhật button.title bằng giá trị bên phải.
  } // Áp dụng chế độ màu.
  function init() {
    const preference = saved();
    const system = media();
    apply(preference === 'dark' || preference === 'light' ? preference : system?.matches ? 'dark' : 'light'); // Gọi apply với các đối số ở đây.
    document.querySelector('#themeToggle').addEventListener('click', () => {
      const next = current === 'dark' ? 'light' : 'dark';
      apply(next); // Gọi apply với các đối số ở đây.
      try { localStorage.setItem(KEY, next); } catch (_) {}
    }); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
    system?.addEventListener?.('change', e => { if (!saved()) apply(e.matches ? 'dark' : 'light'); });
    window.addEventListener('storage', e => { if (e.key === KEY) apply(saved() || (media()?.matches ? 'dark' : 'light')); }); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
  } // Gắn sự kiện và chuẩn bị màn hình.
  return { init }; // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
})(); // Khai báo Theme và gán giá trị bên phải để dùng trong phần xử lý tiếp theo.
