import assert from 'node:assert/strict'; // Kiểm tra phân trang.
const pager = { style:{}, append(...items) { this.items = items; } }; // Mô phỏng bộ chuyển trang.
const wrap = { insertAdjacentElement() {} }; // Mô phỏng khung bảng.
const body = { closest() { return wrap; }, innerHTML:'' }; // Mô phỏng thân bảng.
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { addEventListener() {}, createElement(tag) { return tag === 'div' ? pager : { style:{} }; } }; // Tạo phần tử giả.
const { UI } = await import('../js/giao-dien/giao-dien.js'); // Nạp giao diện chung.
const rows = Array.from({length:25}, (_,i) => '<tr>' + i + '</tr>'); // Tạo 25 dòng thử.
UI.fillTable(body,rows,1); // Hiển thị trang đầu.
assert.ok(body.innerHTML.includes('<tr>0</tr>')); // Có dòng đầu.
pager.items[2].onclick(); // Chuyển trang sau.
assert.ok(body.innerHTML.includes('<tr>12</tr>')); // Có dòng trang hai.
UI.fillTable(body,rows.slice(0,2),1); // Lọc chỉ còn hai dòng.
assert.equal(body._page,0); // Đưa trang về giới hạn hợp lệ.
assert.equal(pager.style.display,'none'); // Ẩn nút khi chỉ có một trang.
console.log('Kiểm thử phân trang đạt.'); // Báo kết quả.
