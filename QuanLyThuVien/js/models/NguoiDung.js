export class User {
  constructor(data = {}) { Object.assign(this, data); } // Gán dữ liệu ban đầu cho đối tượng.
  displayName() { return this.ten || this.ma || ''; } // Lấy tên dùng để hiển thị.
} // Khai báo lớp User.
