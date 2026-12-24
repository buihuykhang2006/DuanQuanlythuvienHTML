export class Storage {
  constructor(storage, key) { this.storage = storage; this.key = key; } // Gán dữ liệu ban đầu cho đối tượng.
  read() { return this.storage.getItem(this.key); } // Xử lý phần read.
  write(value) { this.storage.setItem(this.key, value); } // Xử lý phần write.
} // Khai báo lớp Storage.
