'use strict';
/** Quản lý sách (frmQuanLySach + SachDAL). */
const Sach = (() => {
  let selected = null;
  let f;

  // Sắp xếp: mặc định theo tên sách A → Z; bấm tiêu đề cột hoặc dùng ô chọn để đổi tiêu chí / chiều
  const sortSt = { key: 'ten', dir: 'asc' };
  const COLS = {
    ten: { label: 'Tên sách', type: 'text', get: (s) => s.ten },
    ma: { label: 'Mã sách', type: 'text', get: (s) => s.ma },
    tacGia: { label: 'Tác giả', type: 'text', get: (s) => s.tacGia },
    nam: { label: 'Năm xuất bản', type: 'num', get: (s) => s.nam || null },
    sl: { label: 'Số lượng', type: 'num', get: (s) => s.sl },
    tl: { label: 'Thể loại', type: 'text', get: (s) => DB.tenTheLoai(s.tl) }
  };

  function init() {
    f = { ma: $('#sMa'), ten: $('#sTen'), tg: $('#sTg'), nam: $('#sNam'), sl: $('#sSl'), tl: $('#sTl'), moTa: $('#sMoTa') };
    $('#sThem').onclick = them;
    $('#sSua').onclick = sua;
    $('#sXoa').onclick = xoa;
    $('#sMoi').onclick = lamMoi;
    $('#sTim').addEventListener('input', render);
    SortUI.mount({ host: $('#sSort'), table: $('#sTable'), cols: COLS, state: sortSt, onChange: render });
    $('#sBody').addEventListener('click', (e) => {
      const tr = e.target.closest('tr[data-id]');
      if (tr) chon(tr.dataset.id);
    });
  }

  /** Nạp lại danh sách thể loại cho ô chọn */
  function loadTheLoai() {
    const cur = f.tl.value;
    f.tl.innerHTML = DB.data.theLoai
      .map((t) => `<option value="${esc(t.ma)}">${esc(t.ma)} – ${esc(t.ten)}</option>`).join('');
    if (cur && DB.find('theLoai', cur)) f.tl.value = cur;
  }

  function lamMoi() {
    selected = null;
    f.ten.value = f.tg.value = f.nam.value = f.moTa.value = '';
    f.ma.value = DB.nextCode('sach', 'S', 3); // mã tự sinh theo thứ tự
    f.sl.value = 0;
    f.ma.readOnly = true;
    if (f.tl.options.length) f.tl.selectedIndex = 0;
    UI.highlight($('#sBody'), null);
    f.ten.focus();
  }

  function chon(ma) {
    const s = DB.find('sach', ma);
    if (!s) return;
    selected = ma;
    f.ma.value = s.ma; f.ten.value = s.ten; f.tg.value = s.tacGia || '';
    f.nam.value = s.nam || ''; f.sl.value = s.sl ?? 0; f.tl.value = s.tl; f.moTa.value = s.moTa || ''; // năm = 0 nghĩa là chưa nhập
    f.ma.readOnly = true;
    UI.highlight($('#sBody'), ma);
  }

  function kiemTra() {
    if (Util.blank(f.ma.value)) return 'Mã sách không được để trống!';
    if (Util.blank(f.ten.value)) return 'Tên sách không được để trống!';
    if (!f.tl.value) return 'Vui lòng chọn Mã thể loại trước khi lưu!';
    const sl = Number(f.sl.value);
    if (f.sl.value === '' || !Number.isInteger(sl) || sl < 0) return 'Số lượng phải là số nguyên không âm!';
    if (f.nam.value !== '') {
      const nam = Number(f.nam.value);
      if (!Number.isInteger(nam) || nam < 1000 || nam > 2100) return 'Năm xuất bản không hợp lệ!';
    }
    return null;
  }

  function layForm() {
    return {
      ma: f.ma.value.trim(), ten: f.ten.value.trim(), tacGia: f.tg.value.trim(),
      nam: f.nam.value === '' ? 0 : Number(f.nam.value), sl: Number(f.sl.value), tl: f.tl.value, moTa: f.moTa.value.trim()
    };
  }

  function them() {
    const loi = kiemTra();
    if (loi) return UI.toast(loi, 'warn');
    const s = layForm();
    if (selected) return UI.toast('Đang chọn một sách có sẵn. Bấm "Làm mới" để thêm sách mới!', 'warn');
    const next = DB.nextCode('sach', 'S', 3);
    if (s.ma !== next) return UI.toast('Mã sách phải theo thứ tự! Mã tiếp theo là ' + next + '.', 'warn');
    if (DB.find('sach', s.ma)) return UI.toast('Mã sách này đã tồn tại!', 'error');
    s.chuong = []; // sách mới chưa có nội dung đọc online (hiện nhãn "Mượn tại quầy" ở khu đọc sách)
    s.ngayThem = Date.now(); // để khu đọc sách hiện mục "Mới thêm vào thư viện"
    DB.data.sach.push(s);
    DB.save();
    UI.toast('Thêm sách thành công! Sách đã hiện ở khu đọc sách.', 'success');
    lamMoi(); render();
  }

  function sua() {
    if (Util.blank(f.ma.value)) return UI.toast('Vui lòng chọn sách cần sửa!', 'warn');
    const loi = kiemTra();
    if (loi) return UI.toast(loi, 'warn');
    const s = layForm();
    const cu = DB.find('sach', s.ma);
    if (!cu) return UI.toast('Không tìm thấy sách cần sửa!', 'warn');
    Object.assign(cu, s); // không đụng tới moTa / chuong
    DB.save();
    UI.toast('Cập nhật thành công!', 'success');
    lamMoi(); render();
  }

  async function xoa() {
    const ma = f.ma.value.trim();
    if (!ma) return;
    if (!DB.find('sach', ma)) return UI.toast('Không tìm thấy sách cần xóa!', 'warn');
    if (!(await UI.confirm('Bạn có chắc muốn xóa cuốn sách này?'))) return;
    if (DB.sachCoPhieu(ma)) {
      return UI.toast('Không thể xóa cuốn sách này vì nó đã có dữ liệu trong Phiếu Mượn!\nVui lòng xóa các phiếu mượn liên quan trước.', 'warn');
    }
    DB.data.sach = DB.data.sach.filter((x) => x.ma !== ma);
    Lib.xoaDuLieuSach(ma); // dọn luôn thích/theo dõi/lượt đọc của sách này
    DB.save();
    UI.toast('Xóa thành công!', 'success');
    lamMoi(); render();
  }

  function render() {
    if (!f) return;
    const kw = Util.fold($('#sTim').value.trim());
    const ds = DB.data.sach.filter((s) =>
      !kw || Util.fold(s.ma).includes(kw) || Util.fold(s.ten).includes(kw) || Util.fold(s.tacGia).includes(kw));
    SortUI.sort(ds, sortSt, COLS);
    UI.fillTable($('#sBody'), ds.map((s) =>
      `<tr data-id="${esc(s.ma)}" class="${s.ma === selected ? 'selected' : ''}">
        <td>${esc(s.ma)}</td><td>${esc(s.ten)}</td><td>${esc(s.tacGia)}</td><td>${s.nam || ''}</td>
        <td>${s.sl}</td><td>${esc(DB.tenTheLoai(s.tl))}</td></tr>`),
      6, 'Không tìm thấy sách nào');
    // giống lblTongSo: số dòng đang hiển thị
    $('#sTong').textContent = '— Tổng số sách: ' + ds.length;
  }

  function show() {
    loadTheLoai();
    if (f.sl.value === '') f.sl.value = 0;
    if (!selected) f.ma.value = DB.nextCode('sach', 'S', 3); // luôn cập nhật mã kế tiếp
    f.ma.readOnly = true;
    render();
  }

  return { init, render: show };
})();
