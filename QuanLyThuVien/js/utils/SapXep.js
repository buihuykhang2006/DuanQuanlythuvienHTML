const vi = new Intl.Collator('vi', { numeric: true }); // Khai báo vi và gán giá trị ban đầu.
const isEmpty = v => v === null || v === undefined || v === '' || (typeof v === 'number' && Number.isNaN(v)); // Khai báo isEmpty và gán giá trị ban đầu.
const isNum = v => /^-?\d+(\.\d+)?$/.test(String(v).trim()); // Khai báo isNum và gán giá trị ban đầu.
export const Sort = (() => {
  // So sánh tiền tố chữ trước, sau đó so sánh phần số theo giá trị số.
  function compareCode(a, b) { // Mở khối lệnh của hàm.
    const split = v => String(v).trim().match(/^([^0-9]*)([0-9]+)$/); // Khai báo split và gán giá trị ban đầu.
    const x = split(a), y = split(b); // Khai báo x và gán giá trị ban đầu.
    if (!x || !y) return vi.compare(String(a), String(b)); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const prefix = vi.compare(x[1], y[1]); // Khai báo prefix và gán giá trị ban đầu.
    if (prefix) return prefix; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const nx = x[2].replace(/^0+(?=\d)/, ''), ny = y[2].replace(/^0+(?=\d)/, ''); // Khai báo nx và gán giá trị ban đầu.
    return nx.length - ny.length || (nx < ny ? -1 : nx > ny ? 1 : 0) || vi.compare(String(a), String(b)); // Trả kết quả về nơi gọi hàm.
  } // So sánh mã theo tiền tố và phần số.

  function compare(a, b, type) { // Mở khối lệnh của hàm.
    if (type === 'code') return compareCode(a, b); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (type === 'num') return Number(a) - Number(b); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (type === 'date') return a < b ? -1 : a > b ? 1 : 0; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    if (type === 'auto' && isNum(a) && isNum(b)) return Number(a) - Number(b); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    return vi.compare(String(a), String(b)); // Trả kết quả về nơi gọi hàm.
  } // So sánh hai giá trị.

  /** Sắp xếp tại chỗ rồi trả về chính mảng đó */
  function sort(list, state, cols) { // Mở khối lệnh của hàm.
    const c = cols[state.key]; // Khai báo c và gán giá trị ban đầu.
    if (!c) return list; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
    const dau = cols[Object.keys(cols)[0]]; // cột đầu tiên dùng để phân thứ tự khi giá trị bằng nhau
    const sign = state.dir === 'desc' ? -1 : 1; // Khai báo sign và gán giá trị ban đầu.
    const hoa = (x, y) => (dau && dau !== c && !isEmpty(dau.get(x)) && !isEmpty(dau.get(y))
      ? compare(dau.get(x), dau.get(y), dau.type) : 0); // Khai báo hoa và gán giá trị ban đầu.
    return list.sort((x, y) => {
      const a = c.get(x), b = c.get(y); // Khai báo a và gán giá trị ban đầu.
      const ea = isEmpty(a), eb = isEmpty(b); // Khai báo ea và gán giá trị ban đầu.
      if (ea || eb) return ea && eb ? hoa(x, y) : (ea ? 1 : -1); // ô trống luôn xuống cuối
      return sign * compare(a, b, c.type) || hoa(x, y); // Trả kết quả về nơi gọi hàm.
    }); // Trả kết quả về nơi gọi hàm.
  } // Sắp xếp danh sách theo trạng thái cột.

  return { sort, compare }; // Trả kết quả về nơi gọi hàm.
})(); // Khai báo Sort và gán giá trị ban đầu.
