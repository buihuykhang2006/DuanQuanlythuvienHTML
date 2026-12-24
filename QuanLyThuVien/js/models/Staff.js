import { User } from './User.js'; // Nhập User từ ./User.js.
export class Staff extends User {
  constructor(data = {}) { super(data); } // Gán dữ liệu ban đầu cho đối tượng.
} // Khai báo lớp Staff kế thừa User.
