'use strict';
/** Quản lý thể loại (frmQuanLyTheLoai + TheLoaiDAL). */
const TheLoai = (() => {
  let selected = null;
  let f;

  // Sắp xếp: mặc định theo tên thể loại A → Z
  const sortSt = { key: 'ten', dir: 'asc' };
  const COLS = {
    ten: { label: 'Tên thể loại', type: 'text', get: (t) => t.ten },
    ma: { label: 'Mã thể loại', type: 'text', get: (t) => t.ma },
    soSach: { label: 'Số đầu sách', type: 'num', get: (t) => t.soSach }
  };

  function init() {
    f = { ma: $('#tlMa'), ten: $('#tlTen') };
    SortUI.mount({ host: $('#tlSort'), table: $('#tlTable'), cols: COLS, state: sortSt, onChange: render });
    $('#tlThem').onclick = them;
    $('#tlSua').onclick = sua;
    $('#tlXoa').onclick = xoa;
    $('#tlMoi').onclick = lamMoi;
    $('#tlBody').addEventListener('click', (e) => {
      const tr = e.target.closest('tr[data-id]');
      if (tr) chon(tr.dataset.id);
    });
  }

  function lamMoi() {
    selected = null;
    f.ma.value = f.ten.value = '';
    f.ma.readOnly = false;
    UI.highlight($('#tlBody'), null);
    f.ma.focus();
  }

  function chon(ma) {
    const t = DB.find('theLoai', ma);
    if (!t) return;
    selected = ma;
    f.ma.value = t.ma; f.ten.value = t.ten;
    f.ma.readOnly = true;
    UI.highlight($('#tlBody'), ma);
  }

  function them() {
    if (Util.blank(f.ma.value)) return UI.toast('Mã thể loại không được để trống!', 'warn');
    if (Util.blank(f.ten.value)) return UI.toast('Tên thể loại không được để trống!', 'warn');
    const t = { ma: f.ma.value.trim(), ten: f.ten.value.trim() };
    if (DB.find('theLoai', t.ma)) return UI.toast('Mã thể loại này đã tồn tại! Vui lòng nhập mã khác.', 'error');
    DB.data.theLoai.push(t);
    DB.save();
    UI.toast('Thêm thể loại thành công!', 'success');
    lamMoi(); render();
  }

  function sua() {
    if (Util.blank(f.ma.value)) return UI.toast('Vui lòng chọn một thể loại từ danh sách để sửa!', 'warn');
    if (Util.blank(f.ten.value)) return UI.toast('Tên thể loại không được để trống!', 'warn');
    const cu = DB.find('theLoai', f.ma.value.trim());
    if (!cu) return UI.toast('Không tìm thấy thể loại cần sửa!', 'warn');
    cu.ten = f.ten.value.trim();
    DB.save();
    UI.toast('Cập nhật thành công!', 'success');
    lamMoi(); render();
  }

  async function xoa() {
    const ma = f.ma.value.trim();
    if (!ma) return UI.toast('Vui lòng chọn thể loại cần xóa!', 'warn');
    if (!DB.find('theLoai', ma)) return UI.toast('Không tìm thấy thể loại cần xóa!', 'warn');
    if (!(await UI.confirm('Bạn có chắc chắn muốn xóa thể loại này không?', 'Xác nhận xóa'))) return;
    if (DB.theLoaiCoSach(ma)) return UI.toast('Không thể xóa vì đang có sách thuộc thể loại này!', 'error');
    DB.data.theLoai = DB.data.theLoai.filter((x) => x.ma !== ma);
    DB.save();
    UI.toast('Xóa thành công!', 'success');
    lamMoi(); render();
  }

  function render() {
    if (!f) return;
    const ds = SortUI.sort(DB.data.theLoai.map((t) =>
      ({ ...t, soSach: DB.data.sach.filter((s) => s.tl === t.ma).length })), sortSt, COLS);
    UI.fillTable($('#tlBody'), ds.map((t) =>
      `<tr data-id="${esc(t.ma)}" class="${t.ma === selected ? 'selected' : ''}">
        <td>${esc(t.ma)}</td><td>${esc(t.ten)}</td>
        <td>${t.soSach}</td></tr>`),
      3, 'Chưa có thể loại nào');
  }

  return { init, render };
})();
