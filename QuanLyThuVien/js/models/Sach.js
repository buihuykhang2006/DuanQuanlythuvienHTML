export class Book {
  constructor(data = {}) { Object.assign(this, data); } // Gán dữ liệu ban đầu cho đối tượng.
  hasStock() { return Number(this.sl) > 0; } // Kiểm tra số lượng sách còn.
} // Khai báo lớp Book.
