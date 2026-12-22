'use strict';
/** Thống kê (frmThongKe + ThongKeDAL). */
const ThongKe = (() => {
  const DA_TRA = 'Đã trả';

  // Sắp xếp bảng chi tiết: mặc định theo loại thống kê A → Z. Cột "Giá trị" tự nhận số hay chữ.
  const sortSt = { key: 'loai', dir: 'asc' };
  const COLS = {
    loai: { label: 'Loại thống kê', type: 'text', get: (r) => r.loai },
    ten: { label: 'Tên đối tượng', type: 'text', get: (r) => r.ten },
    giaTri: { label: 'Giá trị', type: 'auto', get: (r) => r.giaTri },
    ngay: { label: 'Ngày', type: 'date', get: (r) => r.ngay }
  };

  function init() {
    SortUI.mount({ host: $('#tkSort'), table: $('#tkTable'), cols: COLS, state: sortSt, onChange: renderBang });
    $('#tkLoc').onclick = renderBang;
    $('#tkTopKy').addEventListener('change', renderTop);
    $('#tkLoai').addEventListener('change', renderBang);
    $('#tkTim').addEventListener('keydown', (e) => { if (e.key === 'Enter') renderBang(); });
  }

  /** 5 thẻ số liệu tổng quan */
  function renderTongQuan() {
    const d = DB.data, today = Util.today();
    $('#tkSach').textContent = Util.fmtNum(d.sach.reduce((t, s) => t + (s.sl || 0), 0));
    $('#tkDocGia').textContent = Util.fmtNum(d.docGia.length);
    $('#tkDangMuon').textContent = Util.fmtNum(d.phieuMuon.filter((p) => p.tt === 'Đang mượn').length);
    $('#tkQuaHan').textContent = Util.fmtNum(d.phieuMuon.filter((p) => p.tt !== DA_TRA && p.han < today).length);
    $('#tkNhanVien').textContent = Util.fmtNum(d.nhanVien.length);
    $('#tkNguoiDoc').textContent = Util.fmtNum(Lib.tongNguoiDoc());
    $('#tkLuotDoc').textContent = Util.fmtNum(Lib.tongLuotDoc());
  }

  /** Bảng chi tiết: gộp theo loại, tìm theo tên, lọc ngày (chỉ áp dụng cho Mượn trả) */
  function layDong(loai, kw, tu, den) {
    const d = DB.data, rows = [];
    const khop = (s) => !kw || Util.contains(s, kw);

    if (loai === 'Tất cả' || loai === 'Sách') {
      d.sach.filter((s) => khop(s.ten)).forEach((s) =>
        rows.push({ loai: 'Sách', ten: s.ten, giaTri: String(s.sl), ngay: Util.today() }));
    }
    if (loai === 'Tất cả' || loai === 'Đọc giả') {
      d.docGia.filter((g) => khop(g.ten)).forEach((g) =>
        rows.push({ loai: 'Đọc giả', ten: g.ten, giaTri: String(d.phieuMuon.filter((p) => p.dg === g.ma).length), ngay: g.ngay }));
    }
    if (loai === 'Tất cả' || loai === 'Mượn trả') {
      d.phieuMuon.forEach((p) => {
        const g = DB.find('docGia', p.dg);
        const ten = g ? g.ten : '';
        if (!(khop(ten) || khop(p.ma))) return;
        if (tu && p.ngayMuon < tu) return;
        if (den && p.ngayMuon > den) return;
        rows.push({ loai: 'Mượn trả', ten, giaTri: p.tt, ngay: p.ngayMuon });
      });
    }
    // "Doanh thu": hệ thống chưa lưu doanh thu -> bảng rỗng (giống bản C#)
    return rows;
  }

  function renderBang() {
    const loai = $('#tkLoai').value;
    const rows = layDong(loai, $('#tkTim').value.trim(), $('#tkTu').value, $('#tkDen').value);
    const msg = loai === 'Doanh thu' ? 'Hệ thống chưa có dữ liệu doanh thu' : 'Không có dữ liệu phù hợp';
    SortUI.sort(rows, sortSt, COLS);
    UI.fillTable($('#tkBody'), rows.map((r) =>
      `<tr><td><span class="badge info">${esc(r.loai)}</span></td><td>${esc(r.ten)}</td>
       <td>${esc(r.giaTri)}</td><td>${Util.fmtDate(r.ngay)}</td></tr>`), 4, msg);
  }

  /** Xếp hạng sách được đọc online nhiều nhất (có thanh so sánh) */
  function renderTop() {
    const ky = Number($('#tkTopKy').value) || 0;
    const rows = Lib.topDoc(ky, 10);
    if (!rows.length) {
      $('#tkTop').innerHTML = '<div class="empty-note">Chưa có lượt đọc nào trong khoảng thời gian này.</div>';
      return;
    }
    const max = rows[0].luot;
    $('#tkTop').innerHTML = '<ol class="rank">' + rows.map((r, i) =>
      `<li>
        <span class="rk rk${i + 1}">${i + 1}</span>
        <div class="rk-main">
          <b>${esc(r.sach.ten)}</b><small>${esc(r.sach.tacGia || '')}</small>
          <div class="bar"><i style="width:${Math.max(4, Math.round((r.luot / max) * 100))}%"></i></div>
        </div>
        <div class="rk-num"><b>${Util.fmtNum(r.luot)}</b> lượt đọc
          <small>👤 ${r.nguoi} người · ♥ ${r.thich} · ✓ ${r.theoDoi} theo dõi</small></div>
      </li>`).join('') + '</ol>';
  }

  function render() { renderTongQuan(); renderTop(); renderBang(); }

  return { init, render };
})();
