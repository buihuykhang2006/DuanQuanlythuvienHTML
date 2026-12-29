import { DB } from '../core/CoSoDuLieu.js'; // Nhập DB để tìm phiếu, kiểm tra mã và lưu dữ liệu. Thiếu import, các lời gọi DB không hoạt động.
import { Borrow } from '../models/PhieuMuon.js'; // Nhập lớp Borrow để dịch vụ dùng isOpen khi tính tồn.
export class BorrowService {
  /** Nhận phiếu và trả kết quả kiểm tra mã đọc giả, nhân viên, sách. */
  validReferences(p) { return !!(DB.find('docGia', p.dg) && DB.find('nhanVien', p.nv) && DB.find('sach', p.sach)); } // Trả true khi cả ba mã trong p tìm được bản ghi đọc giả, nhân viên và sách. Dấu !! chuyển kết quả thành boolean.
  /** Nhận phiếu, kiểm tra mã và liên kết, trừ tồn kho nếu đang giữ sách. Trả lỗi hoặc null khi lưu thành công. */
  add(p) { // Mở khối lệnh của hàm.
    if (DB.find('phieuMuon', p.ma)) return 'Mã phiếu này đã tồn tại!'; // Tìm mã phiếu trùng. Nếu đã có, trả lỗi ngay để không thêm bản ghi thứ hai.
    if (!this.validReferences(p)) return 'Mã đọc giả, nhân viên hoặc sách không tồn tại!'; // Dừng nếu thiếu mã đọc giả, nhân viên hoặc sách.
    const loan = new Borrow(p); // Tạo đối tượng loan có phương thức isOpen từ dữ liệu p.
    if (loan.isOpen() && !DB.capNhatSoLuong(p.sach, -1)) return 'Sách đã hết trong kho!'; // Nếu phiếu giữ sách, trừ một đơn vị tồn. Nếu trừ thất bại, trả lỗi trước khi thêm phiếu.
    DB.data.phieuMuon.push(loan); DB.save(); return null; // Đưa loan vào mảng phiếu, gọi DB.save rồi trả null cho controller.
  } // Kết thúc phương thức xử lý phiếu tương ứng.
  /** Nhận phiếu sửa, so sánh trạng thái và sách cũ với mới để điều chỉnh kho. Trả lỗi hoặc null. */
  update(p) { // Mở khối lệnh của hàm.
    const old = DB.find('phieuMuon', p.ma); // Lấy bản ghi cũ để kiểm tra và đối chiếu. Trong update dùng p.ma, trong remove dùng id.
    if (!old) return 'Không tìm thấy phiếu mượn!'; // Khi không có phiếu cũ, dừng trước khi điều chỉnh tồn. Kiểu kết quả lỗi phụ thuộc phương thức đang chạy.
    if (!this.validReferences(p)) return 'Mã đọc giả, nhân viên hoặc sách không tồn tại!'; // Dừng nếu thiếu mã đọc giả, nhân viên hoặc sách.
    const wasOpen = new Borrow(old).isOpen(), isOpen = new Borrow(p).isOpen(); // Tạo hai đối tượng Borrow để biết phiếu cũ và mới còn giữ sách hay không.
    const changed = old.sach !== p.sach; // So sánh mã sách cũ và mới. changed cho biết cần chuyển tồn giữa hai sách.
    if (isOpen && (changed || !wasOpen) && !DB.capNhatSoLuong(p.sach, -1)) return 'Sách đã hết trong kho!'; // Trừ sách mới nếu phiếu mới giữ sách và trước đó chưa giữ sách hoặc đã đổi sách. Nếu không đủ tồn, dừng.
    if (wasOpen && (changed || !isOpen)) DB.capNhatSoLuong(old.sach, 1); // Hoàn một cuốn sách cũ nếu trước đó đang giữ và nay trả hoặc đổi sách.
    Object.assign(old, p); DB.save(); return null; // Gán các trường mới vào phiếu cũ, lưu cả phiếu và tồn rồi trả null.
  } // Kết thúc phương thức xử lý phiếu tương ứng.
  /** Nhận mã phiếu, hoàn kho nếu đang giữ sách và xóa phiếu. Trả kết quả dạng boolean. */
  remove(id) { // Mở khối lệnh của hàm.
    const old = DB.find('phieuMuon', id); // Lấy bản ghi cũ để kiểm tra và đối chiếu. Trong update dùng p.ma, trong remove dùng id.
    if (!old) return false; // Khi không có phiếu cũ, dừng trước khi điều chỉnh tồn. Kiểu kết quả lỗi phụ thuộc phương thức đang chạy.
    if (new Borrow(old).isOpen()) DB.capNhatSoLuong(old.sach, 1); // Khi xóa phiếu đang giữ sách, hoàn một cuốn trước khi xóa phiếu.
    DB.data.phieuMuon = DB.data.phieuMuon.filter(p => p.ma !== id); DB.save(); return true; // Lọc bỏ phiếu có mã id, lưu mảng còn lại và trả true.
  } // Xóa bản ghi khi điều kiện cho phép.
} // Khai báo lớp BorrowService.
export const borrowService = new BorrowService(); // Tạo đối tượng dùng chung để controller gọi các phương thức dịch vụ.
