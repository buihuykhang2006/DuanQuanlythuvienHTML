import { DB } from '../core/CoSoDuLieu.js'; // Nhập các thành phần từ ../core/CoSoDuLieu.js.
import { Book } from '../models/Sach.js'; // Nhập các thành phần từ ../models/Sach.js.
export class BookService {
  /** Nhận dữ liệu sách, tạo Book và lưu vào danh mục. */
  add(data) { // Mở khối lệnh của hàm.
    const book = new Book(data); // Khai báo book và gán giá trị ban đầu.
    DB.data.sach.push(book); // Gọi DB.data.sach.push để thêm vào cuối danh sách.
    DB.save(); // Gọi DB.save để lưu dữ liệu.
  } // Tạo Book từ data, thêm vào DB.data.sach và lưu. Phương thức này không tự kiểm tra mã trùng.
  /** Nhận dữ liệu có mã sách, cập nhật và lưu. Trả false nếu không tìm thấy. */
  update(data) { // Mở khối lệnh của hàm.
    const book = DB.find('sach', data.ma); // Khai báo book và gán giá trị ban đầu.
    if (!book) return false; // Kiểm tra điều kiện để chọn nhánh xử lý.
    Object.assign(book, data); // Gọi Object.assign để gán thuộc tính.
    DB.save(); // Gọi DB.save để lưu dữ liệu.
    return true; // Trả kết quả về nơi gọi hàm.
  } // Tìm sách theo data.ma, dừng nếu không có, gán trường mới rồi lưu.
  /** Nhận mã sách, kiểm tra phiếu liên quan rồi xóa sách và dữ liệu đọc. Trả kết quả dạng boolean. */
  remove(id) { // Mở khối lệnh của hàm.
    if (!DB.find('sach', id) || DB.sachCoPhieu(id)) return false; // Từ chối khi không tìm thấy sách hoặc sách đã có phiếu tham chiếu.
    DB.data.sach = DB.data.sach.filter(b => b.ma !== id); // Thay mảng sách bằng các bản ghi có mã khác id.
    DB.save(); return true; // Lưu mảng đã thay đổi và trả true cho nơi gọi.
  } // Kết thúc phương thức xử lý phiếu tương ứng.
} // Khai báo lớp BookService.
export const bookService = new BookService(); // Khai báo bookService và gán giá trị ban đầu.
