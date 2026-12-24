import { User } from './User.js'; // Nhập User từ ./User.js.
export class Reader extends User {
  constructor(data = {}) { super(data); } // Gán dữ liệu ban đầu cho đối tượng.
} // Khai báo lớp Reader kế thừa User.
