export const Util = {
  pad: (n) => String(n).padStart(2, '0'),
  /** Ngày hôm nay dạng YYYY-MM-DD (giờ địa phương) */
  today() { // Mở khối lệnh của hàm.
    const d = new Date(); // Khai báo d và gán giá trị ban đầu.
    return `${d.getFullYear()}-${this.pad(d.getMonth() + 1)}-${this.pad(d.getDate())}`; // Trả kết quả về nơi gọi hàm.
  },
  addDays(str, n) { // Mở khối lệnh của hàm.
    const [y, m, d] = str.split('-').map(Number); // Khai báo biến và gán giá trị ban đầu.
    const dt = new Date(y, m - 1, d + n); // Khai báo dt và gán giá trị ban đầu.
    return `${dt.getFullYear()}-${this.pad(dt.getMonth() + 1)}-${this.pad(dt.getDate())}`; // Trả kết quả về nơi gọi hàm.
  },
  /** YYYY-MM-DD -> DD/MM/YYYY */
  fmtDate: (s) => (s ? s.split('-').reverse().join('/') : ''),
  blank: (s) => s == null || String(s).trim() === '',
  fmtNum: (n) => Number(n || 0).toLocaleString('vi-VN'),
  contains: (text, kw) => String(text ?? '').toLowerCase().includes(String(kw).toLowerCase()),
  /** Bỏ dấu tiếng Việt + chữ thường, để tìm "dac nhan tam" ra "Đắc Nhân Tâm" */
  fold: (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
}; // Khai báo Util và gán giá trị ban đầu.
