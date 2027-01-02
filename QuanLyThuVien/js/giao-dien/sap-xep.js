// Sắp xếp
import { $, $$, esc } from './giao-dien.js';

// Sắp xếp — JavaScript thuần.

// Sắp xếp
const vi = new Intl.Collator('vi', { numeric: true }); // Gán giá trị ban đầu cho vi.
const isEmpty = function (v) { return v === null || v === undefined || v === '' || (typeof v === 'number' && Number.isNaN(v)); }; // Khai báo hàm isEmpty.
const isNum = function (v) { return /^-?\d+(\.\d+)?$/.test(String(v).trim()); }; // Khai báo hàm isNum.
const Sort = (function () {
  // So sánh tiền tố chữ trước, sau đó so sánh phần số theo giá trị số.
  function compareCode(a, b) { // So sánh mã theo chữ và số.
    const split = function (v) { return String(v).trim().match(/^([^0-9]*)([0-9]+)$/); }; // Khai báo hàm split.
    const x = split(a), y = split(b); // Gọi split; lưu vào x.
    if (!x || !y) return vi.compare(String(a), String(b)); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const prefix = vi.compare(x[1], y[1]); // Gọi vi.compare; lưu vào prefix.
    if (prefix) return prefix; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const nx = x[2].replace(/^0+(?=\d)/, ''), ny = y[2].replace(/^0+(?=\d)/, ''); // Gọi .replace; lưu vào nx.
    return nx.length - ny.length || (nx < ny ? -1 : nx > ny ? 1 : 0) || vi.compare(String(a), String(b)); // Trả về số phần tử của nx - số phần tử của ny hoặc kết quả xử lý hoặc Gọi vi.compare.
  } // So sánh mã theo tiền tố và phần số.

  function compare(a, b, type) { // Khai báo hàm compare.
    if (type === 'code') return compareCode(a, b); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (type === 'num') return Number(a) - Number(b); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (type === 'date') return a < b ? -1 : a > b ? 1 : 0; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (type === 'auto' && isNum(a) && isNum(b)) return Number(a) - Number(b); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    return vi.compare(String(a), String(b)); // Trả về Gọi vi.compare.
  } // So sánh hai giá trị.

  /** Sắp xếp tại chỗ rồi trả về chính mảng đó */
  function sort(list, state, cols) { // Khai báo hàm sort.
    const c = cols[state.key]; // Gán giá trị ban đầu cho c.
    if (!c) return list; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const dau = cols[Object.keys(cols)[0]]; // cột đầu tiên dùng để phân thứ tự khi giá trị bằng nhau
    const sign = state.dir === 'desc' ? -1 : 1; // Gán giá trị ban đầu cho sign.
    const hoa = function (x, y) { return dau && dau !== c && !isEmpty(dau.get(x)) && !isEmpty(dau.get(y))
      ? compare(dau.get(x), dau.get(y), dau.type) : 0; };
    return list.sort(function (x, y) {
      const a = c.get(x), b = c.get(y); // Gọi c.get; lưu vào a.
      const ea = isEmpty(a), eb = isEmpty(b); // Gọi isEmpty; lưu vào ea.
      if (ea || eb) return ea && eb ? hoa(x, y) : (ea ? 1 : -1); // ô trống luôn xuống cuối
      return sign * compare(a, b, c.type) || hoa(x, y); // Trả về sign * Gọi compare hoặc Gọi hoa.
    });
  } // Sắp xếp danh sách theo trạng thái cột.

  return { sort, compare }; // Trả về kết quả xử lý.
})();

