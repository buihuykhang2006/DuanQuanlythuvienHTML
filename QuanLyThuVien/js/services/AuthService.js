import { DB } from '../core/Database.js'; // Nhập DB từ ../core/Database.js.
import { Hash } from '../utils/Hash.js'; // Nhập Hash từ ../utils/Hash.js.
import { SessionStorage } from '../core/SessionStorage.js'; // Nhập SessionStorage từ ../core/SessionStorage.js.
export class AuthService {
  constructor(session) { this.session = session; } // Gán dữ liệu ban đầu cho đối tượng
  /** Đọc phiên đã lưu, đối chiếu mã tài khoản và trả phiên còn tồn tại hoặc null. */
  current() {
    try {
      const s = JSON.parse(this.session.read());
      if (s?.loai === 'nhanvien' && DB.find('nhanVien', s.ma)) return s; // Xử lý dữ liệu phiên cho màn hình đăng nhập.
    } catch (_) { return null; }
    return null; // Xử lý dữ liệu phiên cho màn hình đăng nhập.
  } // Đọc phiên nhân viên hiện tại
  nhanVien() { const s = this.current(); return s?.loai === 'nhanvien' ? s : null; } // Xử lý dữ liệu phiên cho màn hình đăng nhập.
  /** Nhận tài khoản và mật khẩu, đối chiếu dữ liệu rồi lưu phiên hoặc trả thông báo lỗi. */
  dangNhap(tk, mk) {
    tk = String(tk || '').trim(); mk = String(mk || ''); // Xử lý dữ liệu phiên cho màn hình đăng nhập.
    if (!tk || !mk) return {loi:'Vui lòng nhập đủ thông tin!'}; // Xử lý dữ liệu phiên cho màn hình đăng nhập.
    const match = n => n.tk.toLowerCase() === tk.toLowerCase() && n.mk === Hash.pw(n.tk, mk);
    const nv = DB.data.nhanVien.find(match);
    if (!nv) return {loi:'Sai tài khoản hoặc mật khẩu!'}; // Xử lý dữ liệu phiên cho màn hình đăng nhập.
    const s = {loai:'nhanvien',ma:nv.ma,ten:nv.ten,quyen:nv.quyen};
    try { this.session.write(JSON.stringify(s)); } catch (_) {}
    return {ok:s}; // Xử lý dữ liệu phiên cho màn hình đăng nhập.
  } // Tiếp nhận thông tin đăng nhập và trả kết quả
  /** Xóa phiên hiện tại khỏi sessionStorage. */
  logout() { try { this.session.clear(); } catch (_) {} } // Kết thúc phiên đăng nhập
} // Xử lý dữ liệu phiên cho màn hình đăng nhập.
export const Auth = new AuthService(new SessionStorage(sessionStorage, 'qltv_session')); // Xử lý dữ liệu phiên cho màn hình đăng nhập.
