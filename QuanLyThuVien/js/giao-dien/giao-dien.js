// Hiển thị và phân trang bảng


// Ngày tháng và tìm kiếm — JavaScript thuần.

// Ngày tháng và tìm kiếm
const Util = { // Tạo nhóm giá trị Util.
  pad: function (n) { return String(n).padStart(2, '0'); },
  /** Ngày hôm nay dạng YYYY-MM-DD (giờ địa phương) */
  today() {
    const d = new Date(); // Gán giá trị ban đầu cho d.
    return `${d.getFullYear()}-${this.pad(d.getMonth() + 1)}-${this.pad(d.getDate())}`; // Trả về kết quả xử lý.
  },
  addDays(str, n) {
    const parts = str.split('-'); // Tách năm, tháng, ngày.
    const y = Number(parts[0]), m = Number(parts[1]), d = Number(parts[2]); // Đổi sang số.
    const dt = new Date(y, m - 1, d + n); // Gán giá trị ban đầu cho dt.
    return `${dt.getFullYear()}-${this.pad(dt.getMonth() + 1)}-${this.pad(dt.getDate())}`; // Trả về kết quả xử lý.
  },
  /** YYYY-MM-DD -> DD/MM/YYYY */
  fmtDate: function (s) { return s ? s.split('-').reverse().join('/') : ''; },
  blank: function (s) { return s == null || String(s).trim() === ''; },
  fmtNum: function (n) { return Number(n || 0).toLocaleString('vi-VN'); },
  contains: function (text, kw) { return String((text == null ? '' : text)).toLowerCase().includes(String(kw).toLowerCase()); },
  /** Bỏ dấu tiếng Việt + chữ thường, để tìm "dac nhan tam" ra "Đắc Nhân Tâm" */
  fold: function (s) { return String((s == null ? '' : s)).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }
};

// Thành phần giao diện
'use strict'; // Thực hiện câu lệnh.
/** Tiện ích dùng chung: chọn phần tử, ngày tháng, thông báo, hộp xác nhận. */

const $ = function (sel, root = document) { return root.querySelector(sel); }; // Khai báo hàm $.
const $$ = function (sel, root = document) { return Array.from(root.querySelectorAll(sel)); }; // Khai báo hàm $$.

const esc = function (s) { return String((s == null ? '' : s)).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };



const UI = { // Tạo nhóm giá trị UI.
  /** type: info | success | warn | error */
  toast(msg, type = 'info') {
    const el = document.createElement('div'); // Gọi document.createElement; lưu vào el.
    el.className = 'toast ' + type; // Cập nhật className của el.
    el.textContent = msg; // Cập nhật văn bản hiển thị của el.
    $('#toasts').appendChild(el); // Gọi .appendChild.
    const life = type === 'error' || type === 'warn' ? 4500 : 2800; // Gán giá trị ban đầu cho life.
    setTimeout(function () { el.classList.add('out'); setTimeout(function () { return el.remove(); }, 300); }, life); // Gọi setTimeout.
  },

  /** Hộp thoại Có/Không, trả về Promise<boolean> (thay cho MessageBox YesNo) */
  confirm(msg, title = 'Xác nhận') {
    return new Promise(function (resolve) {
      const modal = $('#modal'), ok = $('#modalOk'), no = $('#modalCancel'); // Gọi $; lưu vào modal.
      $('#modalTitle').textContent = title; // Cập nhật văn bản của phần tử.
      $('#modalMsg').textContent = msg; // Cập nhật văn bản của phần tử.
      modal.classList.remove('hidden'); // Gọi modal.classList.remove để xóa dữ liệu.
      const done = function (v) {
        modal.classList.add('hidden'); // Gọi modal.classList.add để thêm dữ liệu.
        ok.onclick = no.onclick = null; // Gắn hàm xử lý khi bấm vào phần tử.
        document.removeEventListener('keydown', onKey); // Gọi document.removeEventListener.
        resolve(v); // Gọi resolve.
      };
      const onKey = function (e) { if (e.key === 'Escape') done(false); }; // Khai báo hàm onKey.
      document.addEventListener('keydown', onKey); // Gắn hàm xử lý sự kiện.
      ok.onclick = function () { return done(true); }; // Gắn hàm xử lý khi bấm vào phần tử.
      no.onclick = function () { return done(false); }; // Gắn hàm xử lý khi bấm vào phần tử.
      ok.focus(); // Đưa con trỏ vào ô của ok.
    });
  },

  /** Hiển thị danh sách dòng vào <tbody>; chọn dòng đang được tô sáng */
  fillTable(tbody, rowsHtml, cols, emptyMsg = 'Không có dữ liệu') {
    // Giới hạn số dòng trên mỗi trang, dùng chung cho mọi bảng.
    if (!tbody._keyboardBound) { // Nếu không có _keyboardBound của tbody thì xử lý nhánh này.
      if (tbody.addEventListener) {
        tbody.addEventListener('keydown', function (e) {
        const row = e.target && e.target.closest ? e.target.closest('tr[data-id]') : null; // Tìm dòng đang dùng bàn phím.
        if (row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); row.click(); } // Chọn dòng bằng phím.
        });
      }
      tbody._keyboardBound = true; // Chỉ gắn sự kiện một lần.
    }
    const size = 12; // Gán giá trị ban đầu cho size.
    // Giữ bộ chuyển trang gắn với bảng để không tạo trùng khi vẽ lại.
    let pager = tbody._pager; // Gán giá trị ban đầu cho pager.
    if (!pager) { // Mở nhánh khi điều kiện đúng.
      pager = document.createElement('div'); // Cập nhật pager.
      pager.className = 'table-pager'; // Cập nhật className của pager.
      tbody.closest('.table-wrap').insertAdjacentElement('afterend', pager); // Gọi .insertAdjacentElement.
      tbody._pager = pager; // Cập nhật _pager của tbody.
      tbody._page = 0; // Cập nhật _page của tbody.
    }
    const pages = Math.max(1, Math.ceil(rowsHtml.length / size)); // Lấy giá trị lớn nhất; lưu vào pages.
    // Giới hạn trang hợp lệ sau khi lọc hoặc xóa dòng.
    function draw(page) { // Vẽ trang bảng đang chọn.
      tbody._page = Math.max(0, Math.min(page, pages - 1)); // Cập nhật _page của tbody.
      const from = tbody._page * size; // Gán giá trị ban đầu cho from.
      tbody.innerHTML = rowsHtml.length ? rowsHtml.slice(from, from + size).join('') :
        '<tr><td class="empty" colspan="' + cols + '">' + esc(emptyMsg) + '</td></tr>';
      pager.hidden = pages <= 1; // Cập nhật hidden của pager.
      pager.style.display = pages <= 1 ? 'none' : 'flex'; // Cập nhật display của style của pager.
      pager.innerHTML = ''; // Cập nhật nội dung HTML của pager.
      if (pages <= 1) return; // Nếu pages không lớn hơn 1, kết thúc nhánh này.
      const prev = document.createElement('button'), next = document.createElement('button'), label = document.createElement('span'); // Gọi document.createElement; lưu vào prev.
      prev.className = next.className = 'btn'; // Cập nhật className của prev.
      prev.type = next.type = 'button'; // Cập nhật type của prev.
      prev.textContent = 'Trước'; next.textContent = 'Sau'; // Cập nhật văn bản hiển thị của next.
      prev.disabled = tbody._page === 0; next.disabled = tbody._page === pages - 1; // Cập nhật trạng thái vô hiệu hóa của next.
      label.textContent = (tbody._page + 1) + ' / ' + pages + ' · ' + rowsHtml.length + ' dòng'; // Cập nhật văn bản hiển thị của label.
      // Hai nút chỉ thay đổi phần dòng đang hiển thị.
      prev.onclick = function () { return draw(tbody._page - 1); }; // Cập nhật hàm khi bấm của prev.
      next.onclick = function () { return draw(tbody._page + 1); }; // Cập nhật hàm khi bấm của next.
      pager.append(prev, label, next); // Gọi pager.append.
    } // Vẽ trang bảng đang chọn.
    draw(tbody._page); // Gọi draw.
  },

  /** Tô sáng dòng có data-id = id */
  highlight(tbody, id) {
    $$('tr', tbody).forEach(function (tr) { return tr.classList.toggle('selected', id != null && tr.dataset.id === id); }); // Gọi .forEach.
  }
}; // Tạo đối tượng UI chứa các trường được dùng ở các bước sau.

