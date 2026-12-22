'use strict';
/** Tiện ích dùng chung: chọn phần tử, ngày tháng, thông báo, hộp xác nhận. */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const Util = {
  pad: (n) => String(n).padStart(2, '0'),
  /** Ngày hôm nay dạng YYYY-MM-DD (giờ địa phương) */
  today() {
    const d = new Date();
    return `${d.getFullYear()}-${this.pad(d.getMonth() + 1)}-${this.pad(d.getDate())}`;
  },
  addDays(str, n) {
    const [y, m, d] = str.split('-').map(Number);
    const dt = new Date(y, m - 1, d + n);
    return `${dt.getFullYear()}-${this.pad(dt.getMonth() + 1)}-${this.pad(dt.getDate())}`;
  },
  /** YYYY-MM-DD -> DD/MM/YYYY */
  fmtDate: (s) => (s ? s.split('-').reverse().join('/') : ''),
  blank: (s) => s == null || String(s).trim() === '',
  fmtNum: (n) => Number(n || 0).toLocaleString('vi-VN'),
  contains: (text, kw) => String(text ?? '').toLowerCase().includes(String(kw).toLowerCase()),
  /** Bỏ dấu tiếng Việt + chữ thường, để tìm "dac nhan tam" ra "Đắc Nhân Tâm" */
  fold: (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
};

const UI = {
  /** type: info | success | warn | error */
  toast(msg, type = 'info') {
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.textContent = msg;
    $('#toasts').appendChild(el);
    const life = type === 'error' || type === 'warn' ? 4500 : 2800;
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, life);
  },

  /** Hộp thoại Có/Không, trả về Promise<boolean> (thay cho MessageBox YesNo) */
  confirm(msg, title = 'Xác nhận') {
    return new Promise((resolve) => {
      const modal = $('#modal'), ok = $('#modalOk'), no = $('#modalCancel');
      $('#modalTitle').textContent = title;
      $('#modalMsg').textContent = msg;
      modal.classList.remove('hidden');
      const done = (v) => {
        modal.classList.add('hidden');
        ok.onclick = no.onclick = null;
        document.removeEventListener('keydown', onKey);
        resolve(v);
      };
      const onKey = (e) => { if (e.key === 'Escape') done(false); };
      document.addEventListener('keydown', onKey);
      ok.onclick = () => done(true);
      no.onclick = () => done(false);
      ok.focus();
    });
  },

  /** Hiển thị danh sách dòng vào <tbody>; chọn dòng đang được tô sáng */
  fillTable(tbody, rowsHtml, cols, emptyMsg = 'Không có dữ liệu') {
    tbody.innerHTML = rowsHtml.length
      ? rowsHtml.join('')
      : `<tr><td class="empty" colspan="${cols}">${esc(emptyMsg)}</td></tr>`;
  },

  /** Tô sáng dòng có data-id = id */
  highlight(tbody, id) {
    $$('tr', tbody).forEach((tr) => tr.classList.toggle('selected', id != null && tr.dataset.id === id));
  }
};
