import { User } from './NguoiDung.js'; // Nhập các thành phần từ ./NguoiDung.js.
export class Staff extends User {
  constructor(data = {}) { super(data); } // Gán dữ liệu ban đầu cho đối tượng.
} // Khai báo lớp Staff.
