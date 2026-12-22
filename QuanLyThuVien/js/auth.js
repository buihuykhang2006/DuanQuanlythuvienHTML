'use strict';
/**
 * ĐĂNG NHẬP DUY NHẤT cho cả thủ thư và người đọc.
 *
 * Một form đăng nhập chung. Hệ thống tự nhận ra loại tài khoản:
 *   - tài khoản trong bảng nhanVien  -> session.loai = 'nhanvien'  (vào khu QUẢN LÝ)
 *   - tài khoản trong bảng nguoiDoc  -> session.loai = 'nguoidoc'  (vào khu ĐỌC SÁCH)
 * Đăng ký tự do chỉ tạo tài khoản người đọc. Tài khoản thủ thư chỉ có trong bảng nhanVien.
 * Mật khẩu của cả hai loại đều được lưu dạng băm.
 */
const Auth = (() => {
  const KEY = 'qltv_session';
  const TK_RE = /^[a-zA-Z0-9_.@-]{3,30}$/;

  function luu(s) {
    try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* bỏ qua */ }
  }

  /** Phiên đăng nhập hiện tại (đã kiểm tra tài khoản còn tồn tại), hoặc null */
  function current() {
    try {
      const s = JSON.parse(sessionStorage.getItem(KEY));
      if (s && s.loai === 'nhanvien' && DB.find('nhanVien', s.ma)) return s;
      if (s && s.loai === 'nguoidoc' && DB.find('nguoiDoc', s.ma)) return s;
    } catch (e) { /* bỏ qua */ }
    return null;
  }
  const nhanVien = () => { const s = current(); return s && s.loai === 'nhanvien' ? s : null; };
  const nguoiDoc = () => { const s = current(); return s && s.loai === 'nguoidoc' ? s : null; };

  /** Trả về {ok: phiên} hoặc {loi: 'thông báo'} */
  function dangNhap(tk, mk) {
    tk = String(tk || '').trim();
    mk = String(mk || '');
    if (!tk || !mk) return { loi: 'Vui lòng nhập đủ thông tin!' };
    const khop = (n) => n.tk.toLowerCase() === tk.toLowerCase() && n.mk === Hash.pw(n.tk, mk);

    const nv = DB.data.nhanVien.find(khop);
    if (nv) {
      const s = { loai: 'nhanvien', ma: nv.ma, ten: nv.ten, quyen: nv.quyen };
      luu(s);
      return { ok: s };
    }
    const nd = DB.data.nguoiDoc.find(khop);
    if (nd) {
      const s = { loai: 'nguoidoc', ma: nd.ma, ten: nd.ten };
      luu(s);
      return { ok: s };
    }
    return { loi: 'Sai tài khoản hoặc mật khẩu!' };
  }

  /** Đăng ký tài khoản NGƯỜI ĐỌC. Trả về {ok: phiên} hoặc {loi} */
  function dangKy(ten, tk, mk, mk2) {
    ten = String(ten || '').trim();
    tk = String(tk || '').trim();
    mk = String(mk || '');
    if (!ten) return { loi: 'Vui lòng nhập họ tên!' };
    if (!TK_RE.test(tk)) return { loi: 'Tài khoản gồm 3–30 ký tự: chữ không dấu, số và các ký tự _ . @ -' };
    if (mk.length < 6) return { loi: 'Mật khẩu tối thiểu 6 ký tự!' };
    if (mk !== mk2) return { loi: 'Mật khẩu nhập lại không khớp!' };
    const trung = (n) => n.tk.toLowerCase() === tk.toLowerCase();
    if (DB.data.nguoiDoc.some(trung) || DB.data.nhanVien.some(trung)) {
      return { loi: 'Tài khoản này đã có người sử dụng!' };
    }
    const nd = { ma: DB.nextCode('nguoiDoc', 'ND', 3), ten, tk, mk: Hash.pw(tk, mk), ngay: Util.today() };
    DB.data.nguoiDoc.push(nd);
    DB.save();
    const s = { loai: 'nguoidoc', ma: nd.ma, ten: nd.ten };
    luu(s);
    return { ok: s };
  }

  function logout() {
    try { sessionStorage.removeItem(KEY); } catch (e) { /* bỏ qua */ }
  }

  return { current, nhanVien, nguoiDoc, dangNhap, dangKy, logout };
})();
