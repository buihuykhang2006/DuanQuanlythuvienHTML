import { DB } from '../core/Database.js'; // Nhập DB từ ../core/Database.js.
import { Reader } from '../models/Reader.js'; // Nhập Reader từ ../models/Reader.js.
export class ReaderService {
  /** Nhận hồ sơ đọc giả, tạo Reader và lưu. */
  add(data) { DB.data.docGia.push(new Reader(data)); DB.save(); } // Tạo Reader từ hồ sơ và thêm vào docGia rồi lưu.
  /** Nhận hồ sơ có mã, cập nhật bản ghi và trả kết quả dạng boolean. */
  update(data) { const reader = DB.find('docGia', data.ma); if (!reader) return false; Object.assign(reader, data); DB.save(); return true; } // Tìm hồ sơ theo mã, trả false nếu thiếu, gán dữ liệu mới và lưu.
  /** Nhận mã đọc giả, kiểm tra phiếu liên quan trước khi xóa và trả kết quả dạng boolean. */
  remove(id) { if (DB.docGiaCoPhieu(id)) return false; DB.data.docGia = DB.data.docGia.filter(r => r.ma !== id); DB.save(); return true; } // Nếu còn phiếu tham chiếu thì trả false. Nếu không, lọc bỏ hồ sơ, lưu và trả true.
} // Khai báo lớp ReaderService.
export const readerService = new ReaderService();
