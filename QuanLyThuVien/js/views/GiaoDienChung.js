import { Util } from '../utils/TienIch.js'; // Nhập các thành phần từ ../utils/TienIch.js.
export { Util };
'use strict'; // Thực hiện câu lệnh.
/** Tiện ích dùng chung: chọn phần tử, ngày tháng, thông báo, hộp xác nhận. */

export const $ = (sel, root = document) => root.querySelector(sel); // Khai báo $ và gán giá trị ban đầu.
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)]; // Khai báo $$ và gán giá trị ban đầu.

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); // Khai báo esc và gán giá trị ban đầu.



export const UI = {
  /** type: info | success | warn | error */
  toast(msg, type = 'info') { // Mở khối lệnh của hàm.
    const el = document.createElement('div'); // Khai báo el và gán giá trị ban đầu.
    el.className = 'toast ' + type; // Gán giá trị bên phải cho el.className.
    el.textContent = msg; // Gán giá trị bên phải cho el.textContent.
    $('#toasts').appendChild(el); // Gọi .appendChild với các tham số.
    const life = type === 'error' || type === 'warn' ? 4500 : 2800; // Khai báo life và gán giá trị ban đầu.
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, life); // Gọi setTimeout với các tham số.
  },

  /** Hộp thoại Có/Không, trả về Promise<boolean> (thay cho MessageBox YesNo) */
  confirm(msg, title = 'Xác nhận') { // Mở khối lệnh của hàm.
    return new Promise((resolve) => {
      const modal = $('#modal'), ok = $('#modalOk'), no = $('#modalCancel'); // Khai báo modal và gán giá trị ban đầu.
      $('#modalTitle').textContent = title; // Gán giá trị bên phải cho .textContent.
      $('#modalMsg').textContent = msg; // Gán giá trị bên phải cho .textContent.
      modal.classList.remove('hidden'); // Gọi modal.classList.remove để xóa dữ liệu.
      const done = (v) => {
        modal.classList.add('hidden'); // Gọi modal.classList.add để thêm dữ liệu.
        ok.onclick = no.onclick = null; // Gắn hàm xử lý khi bấm vào phần tử.
        document.removeEventListener('keydown', onKey); // Gọi document.removeEventListener với các tham số.
        resolve(v); // Gọi resolve với các tham số.
      }; // Khai báo done và gán giá trị ban đầu.
      const onKey = (e) => { if (e.key === 'Escape') done(false); }; // Khai báo onKey và gán giá trị ban đầu.
      document.addEventListener('keydown', onKey); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
      ok.onclick = () => done(true); // Gắn hàm xử lý khi bấm vào phần tử.
      no.onclick = () => done(false); // Gắn hàm xử lý khi bấm vào phần tử.
      ok.focus(); // Gọi ok.focus với các tham số.
    }); // Trả kết quả về nơi gọi hàm.
  },

  /** Hiển thị danh sách dòng vào <tbody>; chọn dòng đang được tô sáng */
  fillTable(tbody, rowsHtml, cols, emptyMsg = 'Không có dữ liệu') { // Mở khối lệnh của hàm.
    // Giới hạn số dòng trên mỗi trang, dùng chung cho mọi bảng.
    if (!tbody._keyboardBound) {
      tbody.addEventListener?.('keydown', e => {
        const row = e.target.closest?.('tr[data-id]'); // Tìm dòng đang dùng bàn phím.
        if (row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); row.click(); } // Chọn dòng bằng phím.
      });
      tbody._keyboardBound = true; // Chỉ gắn sự kiện một lần.
    }
    const size = 12; // Khai báo size và gán giá trị ban đầu.
    // Giữ bộ chuyển trang gắn với bảng để không tạo trùng khi vẽ lại.
    let pager = tbody._pager; // Khai báo pager và gán giá trị ban đầu.
    if (!pager) { // Mở nhánh khi điều kiện đúng.
      pager = document.createElement('div'); // Gán giá trị bên phải cho pager.
      pager.className = 'table-pager'; // Gán giá trị bên phải cho pager.className.
      tbody.closest('.table-wrap').insertAdjacentElement('afterend', pager); // Gọi .insertAdjacentElement với các tham số.
      tbody._pager = pager; // Gán giá trị bên phải cho tbody._pager.
      tbody._page = 0; // Gán giá trị bên phải cho tbody._page.
    } // Kiểm tra điều kiện để chọn nhánh xử lý.
    const pages = Math.max(1, Math.ceil(rowsHtml.length / size)); // Khai báo pages và gán giá trị ban đầu.
    // Giới hạn trang hợp lệ sau khi lọc hoặc xóa dòng.
    function draw(page) { // Mở khối lệnh của hàm.
      tbody._page = Math.max(0, Math.min(page, pages - 1)); // Gán giá trị bên phải cho tbody._page.
      const from = tbody._page * size; // Khai báo from và gán giá trị ban đầu.
      tbody.innerHTML = rowsHtml.length ? rowsHtml.slice(from, from + size).join('') :
        '<tr><td class="empty" colspan="' + cols + '">' + esc(emptyMsg) + '</td></tr>'; // Gán giá trị bên phải cho tbody.innerHTML.
      pager.hidden = pages <= 1; // Gán giá trị bên phải cho pager.hidden.
      pager.style.display = pages <= 1 ? 'none' : 'flex'; // Gán giá trị bên phải cho pager.style.display.
      pager.innerHTML = ''; // Gán giá trị bên phải cho pager.innerHTML.
      if (pages <= 1) return; // Kiểm tra điều kiện để chọn nhánh xử lý.
      const prev = document.createElement('button'), next = document.createElement('button'), label = document.createElement('span'); // Khai báo prev và gán giá trị ban đầu.
      prev.className = next.className = 'btn'; // Gán giá trị bên phải cho prev.className.
      prev.type = next.type = 'button'; // Gán giá trị bên phải cho prev.type.
      prev.textContent = 'Trước'; next.textContent = 'Sau'; // Gán giá trị bên phải cho next.textContent.
      prev.disabled = tbody._page === 0; next.disabled = tbody._page === pages - 1; // Gán giá trị bên phải cho next.disabled.
      label.textContent = (tbody._page + 1) + ' / ' + pages + ' · ' + rowsHtml.length + ' dòng'; // Gán giá trị bên phải cho label.textContent.
      // Hai nút chỉ thay đổi phần dòng đang hiển thị.
      prev.onclick = () => draw(tbody._page - 1); // Gán giá trị bên phải cho prev.onclick.
      next.onclick = () => draw(tbody._page + 1); // Gán giá trị bên phải cho next.onclick.
      pager.append(prev, label, next); // Gọi pager.append với các tham số.
    } // Khai báo hàm draw.
    draw(tbody._page); // Gọi draw với các tham số.
  },

  /** Tô sáng dòng có data-id = id */
  highlight(tbody, id) { // Mở khối lệnh của hàm.
    $$('tr', tbody).forEach((tr) => tr.classList.toggle('selected', id != null && tr.dataset.id === id)); // Gọi .forEach với các tham số.
  }
}; // Tạo đối tượng UI chứa các trường được dùng ở các bước sau.
