'use strict';
/**
 * ĐIỂM VÀO CỦA ỨNG DỤNG (một trang duy nhất: index.html)
 *  - Định tuyến theo #: khu đọc sách (#/...) và khu quản lý (#/quanly/...)
 *  - Thanh menu thay đổi theo người đăng nhập (khách / người đọc / thủ thư)
 *  - Hộp đăng nhập/đăng ký DUY NHẤT cho mọi loại tài khoản
 *
 * Phân quyền: chỉ thủ thư (nhanVien) mới vào được #/quanly/*; người đọc bị chặn,
 * thủ thư thì không dùng thích/theo dõi của người đọc.
 */
const App = (() => {
  let pending = null; // trang người dùng định vào trước khi bị yêu cầu đăng nhập

  const NAV_DOC = [
    ['tim', '🔍 Tìm kiếm', '#/tim'],
    ['thuvien', '📚 Thư viện cá nhân', '#/thuvien'],
    ['gioithieu', 'ℹ️ Giới thiệu', '#/gioithieu']
  ];
  const NAV_QL = [
    ['menu', '🏠 Tổng quan', '#/quanly'],
    ['docgia', '👥 Đọc giả', '#/quanly/docgia'],
    ['sach', '📖 Sách', '#/quanly/sach'],
    ['theloai', '🏷️ Thể loại', '#/quanly/theloai'],
    ['muontra', '🔄 Mượn trả', '#/quanly/muontra'],
    ['thongke', '📊 Thống kê', '#/quanly/thongke'],
    ['caidat', '⚙️ Cài đặt', '#/quanly/caidat']
  ];

  /* ---------------- Thanh menu ---------------- */

  function renderHeader(parts) {
    const nv = Auth.nhanVien();
    const u = Auth.current();
    const dangO = nv && parts[0] === 'quanly' ? (parts[1] || 'menu') : (parts[0] || '');
    $('#pBrand').href = nv ? '#/quanly' : '#/';
    $('#pNav').innerHTML = (nv ? NAV_QL : NAV_DOC)
      .map(([k, t, h]) => `<a href="${h}" class="${k === dangO ? 'active' : ''}">${t}</a>`).join('');
    $('#pUser').innerHTML = u
      ? `<span class="p-hello" title="${esc(u.ten)}">👤 ${esc(u.ten)}${nv ? ` <small class="role-tag">${esc(nv.quyen)}</small>` : ''}</span>
         <button class="btn ghost" data-act="logout">Đăng xuất</button>`
      : '<button class="btn primary" data-act="login">Đăng nhập</button>';
  }

  function hienKhu(khu) {
    $('#pMain').classList.toggle('hidden', khu !== 'reader');
    $('#staffMain').classList.toggle('hidden', khu !== 'staff');
  }

  /* ---------------- Định tuyến ---------------- */

  /** Tách #/duong/dan?tham=so thành các phần */
  function phanTich() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [duongDan, qs = ''] = raw.split('?');
    const parts = duongDan.split('/').filter(Boolean).map((x) => { try { return decodeURIComponent(x); } catch (e) { return x; } });
    return { parts, params: new URLSearchParams(qs) };
  }

  /** giuViTri = true khi vẽ lại do đồng bộ dữ liệu (không cuộn lên đầu trang) */
  function route(giuViTri) {
    const { parts, params } = phanTich();
    const nv = Auth.nhanVien();
    const nd = Auth.nguoiDoc();

    // ----- Khu quản lý: chỉ dành cho thủ thư -----
    if (parts[0] === 'quanly') {
      if (nv) {
        hienKhu('staff');
        renderHeader(parts);
        return Staff.show(parts[1] || 'menu', parts[2]);
      }
      if (nd) {
        UI.toast('Tài khoản người đọc không có quyền vào khu quản lý.', 'warn');
        location.hash = '#/';
        return;
      }
      // Khách: cho xem trang chủ phía sau và yêu cầu đăng nhập
      pending = location.hash;
      hienKhu('reader');
      renderHeader([]);
      Portal.show([], params);
      moAuth('login', 'Khu vực quản lý chỉ dành cho thủ thư. Vui lòng đăng nhập.');
      return;
    }

    // Thủ thư không có thư viện cá nhân của người đọc
    if (nv && parts[0] === 'thuvien') { location.hash = '#/quanly'; return; }

    hienKhu('reader');
    renderHeader(parts);
    document.title = 'Thư Viện Online – Đọc sách trực tuyến';
    if (!giuViTri) window.scrollTo(0, 0);
    Portal.show(parts, params, giuViTri);
  }

  /** Màn hình "cần đăng nhập" dùng cho các trang riêng tư (gọi từ portal.js) */
  function canLogin(thongDiep, tieuDe) {
    pending = location.hash;
    $('#pMain').innerHTML = `<div class="wrap"><div class="empty-box">${esc(thongDiep)}</div>
      <p class="center"><button class="btn primary" data-act="login">Đăng nhập / Đăng ký</button></p></div>`;
    document.title = tieuDe + ' – Thư Viện Online';
    moAuth('login', thongDiep);
  }

  /* ---------------- Hộp đăng nhập / đăng ký ---------------- */

  function moAuth(tab = 'login', ghiChu = '') {
    $('#authModal').classList.remove('hidden');
    chuyenTab(tab);
    $('#authNote').textContent = ghiChu;
    $(tab === 'login' ? '#lgTk' : '#rgTen').focus();
  }
  const dongAuth = () => $('#authModal').classList.add('hidden');
  function chuyenTab(tab) {
    $$('.auth-tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    $('#formLogin').classList.toggle('hidden', tab !== 'login');
    $('#formRegister').classList.toggle('hidden', tab !== 'register');
  }

  /** Sau khi đăng nhập/đăng ký thành công: thủ thư -> khu quản lý, người đọc -> khu đọc sách */
  function sauDangNhap(s) {
    dongAuth();
    let dich = pending;
    pending = null;
    if (s.loai === 'nhanvien') {
      UI.toast('Đăng nhập thành công! Chào mừng ' + s.quyen, 'success');
      if (!dich || !dich.startsWith('#/quanly')) dich = '#/quanly';
    } else {
      UI.toast('Xin chào, ' + s.ten + '!', 'success');
      if (dich && dich.startsWith('#/quanly')) {
        UI.toast('Tài khoản người đọc không có quyền vào khu quản lý.', 'warn');
        dich = '#/';
      }
    }
    if (dich && location.hash !== dich) location.hash = dich; else route();
  }

  function khoiTaoAuth() {
    $$('.auth-tabs button').forEach((b) => b.addEventListener('click', () => chuyenTab(b.dataset.tab)));
    $('#authClose').addEventListener('click', dongAuth);
    $('#authModal').addEventListener('click', (e) => { if (e.target.id === 'authModal') dongAuth(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') dongAuth(); });

    $('#formLogin').addEventListener('submit', (e) => {
      e.preventDefault();
      const r = Auth.dangNhap($('#lgTk').value, $('#lgMk').value);
      if (r.loi) return UI.toast(r.loi, r.loi.startsWith('Vui lòng') ? 'warn' : 'error');
      $('#formLogin').reset();
      sauDangNhap(r.ok);
    });
    $('#formRegister').addEventListener('submit', (e) => {
      e.preventDefault();
      const r = Auth.dangKy($('#rgTen').value, $('#rgTk').value, $('#rgMk').value, $('#rgMk2').value);
      if (r.loi) return UI.toast(r.loi, 'warn');
      $('#formRegister').reset();
      sauDangNhap(r.ok);
    });
  }

  /**
   * Dữ liệu vừa được đổi ở tab/cửa sổ khác (ví dụ thủ thư thêm sách) -> cập nhật màn hình đang mở
   * mà KHÔNG làm mất thứ người dùng đang làm (đang gõ tìm kiếm, đang đọc dở, đang soạn chương chưa lưu).
   */
  function dongBo() {
    if (!$('#staffMain').classList.contains('hidden')) { Staff.refresh(); return; }
    const { parts } = phanTich();
    if (parts[0] === 'doc') { // đang đọc: chỉ vẽ lại nếu sách/chương đang đọc không còn nữa
      const s = DB.find('sach', parts[1]);
      if (!s || !Lib.coBanDienTu(s) || (parseInt(parts[2], 10) || 0) >= s.chuong.length) route(true);
      return;
    }
    route(true);
  }

  /* ---------------- Khởi động ---------------- */

  function init() {
    khoiTaoAuth();
    Staff.init();
    DB.onSync = dongBo; // đồng bộ giữa các tab (xem db.js)
    window.addEventListener('hashchange', () => route());

    // Nút thao tác dùng chung: đăng nhập, đăng xuất, thích, theo dõi
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const act = b.dataset.act;
      if (act === 'login') { pending = location.hash; return moAuth('login'); }
      if (act === 'logout') {
        Auth.logout();
        UI.toast('Đã đăng xuất.', 'info');
        pending = null;
        if (location.hash !== '#/') location.hash = '#/'; else route();
        return;
      }
      if (act === 'thich' || act === 'theodoi') {
        if (Auth.nhanVien()) return UI.toast('Tài khoản thủ thư không dùng được chức năng này. Hãy đăng nhập bằng tài khoản người đọc.', 'warn');
        const u = Auth.nguoiDoc();
        if (!u) { pending = location.hash; return moAuth('login', 'Đăng nhập để lưu sách vào thư viện cá nhân.'); }
        const bat = Lib.bat(u.ma, b.dataset.ma, act === 'thich' ? 'thich' : 'theoDoi');
        UI.toast(act === 'thich'
          ? (bat ? 'Đã thêm vào mục "Đã thích".' : 'Đã bỏ thích.')
          : (bat ? 'Đã theo dõi sách này.' : 'Đã bỏ theo dõi.'), 'success');
        route();
      }
    });

    route();
  }

  document.addEventListener('DOMContentLoaded', init);
  return { route, canLogin };
})();