// Bảng quản lý
const AdminView = { // Tạo nhóm giá trị AdminView.
  books(ds, selected, categoryName) {
    UI.fillTable($('#sBody'), ds.map(function (s) { return `<tr tabindex="0" data-id="${esc(s.ma)}" class="${s.ma === selected ? 'selected' : ''}">
        <td>${esc(s.ma)}</td><td>${esc(s.ten)}</td><td>${esc(s.tacGia)}</td><td>${s.nam || ''}</td>
        <td>${s.sl}</td><td>${esc(categoryName(s.tl))}</td></tr>`; }),
      6, 'Không tìm thấy sách nào'); // Đưa các dòng dữ liệu vào bảng.
  },
  readers(ds, selected) {
    UI.fillTable($('#dgBody'), ds.map(function (d) { return `<tr tabindex="0" data-id="${esc(d.ma)}" class="${d.ma === selected ? 'selected' : ''}">
        <td>${esc(d.ma)}</td><td>${esc(d.ten)}</td><td>${esc(d.sdt)}</td><td>${Util.fmtDate(d.ngay)}</td></tr>`; }),
      4, 'Không tìm thấy đọc giả nào'); // Đưa các dòng dữ liệu vào bảng.
  },
  categories(ds, selected) {
    UI.fillTable($('#tlBody'), ds.map(function (t) { return `<tr tabindex="0" data-id="${esc(t.ma)}" class="${t.ma === selected ? 'selected' : ''}">
        <td>${esc(t.ma)}</td><td>${esc(t.ten)}</td>
        <td>${t.soSach}</td></tr>`; }),
      3, 'Chưa có thể loại nào'); // Đưa các dòng dữ liệu vào bảng.
  },
  borrows(ds, selected, quaHan, badge) {
    UI.fillTable($('#mpBody'), ds.map(function (p) { return `<tr tabindex="0" data-id="${esc(p.ma)}" class="${p.ma === selected ? 'selected' : ''} ${quaHan(p) ? 'late' : ''}">
        <td>${esc(p.ma)}</td><td>${esc(p.dg)}</td><td>${esc(p.nv)}</td><td>${esc(p.sach)}</td>
        <td>${Util.fmtDate(p.ngayMuon)}</td><td>${Util.fmtDate(p.han)}</td><td>${Util.fmtDate(p.ngayTra)}</td>
        <td>${badge(p)}</td><td>${esc(p.ghiChu)}</td></tr>`; }),
      9, 'Không có phiếu mượn nào'); // Đưa các dòng dữ liệu vào bảng.
  }
}; // Tạo đối tượng AdminView chứa các trường được dùng ở các bước sau.

export { Util, $, $$, esc, UI, AdminView };
