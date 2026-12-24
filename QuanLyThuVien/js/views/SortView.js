import { Sort } from '../utils/Sort.js'; // Nhập Sort từ ../utils/Sort.js.
import { $, $$, esc } from "./UI.js"; // Nhập $, $$, esc từ ./UI.js.
'use strict';
/**
 * Sắp xếp dùng chung cho MỌI danh sách (trang quản lý trong khu quản lý).
 *
 *  - Chữ:  theo bảng chữ cái tiếng Việt (a, à, á, ả, ã, ạ, ă, â, b, c, d, đ, e, ê...), "S002" đứng trước "S010"
 *  - Số:   tăng dần (nhỏ → lớn) hoặc giảm dần (lớn → nhỏ), so sánh theo giá trị số chứ không theo chữ
 *  - Ngày: cũ → mới hoặc mới → cũ
 *  - Ô trống (chưa có ngày trả, chưa nhập năm...) luôn nằm CUỐI danh sách, bất kể chiều sắp xếp
 *
 * Cách dùng:
 *   const state = { key: 'ten', dir: 'asc' };
 *   const COLS = { ten: { label: 'Tên', type: 'text', get: (x) => x.ten }, ... };
 *   SortUI.mount({ host, table, cols: COLS, state, onChange: render });   // gắn ô chọn + nút đổi chiều + tiêu đề cột bấm được
 *   SortUI.sort(danhSach, state, COLS);                                    // gọi trong hàm render
 */
export const SortUI = (() => {
  const vi = new Intl.Collator('vi', { numeric: true });
  const isEmpty = (v) => v === null || v === undefined || v === '' || (typeof v === 'number' && Number.isNaN(v));
  const isNum = (v) => /^-?\d+(\.\d+)?$/.test(String(v).trim());
  const NHAN = {
    text: ['A → Z', 'Z → A'],
    num: ['Thấp → Cao', 'Cao → Thấp'],
    date: ['Cũ → Mới', 'Mới → Cũ'],
    auto: ['Tăng dần', 'Giảm dần']
  };

  const { sort, compare } = Sort;
  /** Gắn điều khiển sắp xếp. host: nơi vẽ ô chọn + nút đổi chiều (tùy chọn); table: bảng có <th data-key="..."> (tùy chọn) */
  function mount({ host, table, cols, state, onChange }) {
    const keys = Object.keys(cols);
    if (host) {
      host.classList.add('sort-ctl'); // Gọi host.classList.add với các đối số ở đây.
      host.innerHTML = '<span>Sắp xếp theo</span><select title="Tiêu chí sắp xếp">' +
        keys.map((k) => `<option value="${esc(k)}">${esc(cols[k].label)}</option>`).join('') +
        '</select><button type="button" class="btn sort-dir"></button>'; // Cập nhật nội dung HTML của host.
    }
    const sel = host ? $('select', host) : null;
    const btn = host ? $('.sort-dir', host) : null;
    const heads = table ? $$('th[data-key]', table).filter((th) => cols[th.dataset.key]) : [];
    const batDau = (k) => cols[k].dir || 'asc';

    const refresh = () => {
      const c = cols[state.key];
      if (sel) sel.value = state.key;
      if (btn && c) {
        const [tang, giam] = NHAN[c.type] || NHAN.text;
        btn.textContent = state.dir === 'asc' ? '↑ ' + tang : '↓ ' + giam; // Cập nhật btn.textContent bằng giá trị bên phải.
        btn.title = 'Bấm để đổi chiều sắp xếp'; // Cập nhật btn.title bằng giá trị bên phải.
      }
      heads.forEach((th) => {
        const dangXep = th.dataset.key === state.key;
        th.dataset.dir = dangXep ? state.dir : ''; // Cập nhật th.dataset.dir bằng giá trị bên phải.
        th.setAttribute('aria-sort', dangXep ? (state.dir === 'asc' ? 'ascending' : 'descending') : 'none'); // Gọi th.setAttribute với các đối số ở đây.
      }); // Duyệt các phần tử và chạy hàm được truyền cho từng phần tử.
    };
    const chon = (k) => {
      if (state.key === k) state.dir = state.dir === 'asc' ? 'desc' : 'asc'; // Cập nhật state.dir bằng giá trị bên phải.
      else { state.key = k; state.dir = batDau(k); }
      refresh(); onChange(); // Gọi onChange với các đối số ở đây.
    };

    if (sel) sel.onchange = () => { state.key = sel.value; state.dir = batDau(state.key); refresh(); onChange(); };
    if (btn) btn.onclick = () => { state.dir = state.dir === 'asc' ? 'desc' : 'asc'; refresh(); onChange(); };
    heads.forEach((th) => {
      th.classList.add('sortable'); // Gọi th.classList.add với các đối số ở đây.
      th.title = 'Bấm để sắp xếp (bấm lần nữa để đổi chiều)'; // Cập nhật th.title bằng giá trị bên phải.
      th.onclick = () => chon(th.dataset.key); // Gắn hàm xử lý khi bấm vào phần tử.
    }); // Duyệt các phần tử và chạy hàm được truyền cho từng phần tử.
    refresh(); // Gọi refresh với các đối số ở đây.
  } // Gắn điều khiển sắp xếp.

  return { sort, compare, mount }; // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
})(); // Khai báo SortUI và gán giá trị bên phải để dùng trong phần xử lý tiếp theo.
