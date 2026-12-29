export class Borrow {
  constructor(data = {}) { Object.assign(this, data); } // Gán dữ liệu ban đầu cho đối tượng.
  isOpen() { return this.tt !== 'Da tra' && this.tt !== '\u0110\u00e3 tr\u1ea3'; } // Trả true khi tt khác cả hai cách viết trạng thái đã trả trong code. Dịch vụ dùng kết quả để điều chỉnh tồn.
  isOverdue(today) { return this.isOpen() && this.han < today; } // Chỉ coi là quá hạn khi phiếu còn mở và hạn trả đứng trước today.
} // Khai báo lớp Borrow.
