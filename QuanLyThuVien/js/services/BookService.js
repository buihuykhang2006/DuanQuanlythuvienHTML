import { DB } from '../core/Database.js'; // Nhập DB từ ../core/Database.js.
import { Book } from '../models/Book.js'; // Nhập Book từ ../models/Book.js.
export class BookService {
  /** Nhận dữ liệu sách, tạo Book và lưu vào danh mục. */
  add(data) { const book = new Book(data); DB.data.sach.push(book); DB.save(); } // Tạo Book từ data, thêm vào DB.data.sach và lưu. Phương thức này không tự kiểm tra mã trùng.
  /** Nhận dữ liệu có mã sách, cập nhật và lưu. Trả false nếu không tìm thấy. */
  update(data) { const book = DB.find('sach', data.ma); if (!book) return false; Object.assign(book, data); DB.save(); return true; } // Tìm sách theo data.ma, dừng nếu không có, gán trường mới rồi lưu.
  /** Nhận mã sách, kiểm tra phiếu liên quan rồi xóa sách và dữ liệu đọc. Trả kết quả dạng boolean. */
  remove(id) {
    if (!DB.find('sach', id) || DB.sachCoPhieu(id)) return false; // Từ chối khi không tìm thấy sách hoặc sách đã có phiếu tham chiếu.
    DB.data.sach = DB.data.sach.filter(b => b.ma !== id); // Thay mảng sách bằng các bản ghi có mã khác id.
    DB.save(); return true; // Lưu mảng đã thay đổi và trả true cho nơi gọi.
  } // Kết thúc phương thức xử lý phiếu tương ứng.
} // Khai báo lớp BookService.
export const bookService = new BookService();
