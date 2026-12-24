import { DB } from '../core/Database.js'; // Nhập DB từ ../core/Database.js.
import { Category } from '../models/Category.js'; // Nhập Category từ ../models/Category.js.
export class CategoryService {
  /** Nhận thông tin thể loại, tạo Category và lưu. */
  add(data) { DB.data.theLoai.push(new Category(data)); DB.save(); } // Tạo Category từ data và lưu vào mảng thể loại.
  /** Nhận mã và tên mới, cập nhật thể loại nếu tồn tại. */
  update(id, name) { const category = DB.find('theLoai', id); if (!category) return false; category.ten = name; DB.save(); return true; } // Tìm thể loại theo id và đổi tên nếu tồn tại, sau đó lưu.
  /** Nhận mã thể loại, chỉ xóa khi không còn sách tham chiếu. */
  remove(id) { if (DB.theLoaiCoSach(id)) return false; DB.data.theLoai = DB.data.theLoai.filter(c => c.ma !== id); DB.save(); return true; } // Chặn xóa khi còn sách thuộc thể loại. Khi được phép, lọc bỏ mã và lưu.
} // Khai báo lớp CategoryService.
export const categoryService = new CategoryService();
