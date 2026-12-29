import { DB } from '../core/CoSoDuLieu.js'; // Nhập các thành phần từ ../core/CoSoDuLieu.js.
import { Category } from '../models/TheLoai.js'; // Nhập các thành phần từ ../models/TheLoai.js.
export class CategoryService {
  /** Nhận thông tin thể loại, tạo Category và lưu. */
  add(data) { // Mở khối lệnh của hàm.
    DB.data.theLoai.push(new Category(data)); // Tạo Category, gọi push để thêm vào DB.data.theLoai.
    DB.save(); // Gọi DB.save để lưu dữ liệu.
  } // Tạo Category từ data và lưu vào mảng thể loại.
  /** Nhận mã và tên mới, cập nhật thể loại nếu tồn tại. */
  update(id, name) { // Mở khối lệnh của hàm.
    const category = DB.find('theLoai', id); // Khai báo category và gán giá trị ban đầu.
    if (!category) return false; // Kiểm tra điều kiện để chọn nhánh xử lý.
    category.ten = name; // Gán giá trị bên phải cho category.ten.
    DB.save(); // Gọi DB.save để lưu dữ liệu.
    return true; // Trả kết quả về nơi gọi hàm.
  } // Tìm thể loại theo id và đổi tên nếu tồn tại, sau đó lưu.
  /** Nhận mã thể loại, chỉ xóa khi không còn sách tham chiếu. */
  remove(id) { // Mở khối lệnh của hàm.
    if (DB.theLoaiCoSach(id)) return false; // Kiểm tra điều kiện để chọn nhánh xử lý.
    DB.data.theLoai = DB.data.theLoai.filter(c => c.ma !== id); // Gán giá trị bên phải cho DB.data.theLoai.
    DB.save(); // Gọi DB.save để lưu dữ liệu.
    return true; // Trả kết quả về nơi gọi hàm.
  } // Chặn xóa khi còn sách thuộc thể loại. Khi được phép, lọc bỏ mã và lưu.
} // Khai báo lớp CategoryService.
export const categoryService = new CategoryService(); // Khai báo categoryService và gán giá trị ban đầu.
