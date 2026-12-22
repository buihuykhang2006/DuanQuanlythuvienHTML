'use strict';
/** Quản lý đọc giả (frmQuanLyDocGia + DocGiaDAL). */
const DocGia = (() => {
  let selected = null; // mã đọc giả đang chọn
  let f;

  // Sắp xếp: mặc định theo mã tăng dần; bấm tiêu đề cột hoặc dùng ô chọn để đổi tiêu chí / chiều
  const sortSt = { key: 'ma', dir: 'asc' };
  const COLS = {
    ma: { label: 'Mã đọc giả', type: 'text', get: (d) => d.ma },
    ten: { label: 'Họ tên', type: 'text', get: (d) => d.ten },
    sdt: { label: 'Số điện thoại', type: 'text', get: (d) => d.sdt },
    ngay: { label: 'Ngày đăng ký', type: 'date', get: (d) => d.ngay }
  };

  function init() {
    f = { ma: $('#dgMa'), ten: $('#dgTen'), sdt: $('#dgSdt'), ngay: $('#dgNgay') };
    $('#dgThem').onclick = them;
    $('#dgSua').onclick = sua;
    $('#dgXoa').onclick = xoa;
    $('#dgMoi').onclick = lamMoi;
    $('#dgTimBtn').onclick = render;
    $('#dgTim').addEventListener('input', render);
    SortUI.mount({ host: $('#dgSort'), table: $('#dgTable'), cols: COLS, state: sortSt, onChange: render });
    $('#dgBody').addEventListener('click', (e) => {
      const tr = e.target.closest('tr[data-id]');
      if (tr) chon(tr.dataset.id);
    });
  }

  function lamMoi() {
    selected = null;
    f.ten.value = f.sdt.value = '';
    f.ma.value = DB.nextCode('docGia', 'DG', 2); // mã tự sinh theo thứ tự
    f.ma.readOnly = true;
    f.ngay.value = Util.today();
    UI.highlight($('#dgBody'), null);
    f.ten.focus();
  }

  function chon(ma) {
    const d = DB.find('docGia', ma);
    if (!d) return;
    selected = ma;
    f.ma.value = d.ma; f.ten.value = d.ten; f.sdt.value = d.sdt || ''; f.ngay.value = d.ngay || '';
    f.ma.readOnly = true; // không cho sửa khóa chính
    UI.highlight($('#dgBody'), ma);
  }

  /** Kiểm tra dữ liệu nhập; trả về chuỗi lỗi hoặc null */
  function kiemTra() {
    if (Util.blank(f.ma.value)) return 'Mã đọc giả không được để trống!';
    if (Util.blank(f.ten.value)) return 'Họ tên không được để trống!';
    const sdt = f.sdt.value.replace(/\s/g, '');
    if (sdt && !/^\d{8,15}$/.test(sdt)) return 'Số điện thoại chỉ gồm 8–15 chữ số!';
    if (Util.blank(f.ngay.value)) return 'Vui lòng chọn ngày đăng ký!';
    return null;
  }

  function layForm() {
    return { ma: f.ma.value.trim(), ten: f.ten.value.trim(), sdt: f.sdt.value.trim(), ngay: f.ngay.value };
  }

  function them() {
    const loi = kiemTra();
    if (loi) return UI.toast(loi, 'warn');
    const d = layForm();
    if (selected) return UI.toast('Đang chọn một đọc giả có sẵn. Bấm "Làm mới" để thêm đọc giả mới!', 'warn');
    const next = DB.nextCode('docGia', 'DG', 2);
    if (d.ma !== next) return UI.toast('Mã đọc giả phải theo thứ tự! Mã tiếp theo là ' + next + '.', 'warn');
    if (DB.find('docGia', d.ma)) return UI.toast('Mã đọc giả này đã tồn tại! Vui lòng nhập mã khác.', 'error');
    DB.data.docGia.push(d);
    DB.save();
    UI.toast('Thêm thành công!', 'success');
    lamMoi(); render();
  }

  function sua() {
    if (Util.blank(f.ma.value)) return UI.toast('Vui lòng chọn đọc giả cần sửa từ danh sách!', 'warn');
    const loi = kiemTra();
    if (loi) return UI.toast(loi, 'warn');
    const d = layForm();
    const cu = DB.find('docGia', d.ma);
    if (!cu) return UI.toast('Không tìm thấy đọc giả cần sửa!', 'warn');
    Object.assign(cu, d);
    DB.save();
    UI.toast('Sửa thành công!', 'success');
    lamMoi(); render();
  }

  async function xoa() {
    const ma = f.ma.value.trim();
    if (!ma) return UI.toast('Vui lòng chọn đọc giả cần xóa từ danh sách!', 'warn');
    if (!DB.find('docGia', ma)) return UI.toast('Không tìm thấy đọc giả cần xóa!', 'warn');
    if (!(await UI.confirm('Bạn có chắc chắn muốn xóa đọc giả này không?'))) return;
    if (DB.docGiaCoPhieu(ma)) {
      return UI.toast('Không thể xóa đọc giả này vì đã có phiếu mượn!\nVui lòng xóa các phiếu mượn liên quan trước.', 'warn');
    }
    DB.data.docGia = DB.data.docGia.filter((x) => x.ma !== ma);
    DB.save();
    UI.toast('Xóa thành công!', 'success');
    lamMoi(); render();
  }

  function render() {
    if (!f) return;
    const kw = $('#dgTim').value.trim();
    const ds = DB.data.docGia.filter((d) =>
      !kw || Util.contains(d.ma, kw) || Util.contains(d.ten, kw) || Util.contains(d.sdt, kw));
    SortUI.sort(ds, sortSt, COLS);
    UI.fillTable($('#dgBody'), ds.map((d) =>
      `<tr data-id="${esc(d.ma)}" class="${d.ma === selected ? 'selected' : ''}">
        <td>${esc(d.ma)}</td><td>${esc(d.ten)}</td><td>${esc(d.sdt)}</td><td>${Util.fmtDate(d.ngay)}</td></tr>`),
      4, 'Không tìm thấy đọc giả nào');
  }

  function show() {
    if (!f.ngay.value) f.ngay.value = Util.today();
    if (!selected) f.ma.value = DB.nextCode('docGia', 'DG', 2); // luôn cập nhật mã kế tiếp
    f.ma.readOnly = true;
    render();
  }

  return { init, render: show };
})();
