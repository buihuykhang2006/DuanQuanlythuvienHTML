import { DB } from '../core/CoSoDuLieu.js'; // Nhập các thành phần từ ../core/CoSoDuLieu.js.
import { Reader } from '../models/DocGia.js'; // Nhập các thành phần từ ../models/DocGia.js.
export class ReaderService {
  /** Nhận hồ sơ đọc giả, tạo Reader và lưu. */
  add(data) { // Mở khối lệnh của hàm.
    DB.data.docGia.push(new Reader(data)); // Tạo Reader, gọi push để thêm vào DB.data.docGia.
    DB.save(); // Gọi DB.save để lưu dữ liệu.
  } // Tạo Reader từ hồ sơ và thêm vào docGia rồi lưu.
  /** Nhận hồ sơ có mã, cập nhật bản ghi và trả kết quả dạng boolean. */
  update(data) { // Mở khối lệnh của hàm.
    const reader = DB.find('docGia', data.ma); // Khai báo reader và gán giá trị ban đầu.
    if (!reader) return false; // Kiểm tra điều kiện để chọn nhánh xử lý.
    Object.assign(reader, data); // Gọi Object.assign để gán thuộc tính.
    DB.save(); // Gọi DB.save để lưu dữ liệu.
    return true; // Trả kết quả về nơi gọi hàm.
  } // Tìm hồ sơ theo mã, trả false nếu thiếu, gán dữ liệu mới và lưu.
  /** Nhận mã đọc giả, kiểm tra phiếu liên quan trước khi xóa và trả kết quả dạng boolean. */
  remove(id) { // Mở khối lệnh của hàm.
    if (DB.docGiaCoPhieu(id)) return false; // Kiểm tra điều kiện để chọn nhánh xử lý.
    DB.data.docGia = DB.data.docGia.filter(r => r.ma !== id); // Gán giá trị bên phải cho DB.data.docGia.
    DB.save(); // Gọi DB.save để lưu dữ liệu.
    return true; // Trả kết quả về nơi gọi hàm.
  } // Nếu còn phiếu tham chiếu thì trả false. Nếu không, lọc bỏ hồ sơ, lưu và trả true.
} // Khai báo lớp ReaderService.
export const readerService = new ReaderService(); // Khai báo readerService và gán giá trị ban đầu.