// Điều khiển sắp xếp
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
const SortUI = (function () {
  const vi = new Intl.Collator('vi', { numeric: true }); // Gán giá trị ban đầu cho vi.
  const isEmpty = function (v) { return v === null || v === undefined || v === '' || (typeof v === 'number' && Number.isNaN(v)); }; // Khai báo hàm isEmpty.
  const isNum = function (v) { return /^-?\d+(\.\d+)?$/.test(String(v).trim()); }; // Khai báo hàm isNum.
  const NHAN = { // Tạo nhóm giá trị NHAN.
    text: ['A → Z', 'Z → A'],
    num: ['Thấp → Cao', 'Cao → Thấp'],
    date: ['Cũ → Mới', 'Mới → Cũ'],
    auto: ['Tăng dần', 'Giảm dần']
  };

  const sort = Sort.sort, compare = Sort.compare; // Gán giá trị ban đầu cho các biến.
  /** Gắn điều khiển sắp xếp. host: nơi vẽ ô chọn + nút đổi chiều (tùy chọn); table: bảng có <th data-key="..."> (tùy chọn) */
  function mount(options) {
    const host = options.host, table = options.table, cols = options.cols;
    const state = options.state, onChange = options.onChange; // Đọc cấu hình sắp xếp. // Khai báo hàm mount.
    const keys = Object.keys(cols); // Gọi Object.keys; lưu vào keys.
    if (host) { // Mở nhánh khi điều kiện đúng.
      host.classList.add('sort-ctl'); // Gọi host.classList.add để thêm dữ liệu.
      host.innerHTML = '<span>Sắp xếp theo</span><select title="Tiêu chí sắp xếp">' +
        keys.map(function (k) { return `<option value="${esc(k)}">${esc(cols[k].label)}</option>`; }).join('') +
        '</select><button type="button" class="btn sort-dir"></button>'; // Cập nhật nội dung HTML của host.
    }
    const sel = host ? $('select', host) : null; // Gán giá trị ban đầu cho sel.
    const btn = host ? $('.sort-dir', host) : null; // Gán giá trị ban đầu cho btn.
    const heads = table ? $$('th[data-key]', table).filter(function (th) { return cols[th.dataset.key]; }) : []; // Gán giá trị ban đầu cho heads.
    const batDau = function (k) { return cols[k].dir || 'asc'; }; // Khai báo hàm batDau.

    const refresh = function () {
      const c = cols[state.key]; // Gán giá trị ban đầu cho c.
      if (sel) sel.value = state.key; // Nếu sel thì xử lý nhánh này.
      if (btn && c) { // Mở nhánh khi điều kiện đúng.
        const labels = NHAN[c.type] || NHAN.text;
        const tang = labels[0], giam = labels[1]; // Nhãn hai chiều sắp xếp. // Gán giá trị ban đầu cho các biến.
        btn.textContent = state.dir === 'asc' ? '↑ ' + tang : '↓ ' + giam; // Cập nhật văn bản hiển thị của btn.
        btn.title = 'Bấm để đổi chiều sắp xếp'; // Cập nhật title của btn.
      }
      heads.forEach(function (th) {
        const dangXep = th.dataset.key === state.key; // Gán giá trị ban đầu cho dangXep.
        th.dataset.dir = dangXep ? state.dir : ''; // Cập nhật dir của dataset của th.
        th.setAttribute('aria-sort', dangXep ? (state.dir === 'asc' ? 'ascending' : 'descending') : 'none'); // Đặt thuộc tính của th.
      });
    };
    const chon = function (k) {
      if (state.key === k) state.dir = state.dir === 'asc' ? 'desc' : 'asc'; // Cập nhật dir của state.
      else { state.key = k; state.dir = batDau(k); }
      refresh(); onChange(); // Gọi onChange.
    };

    if (sel) sel.onchange = function () { state.key = sel.value; state.dir = batDau(state.key); refresh(); onChange(); }; // Nếu sel thì xử lý nhánh này.
    if (btn) btn.onclick = function () { state.dir = state.dir === 'asc' ? 'desc' : 'asc'; refresh(); onChange(); }; // Nếu btn thì xử lý nhánh này.
    heads.forEach(function (th) {
      th.classList.add('sortable'); // Gọi th.classList.add để thêm dữ liệu.
      th.title = 'Bấm để sắp xếp (bấm lần nữa để đổi chiều)'; // Cập nhật title của th.
      th.onclick = function () { return chon(th.dataset.key); }; // Gắn hàm xử lý khi bấm vào phần tử.
    });
    refresh(); // Gọi refresh.
  } // Gắn điều khiển sắp xếp.

  return { sort, compare, mount }; // Trả về kết quả xử lý.
})();

export { Sort, SortUI };
