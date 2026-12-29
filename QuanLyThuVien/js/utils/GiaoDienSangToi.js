const KEY = 'qltv_theme'; // Khai báo KEY và gán giá trị ban đầu.
const sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>'; // Khai báo sun và gán giá trị ban đầu.
const moon = '<path d="M20.5 14.5A8.7 8.7 0 0 1 9.5 3.5a8.8 8.8 0 1 0 11 11z"/>'; // Khai báo moon và gán giá trị ban đầu.

export const Theme = (() => {
  let current = 'light'; // Khai báo current và gán giá trị ban đầu.
  const media = () => typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null; // Khai báo media và gán giá trị ban đầu.
  function saved() { // Mở khối lệnh của hàm.
    try { return localStorage.getItem(KEY); } catch (_) { return null; }
  } // Đọc lựa chọn màu đã lưu.
  function apply(theme) { // Mở khối lệnh của hàm.
    current = theme === 'dark' ? 'dark' : 'light'; // Gán giá trị bên phải cho current.
    document.documentElement.dataset.theme = current; // Gán giá trị bên phải cho document.documentElement.dataset.theme.
    const button = document.querySelector('#themeToggle'); // Khai báo button và gán giá trị ban đầu.
    const next = current === 'dark' ? 'sáng' : 'tối'; // Khai báo next và gán giá trị ban đầu.
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      (current === 'dark' ? sun : moon) + '</svg><span>' + (current === 'dark' ? 'Sáng' : 'Tối') + '</span>'; // Cập nhật nội dung HTML của button.
    button.setAttribute('aria-label', 'Chuyển sang giao diện ' + next); // Gọi button.setAttribute với các tham số.
    button.title = 'Chuyển sang giao diện ' + next; // Gán giá trị bên phải cho button.title.
  } // Áp dụng chế độ màu.
  function init() { // Mở khối lệnh của hàm.
    const preference = saved(); // Khai báo preference và gán giá trị ban đầu.
    const system = media(); // Khai báo system và gán giá trị ban đầu.
    apply(preference === 'dark' || preference === 'light' ? preference : system?.matches ? 'dark' : 'light'); // Gọi apply với các tham số.
    document.querySelector('#themeToggle').addEventListener('click', () => {
      const next = current === 'dark' ? 'light' : 'dark'; // Khai báo next và gán giá trị ban đầu.
      apply(next); // Gọi apply với các tham số.
      try { localStorage.setItem(KEY, next); } catch (_) {}
    }); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
    system?.addEventListener?.('change', e => { if (!saved()) apply(e.matches ? 'dark' : 'light'); }); // Thực hiện câu lệnh.
    window.addEventListener('storage', e => { if (e.key === KEY) apply(saved() || (media()?.matches ? 'dark' : 'light')); }); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
  } // Gắn sự kiện và chuẩn bị màn hình.
  return { init }; // Trả kết quả về nơi gọi hàm.
})(); // Khai báo Theme và gán giá trị ban đầu.
