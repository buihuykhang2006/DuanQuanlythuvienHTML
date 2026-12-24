import { Util } from '../utils/Utils.js'; // Nhập Util từ ../utils/Utils.js.
export { Util };
'use strict';
/** Tiện ích dùng chung: chọn phần tử, ngày tháng, thông báo, hộp xác nhận. */

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));



export const UI = {
  /** type: info | success | warn | error */
  toast(msg, type = 'info') {
    const el = document.createElement('div');
    el.className = 'toast ' + type; // Cập nhật el.className bằng giá trị bên phải.
    el.textContent = msg; // Cập nhật el.textContent bằng giá trị bên phải.
    $('#toasts').appendChild(el); // Gọi .appendChild với các đối số ở đây.
    const life = type === 'error' || type === 'warn' ? 4500 : 2800;
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, life); // Gọi setTimeout với các đối số ở đây.
  },

  /** Hộp thoại Có/Không, trả về Promise<boolean> (thay cho MessageBox YesNo) */
  confirm(msg, title = 'Xác nhận') {
    return new Promise((resolve) => {
      const modal = $('#modal'), ok = $('#modalOk'), no = $('#modalCancel');
      $('#modalTitle').textContent = title; // Cập nhật .textContent bằng giá trị bên phải.
      $('#modalMsg').textContent = msg; // Cập nhật .textContent bằng giá trị bên phải.
      modal.classList.remove('hidden'); // Gọi modal.classList.remove với các đối số ở đây.
      const done = (v) => {
        modal.classList.add('hidden'); // Gọi modal.classList.add với các đối số ở đây.
        ok.onclick = no.onclick = null; // Gắn hàm xử lý khi bấm vào phần tử.
        document.removeEventListener('keydown', onKey); // Gọi document.removeEventListener với các đối số ở đây.
        resolve(v); // Gọi resolve với các đối số ở đây.
      };
      const onKey = (e) => { if (e.key === 'Escape') done(false); };
      document.addEventListener('keydown', onKey); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
      ok.onclick = () => done(true); // Gắn hàm xử lý khi bấm vào phần tử.
      no.onclick = () => done(false); // Gắn hàm xử lý khi bấm vào phần tử.
      ok.focus(); // Gọi ok.focus với các đối số ở đây.
    }); // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
  },

  /** Hiển thị danh sách dòng vào <tbody>; chọn dòng đang được tô sáng */
  fillTable(tbody, rowsHtml, cols, emptyMsg = 'Không có dữ liệu') {
    tbody.innerHTML = rowsHtml.length
      ? rowsHtml.join('')
      : `<tr><td class="empty" colspan="${cols}">${esc(emptyMsg)}</td></tr>`; // Cập nhật nội dung HTML của tbody.
  },

  /** Tô sáng dòng có data-id = id */
  highlight(tbody, id) {
    $$('tr', tbody).forEach((tr) => tr.classList.toggle('selected', id != null && tr.dataset.id === id)); // Duyệt các phần tử và chạy hàm được truyền cho từng phần tử.
  }
}; // Tạo đối tượng UI chứa các trường được dùng ở các bước sau.
