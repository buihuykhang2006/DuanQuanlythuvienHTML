'use strict';
/**
 * Sắp xếp dùng chung cho MỌI danh sách (trang quản lý lẫn cổng đọc sách).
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
const SortUI = (() => {
  const vi = new Intl.Collator('vi', { numeric: true });
  const isEmpty = (v) => v === null || v === undefined || v === '' || (typeof v === 'number' && Number.isNaN(v));
  const isNum = (v) => /^-?\d+(\.\d+)?$/.test(String(v).trim());
  const NHAN = {
    text: ['A → Z', 'Z → A'],
    num: ['Thấp → Cao', 'Cao → Thấp'],
    date: ['Cũ → Mới', 'Mới → Cũ'],
    auto: ['Tăng dần', 'Giảm dần']
  };

  function compare(a, b, type) {
    if (type === 'num') return Number(a) - Number(b);
    if (type === 'date') return a < b ? -1 : a > b ? 1 : 0;
    if (type === 'auto' && isNum(a) && isNum(b)) return Number(a) - Number(b);
    return vi.compare(String(a), String(b));
  }

  /** Sắp xếp tại chỗ rồi trả về chính mảng đó */
  function sort(list, state, cols) {
    const c = cols[state.key];
    if (!c) return list;
    const dau = cols[Object.keys(cols)[0]]; // cột đầu tiên dùng để phân thứ tự khi giá trị bằng nhau
    const sign = state.dir === 'desc' ? -1 : 1;
    const hoa = (x, y) => (dau && dau !== c && !isEmpty(dau.get(x)) && !isEmpty(dau.get(y))
      ? compare(dau.get(x), dau.get(y), dau.type) : 0);
    return list.sort((x, y) => {
      const a = c.get(x), b = c.get(y);
      const ea = isEmpty(a), eb = isEmpty(b);
      if (ea || eb) return ea && eb ? hoa(x, y) : (ea ? 1 : -1); // ô trống luôn xuống cuối
      return sign * compare(a, b, c.type) || hoa(x, y);
    });
  }

  /** Gắn điều khiển sắp xếp. host: nơi vẽ ô chọn + nút đổi chiều (tùy chọn); table: bảng có <th data-key="..."> (tùy chọn) */
  function mount({ host, table, cols, state, onChange }) {
    const keys = Object.keys(cols);
    if (host) {
      host.classList.add('sort-ctl');
      host.innerHTML = '<span>Sắp xếp theo</span><select title="Tiêu chí sắp xếp">' +
        keys.map((k) => `<option value="${esc(k)}">${esc(cols[k].label)}</option>`).join('') +
        '</select><button type="button" class="btn sort-dir"></button>';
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
        btn.textContent = state.dir === 'asc' ? '↑ ' + tang : '↓ ' + giam;
        btn.title = 'Bấm để đổi chiều sắp xếp';
      }
      heads.forEach((th) => {
        const dangXep = th.dataset.key === state.key;
        th.dataset.dir = dangXep ? state.dir : '';
        th.setAttribute('aria-sort', dangXep ? (state.dir === 'asc' ? 'ascending' : 'descending') : 'none');
      });
    };
    const chon = (k) => {
      if (state.key === k) state.dir = state.dir === 'asc' ? 'desc' : 'asc';
      else { state.key = k; state.dir = batDau(k); }
      refresh(); onChange();
    };

    if (sel) sel.onchange = () => { state.key = sel.value; state.dir = batDau(state.key); refresh(); onChange(); };
    if (btn) btn.onclick = () => { state.dir = state.dir === 'asc' ? 'desc' : 'asc'; refresh(); onChange(); };
    heads.forEach((th) => {
      th.classList.add('sortable');
      th.title = 'Bấm để sắp xếp (bấm lần nữa để đổi chiều)';
      th.onclick = () => chon(th.dataset.key);
    });
    refresh();
  }

  return { sort, compare, mount };
})();
