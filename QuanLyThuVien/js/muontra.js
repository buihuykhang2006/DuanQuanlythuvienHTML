'use strict';
/**
 * Quản lý mượn trả (frmMuonTra + PhieuMuonDAL).
 * Quy tắc tồn kho giống bản C#:
 *  - Phiếu "đang giữ sách" = mọi trạng thái khác "Đã trả" (Đang mượn, Trễ hạn).
 *  - Thêm phiếu đang giữ sách  -> trừ 1 vào kho (phải còn hàng).
 *  - Sửa: đổi sách / từ Đã trả -> đang giữ => trừ sách mới;
 *         đổi sách / từ đang giữ -> Đã trả => hoàn sách cũ.
 *  - Xóa phiếu đang giữ sách -> hoàn 1 vào kho.
 */
const MuonTra = (() => {
  const DA_TRA = 'Đã trả';
  const MSG_FK = 'Dữ liệu không hợp lệ: Mã đọc giả, Mã nhân viên hoặc Mã sách không tồn tại!';
  let selected = null;
  let f;
  let loc = { kw: '', tu: '', den: '' };

  // Sắp xếp: mặc định theo mã phiếu tăng dần. Ngày trả còn trống luôn nằm cuối.
  const sortSt = { key: 'ma', dir: 'asc' };
  const COLS = {
    ma: { label: 'Mã phiếu', type: 'text', get: (p) => p.ma },
    dg: { label: 'Mã ĐG', type: 'text', get: (p) => p.dg },
    nv: { label: 'Mã NV', type: 'text', get: (p) => p.nv },
    sach: { label: 'Mã sách', type: 'text', get: (p) => p.sach },
    ngayMuon: { label: 'Ngày mượn', type: 'date', get: (p) => p.ngayMuon },
    han: { label: 'Hạn trả', type: 'date', get: (p) => p.han },
    ngayTra: { label: 'Ngày trả TT', type: 'date', get: (p) => p.ngayTra },
    tt: { label: 'Trạng thái', type: 'text', get: (p) => p.tt }
  };

  const dangGiu = (tt) => tt !== DA_TRA;

  function init() {
    f = {
      ma: $('#mpMa'), dg: $('#mpDg'), nv: $('#mpNv'), sach: $('#mpSach'),
      ngayMuon: $('#mpNgayMuon'), han: $('#mpHan'), tt: $('#mpTt'),
      ngayTra: $('#mpNgayTra'), ghiChu: $('#mpGhiChu')
    };
    $('#mpThem').onclick = () => { const l = kiemTra(); if (l) return UI.toast(l, 'warn'); thucHienThem(); };
    $('#mpSua').onclick = btnSua;
    $('#mpXoa').onclick = xoa;
    $('#mpLuu').onclick = luu;
    $('#mpHuy').onclick = lamMoi;
    $('#mpLoc').onclick = apDungLoc;
    $('#mpBoLoc').onclick = () => { $('#mpTim').value = $('#mpTu').value = $('#mpDen').value = ''; apDungLoc(); };
    $('#mpTim').addEventListener('keydown', (e) => { if (e.key === 'Enter') apDungLoc(); });
    SortUI.mount({ host: $('#mpSort'), table: $('#mpTable'), cols: COLS, state: sortSt, onChange: render });
    f.tt.addEventListener('change', capNhatNgayTra);
    f.ngayMuon.addEventListener('change', () => {
      // Hạn trả không được nhỏ hơn ngày mượn
      if (!f.ngayMuon.value) return;
      f.han.min = f.ngayMuon.value;
      if (f.han.value < f.ngayMuon.value) f.han.value = Util.addDays(f.ngayMuon.value, 7);
    });
    $('#mpBody').addEventListener('click', (e) => {
      const tr = e.target.closest('tr[data-id]');
      if (tr) chon(tr.dataset.id);
    });
  }

  function capNhatNgayTra() {
    const daTra = f.tt.value === DA_TRA;
    f.ngayTra.disabled = !daTra;
    if (daTra && !f.ngayTra.value) f.ngayTra.value = Util.today();
  }

  function lamMoi() {
    selected = null;
    f.ma.value = f.dg.value = f.nv.value = f.sach.value = f.ghiChu.value = '';
    f.ma.readOnly = false;
    f.ngayMuon.value = Util.today();
    f.han.min = f.ngayMuon.value;
    f.han.value = Util.addDays(f.ngayMuon.value, 7);
    f.ngayTra.value = Util.today();
    f.tt.selectedIndex = 0;
    capNhatNgayTra();
    UI.highlight($('#mpBody'), null);
    f.ma.focus();
  }

  function chon(ma) {
    const p = DB.find('phieuMuon', ma);
    if (!p) return;
    selected = ma;
    f.ma.value = p.ma; f.dg.value = p.dg; f.nv.value = p.nv; f.sach.value = p.sach;
    f.ngayMuon.value = p.ngayMuon; f.han.min = p.ngayMuon; f.han.value = p.han;
    f.tt.value = p.tt; f.ghiChu.value = p.ghiChu || '';
    f.ngayTra.value = p.ngayTra || Util.today();
    f.ma.readOnly = true;
    capNhatNgayTra();
    UI.highlight($('#mpBody'), ma);
  }

  /** Giống ValidateInput(): trả về thông báo lỗi hoặc null */
  function kiemTra() {
    if (Util.blank(f.ma.value)) return 'Vui lòng nhập Mã phiếu!';
    if (Util.blank(f.dg.value)) return 'Vui lòng nhập Mã đọc giả!';
    if (Util.blank(f.nv.value)) return 'Vui lòng nhập Mã nhân viên!';
    if (Util.blank(f.sach.value)) return 'Vui lòng nhập Mã sách!';
    if (Util.blank(f.tt.value)) return 'Vui lòng chọn Trạng thái!';
    if (Util.blank(f.ngayMuon.value)) return 'Vui lòng chọn Ngày mượn!';
    if (Util.blank(f.han.value)) return 'Vui lòng chọn Hạn trả!';
    if (f.han.value < f.ngayMuon.value) return 'Hạn trả phải sau hoặc bằng Ngày mượn!';
    if (f.tt.value === DA_TRA) {
      if (Util.blank(f.ngayTra.value)) return 'Vui lòng chọn Ngày trả thực tế!';
      if (f.ngayTra.value < f.ngayMuon.value) return 'Ngày trả thực tế không được trước Ngày mượn!';
    }
    return null;
  }

  function layForm() {
    const tt = f.tt.value;
    return {
      ma: f.ma.value.trim(), dg: f.dg.value.trim(), nv: f.nv.value.trim(), sach: f.sach.value.trim(),
      ngayMuon: f.ngayMuon.value, han: f.han.value,
      ngayTra: tt === DA_TRA ? f.ngayTra.value : null, // chỉ có giá trị khi đã trả
      tt, ghiChu: f.ghiChu.value.trim()
    };
  }

  /** Mã đọc giả / nhân viên / sách phải tồn tại (khóa ngoại) */
  const khoaNgoaiHopLe = (p) =>
    DB.find('docGia', p.dg) && DB.find('nhanVien', p.nv) && DB.find('sach', p.sach);

  function thucHienThem() {
    const p = layForm();
    if (DB.find('phieuMuon', p.ma)) return UI.toast('Mã phiếu này đã tồn tại! Vui lòng nhập mã khác.', 'error');
    if (!khoaNgoaiHopLe(p)) return UI.toast(MSG_FK, 'error');
    if (dangGiu(p.tt)) {
      if (DB.find('sach', p.sach).sl <= 0) return UI.toast('Sách này đã hết trong kho, không thể cho mượn!', 'warn');
      DB.capNhatSoLuong(p.sach, -1);
    }
    DB.data.phieuMuon.push(p);
    DB.save();
    UI.toast('Tạo phiếu mượn thành công!', 'success');
    lamMoi(); render();
  }

  function btnSua() {
    if (Util.blank(f.ma.value)) return UI.toast('Vui lòng chọn phiếu mượn cần sửa từ danh sách!', 'warn');
    const l = kiemTra(); if (l) return UI.toast(l, 'warn');
    thucHienSua();
  }

  function thucHienSua() {
    const cu = DB.find('phieuMuon', f.ma.value.trim());
    if (!cu) return UI.toast('Không tìm thấy phiếu mượn cần sửa!', 'warn');
    const moi = layForm();
    if (!khoaNgoaiHopLe(moi)) return UI.toast(MSG_FK, 'error');

    const giuCu = dangGiu(cu.tt);
    const giuMoi = dangGiu(moi.tt);
    const sachDoi = cu.sach !== moi.sach;

    // Cần trừ kho sách mới nếu: đang giữ và (đổi sách hoặc trước đó chưa giữ)
    if (giuMoi && (sachDoi || !giuCu)) {
      if (DB.find('sach', moi.sach).sl <= 0) return UI.toast('Sách này đã hết trong kho, không thể cho mượn!', 'warn');
      DB.capNhatSoLuong(moi.sach, -1);
    }
    // Hoàn sách cũ nếu: trước đó đang giữ và (đổi sách hoặc chuyển sang Đã trả)
    if (giuCu && (sachDoi || !giuMoi)) DB.capNhatSoLuong(cu.sach, +1);

    Object.assign(cu, moi);
    DB.save();
    UI.toast('Cập nhật phiếu mượn thành công!', 'success');
    lamMoi(); render();
  }

  async function xoa() {
    const ma = f.ma.value.trim();
    if (!ma) return UI.toast('Vui lòng chọn phiếu mượn cần xóa từ danh sách!', 'warn');
    if (!(await UI.confirm('Bạn có chắc muốn xóa phiếu mượn này?'))) return;
    const cu = DB.find('phieuMuon', ma);
    if (!cu) return UI.toast('Không tìm thấy phiếu mượn cần xóa!', 'warn');
    DB.data.phieuMuon = DB.data.phieuMuon.filter((x) => x.ma !== ma);
    if (dangGiu(cu.tt)) DB.capNhatSoLuong(cu.sach, +1); // trả sách về kho
    DB.save();
    UI.toast('Xóa thành công!', 'success');
    lamMoi(); render();
  }

  /** Nút Lưu: tự nhận biết Thêm mới hay Cập nhật */
  function luu() {
    const l = kiemTra(); if (l) return UI.toast(l, 'warn');
    if (DB.find('phieuMuon', f.ma.value.trim())) thucHienSua(); else thucHienThem();
  }

  function apDungLoc() {
    loc = { kw: $('#mpTim').value.trim(), tu: $('#mpTu').value, den: $('#mpDen').value };
    render();
  }

  const quaHan = (p) => dangGiu(p.tt) && p.han < Util.today();

  function badge(tt) {
    const cls = tt === DA_TRA ? 'ok' : tt === 'Trễ hạn' ? 'bad' : 'info';
    return `<span class="badge ${cls}">${esc(tt)}</span>`;
  }

  function render() {
    if (!f) return;
    const ds = DB.data.phieuMuon.filter((p) => {
      if (loc.kw && !(Util.contains(p.ma, loc.kw) || Util.contains(p.dg, loc.kw) ||
                      Util.contains(p.nv, loc.kw) || Util.contains(p.tt, loc.kw))) return false;
      if (loc.tu && p.ngayMuon < loc.tu) return false;
      if (loc.den && p.ngayMuon > loc.den) return false;
      return true;
    });
    SortUI.sort(ds, sortSt, COLS);
    UI.fillTable($('#mpBody'), ds.map((p) =>
      `<tr data-id="${esc(p.ma)}" class="${p.ma === selected ? 'selected' : ''} ${quaHan(p) ? 'late' : ''}">
        <td>${esc(p.ma)}</td><td>${esc(p.dg)}</td><td>${esc(p.nv)}</td><td>${esc(p.sach)}</td>
        <td>${Util.fmtDate(p.ngayMuon)}</td><td>${Util.fmtDate(p.han)}</td><td>${Util.fmtDate(p.ngayTra)}</td>
        <td>${badge(p.tt)}</td><td>${esc(p.ghiChu)}</td></tr>`),
      9, 'Không có phiếu mượn nào');
  }

  /** Gợi ý mã đọc giả / nhân viên / sách trong các ô nhập */
  function loadGoiY() {
    $('#dlDocGia').innerHTML = DB.data.docGia.map((d) => `<option value="${esc(d.ma)}">${esc(d.ten)}</option>`).join('');
    $('#dlNhanVien').innerHTML = DB.data.nhanVien.map((n) => `<option value="${esc(n.ma)}">${esc(n.ten)}</option>`).join('');
    $('#dlSach').innerHTML = DB.data.sach.map((s) => `<option value="${esc(s.ma)}">${esc(s.ten)} (còn ${s.sl})</option>`).join('');
  }

  function show() {
    loadGoiY();
    if (!f.ngayMuon.value) lamMoi();
    render();
  }

  return { init, render: show, quaHan };
})();
