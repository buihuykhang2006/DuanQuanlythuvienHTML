'use strict';
/** KHU QUẢN LÝ (thủ thư): chuyển giữa các trang quản lý trong #staffMain. */
const Staff = (() => {
  const mods = { docgia: DocGia, sach: Sach, theloai: TheLoai, muontra: MuonTra, thongke: ThongKe };
  const names = ['menu', 'docgia', 'sach', 'theloai', 'muontra', 'thongke', 'caidat'];
  let cur = null; // trang quản lý đang mở

  function init() {
    Object.values(mods).forEach((m) => m.init());
    $('#btnResetData').onclick = async () => {
      if (await UI.confirm('Toàn bộ dữ liệu hiện tại sẽ bị thay bằng dữ liệu mẫu. Tiếp tục?', 'Khôi phục dữ liệu mẫu')) {
        DB.reset();
        UI.toast('Đã khôi phục dữ liệu mẫu.', 'success');
        App.route();
      }
    };
  }

  /** Số liệu nhanh ở trang Tổng quan */
  function veTongQuan(u) {
    const d = DB.data, today = Util.today();
    $('#ovName').textContent = u.ten;
    $('#ovRole').textContent = u.quyen;
    $('#ovSach').textContent = Util.fmtNum(d.sach.length);
    $('#ovDocGia').textContent = Util.fmtNum(d.docGia.length);
    $('#ovDangMuon').textContent = Util.fmtNum(d.phieuMuon.filter((p) => p.tt !== 'Đã trả').length);
    $('#ovQuaHan').textContent = Util.fmtNum(d.phieuMuon.filter((p) => p.tt !== 'Đã trả' && p.han < today).length);
  }

  function show(name, arg) {
    if (!names.includes(name)) name = 'menu';
    cur = name;
    const u = Auth.nhanVien();
    $$('#staffMain .page').forEach((p) => p.classList.toggle('hidden', p.id !== 'page-' + name));
    if (mods[name]) mods[name].render(arg);
    if (name === 'menu') veTongQuan(u);
    if (name === 'caidat') {
      $('#cdTen').textContent = u.ten;
      $('#cdQuyen').textContent = u.quyen;
    }
    document.title = 'Quản lý thư viện';
    window.scrollTo(0, 0);
  }

  /** Cập nhật trang đang mở khi dữ liệu đổi từ nơi khác: không cuộn lên đầu, không xóa thứ đang nhập */
  function refresh() {
    const u = Auth.nhanVien();
    if (!u || !cur) return;
    if (mods[cur]) mods[cur].render();
    if (cur === 'menu') veTongQuan(u);
  }

  return { init, show, refresh };
})();
