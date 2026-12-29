import { Sort } from '../utils/SapXep.js'; // Nhập các thành phần từ ../utils/SapXep.js.
import { $, $$, esc } from "./GiaoDienChung.js"; // Nhập các thành phần từ ./GiaoDienChung.js.
'use strict'; // Thực hiện câu lệnh.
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
  const vi = new Intl.Collator('vi', { numeric: true }); // Khai báo vi và gán giá trị ban đầu.
  const isEmpty = (v) => v === null || v === undefined || v === '' || (typeof v === 'number' && Number.isNaN(v)); // Khai báo isEmpty và gán giá trị ban đầu.
  const isNum = (v) => /^-?\d+(\.\d+)?$/.test(String(v).trim()); // Khai báo isNum và gán giá trị ban đầu.
  const NHAN = {
    text: ['A → Z', 'Z → A'],
    num: ['Thấp → Cao', 'Cao → Thấp'],
    date: ['Cũ → Mới', 'Mới → Cũ'],
    auto: ['Tăng dần', 'Giảm dần']
  }; // Khai báo NHAN và gán giá trị ban đầu.

  const { sort, compare } = Sort; // Khai báo biến và gán giá trị ban đầu.
  /** Gắn điều khiển sắp xếp. host: nơi vẽ ô chọn + nút đổi chiều (tùy chọn); table: bảng có <th data-key="..."> (tùy chọn) */
  function mount({ host, table, cols, state, onChange }) { // Mở khối lệnh của hàm.
    const keys = Object.keys(cols); // Khai báo keys và gán giá trị ban đầu.
    if (host) { // Mở nhánh khi điều kiện đúng.
      host.classList.add('sort-ctl'); // Gọi host.classList.add để thêm dữ liệu.
      host.innerHTML = '<span>Sắp xếp theo</span><select title="Tiêu chí sắp xếp">' +
        keys.map((k) => `<option value="${esc(k)}">${esc(cols[k].label)}</option>`).join('') +
        '</select><button type="button" class="btn sort-dir"></button>'; // Cập nhật nội dung HTML của host.
    } // Kiểm tra điều kiện để chọn nhánh xử lý.
    const sel = host ? $('select', host) : null; // Khai báo sel và gán giá trị ban đầu.
    const btn = host ? $('.sort-dir', host) : null; // Khai báo btn và gán giá trị ban đầu.
    const heads = table ? $$('th[data-key]', table).filter((th) => cols[th.dataset.key]) : []; // Khai báo heads và gán giá trị ban đầu.
    const batDau = (k) => cols[k].dir || 'asc'; // Khai báo batDau và gán giá trị ban đầu.

    const refresh = () => {
      const c = cols[state.key]; // Khai báo c và gán giá trị ban đầu.
      if (sel) sel.value = state.key; // Kiểm tra điều kiện để chọn nhánh xử lý.
      if (btn && c) { // Mở nhánh khi điều kiện đúng.
        const [tang, giam] = NHAN[c.type] || NHAN.text; // Khai báo biến và gán giá trị ban đầu.
        btn.textContent = state.dir === 'asc' ? '↑ ' + tang : '↓ ' + giam; // Gán giá trị bên phải cho btn.textContent.
        btn.title = 'Bấm để đổi chiều sắp xếp'; // Gán giá trị bên phải cho btn.title.
      } // Kiểm tra điều kiện để chọn nhánh xử lý.
      heads.forEach((th) => {
        const dangXep = th.dataset.key === state.key; // Khai báo dangXep và gán giá trị ban đầu.
        th.dataset.dir = dangXep ? state.dir : ''; // Gán giá trị bên phải cho th.dataset.dir.
        th.setAttribute('aria-sort', dangXep ? (state.dir === 'asc' ? 'ascending' : 'descending') : 'none'); // Gọi th.setAttribute với các tham số.
      }); // Gọi heads.forEach với các tham số.
    }; // Khai báo refresh và gán giá trị ban đầu.
    const chon = (k) => {
      if (state.key === k) state.dir = state.dir === 'asc' ? 'desc' : 'asc'; // Gán giá trị bên phải cho state.dir.
      else { state.key = k; state.dir = batDau(k); } // Kiểm tra điều kiện để chọn nhánh xử lý.
      refresh(); onChange(); // Gọi onChange với các tham số.
    }; // Khai báo chon và gán giá trị ban đầu.

    if (sel) sel.onchange = () => { state.key = sel.value; state.dir = batDau(state.key); refresh(); onChange(); }; // Kiểm tra điều kiện để chọn nhánh xử lý.
    if (btn) btn.onclick = () => { state.dir = state.dir === 'asc' ? 'desc' : 'asc'; refresh(); onChange(); }; // Kiểm tra điều kiện để chọn nhánh xử lý.
    heads.forEach((th) => {
      th.classList.add('sortable'); // Gọi th.classList.add để thêm dữ liệu.
      th.title = 'Bấm để sắp xếp (bấm lần nữa để đổi chiều)'; // Gán giá trị bên phải cho th.title.
      th.onclick = () => chon(th.dataset.key); // Gắn hàm xử lý khi bấm vào phần tử.
    }); // Gọi heads.forEach với các tham số.
    refresh(); // Gọi refresh với các tham số.
  } // Gắn điều khiển sắp xếp.

  return { sort, compare, mount }; // Trả kết quả về nơi gọi hàm.
})(); // Khai báo SortUI và gán giá trị ban đầu.
